import { isTiebreak, useTennisStore } from '../../../ARTennisGame/src/store/useTennisStore';
import { useBaseballStore } from '../../../ARBaseballGame/src/store/useBaseballStore';
import { useGameStore as useOrbitapStore } from '../../../arcade_game/src/store/useGameStore';

type TennisSide = 'player' | 'opponent';
type BaseballOutcome =
  | 'strike'
  | 'ball'
  | 'foul'
  | 'single'
  | 'double'
  | 'triple'
  | 'homerun'
  | 'out';

const awardTennis = (side: TennisSide) => useTennisStore.getState().awardPoint(side);
const awardBaseball = (outcome: BaseballOutcome) =>
  useBaseballStore.getState().awardPoint(outcome);

const setBaseballScore = (
  score: Partial<ReturnType<typeof useBaseballStore.getState>['score']>,
) => {
  const current = useBaseballStore.getState();
  useBaseballStore.setState({
    gameMode: 'playing',
    score: {
      ...current.score,
      ...score,
      bases: { ...current.score.bases, ...score.bases },
    },
  });
};

const lcg = (initialSeed: number) => {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x1_0000_0000;
  };
};

describe('AR Baseball real-store rules', () => {
  beforeEach(() => {
    useBaseballStore.getState().resetMatch();
  });

  it('credits a top-half home run to the opponent, not the player', () => {
    setBaseballScore({ half: 'top', playerRuns: 0, opponentRuns: 0 });
    awardBaseball('homerun');
    expect(useBaseballStore.getState().score).toMatchObject({
      playerRuns: 0,
      opponentRuns: 1,
    });
  });

  it('does not force a lone runner home on a walk', () => {
    setBaseballScore({
      half: 'bottom',
      balls: 3,
      bases: { first: false, second: false, third: true },
    });
    awardBaseball('ball');
    expect(useBaseballStore.getState().score).toMatchObject({
      playerRuns: 0,
      bases: { first: true, second: false, third: true },
    });
  });

  it('forces exactly one run on a bases-loaded walk', () => {
    setBaseballScore({
      half: 'bottom',
      balls: 3,
      bases: { first: true, second: true, third: true },
    });
    awardBaseball('ball');
    expect(useBaseballStore.getState().score).toMatchObject({
      playerRuns: 1,
      bases: { first: true, second: true, third: true },
    });
  });

  it('continues a tied three-inning game into extra innings', () => {
    setBaseballScore({
      inning: 3,
      half: 'bottom',
      outs: 2,
      playerRuns: 2,
      opponentRuns: 2,
    });
    awardBaseball('out');
    const state = useBaseballStore.getState();
    expect(state.gameMode).toBe('playing');
    expect(state.score).toMatchObject({ inning: 4, half: 'top' });
  });

  it('preserves bounded count/base/inning invariants over 250,000 seeded outcomes', () => {
    const random = lcg(0xba5eba11);
    const outcomes: BaseballOutcome[] = [
      'strike',
      'ball',
      'foul',
      'single',
      'double',
      'triple',
      'homerun',
      'out',
    ];

    for (let step = 0; step < 250_000; step += 1) {
      if (useBaseballStore.getState().gameMode === 'game_over') {
        useBaseballStore.getState().resetMatch();
      }
      awardBaseball(outcomes[Math.floor(random() * outcomes.length)]);
      const score = useBaseballStore.getState().score;
      expect(score.balls).toBeGreaterThanOrEqual(0);
      expect(score.balls).toBeLessThanOrEqual(3);
      expect(score.strikes).toBeGreaterThanOrEqual(0);
      expect(score.strikes).toBeLessThanOrEqual(2);
      expect(score.outs).toBeGreaterThanOrEqual(0);
      expect(score.outs).toBeLessThanOrEqual(2);
      expect(score.inning).toBeGreaterThanOrEqual(1);
      expect(Number.isInteger(score.playerRuns)).toBe(true);
      expect(Number.isInteger(score.opponentRuns)).toBe(true);
      expect(score.playerRuns).toBeGreaterThanOrEqual(0);
      expect(score.opponentRuns).toBeGreaterThanOrEqual(0);
      for (const occupied of Object.values(score.bases)) {
        expect(typeof occupied).toBe('boolean');
      }
    }
  });
});

describe('Jiku Tennis real-store match exploration', () => {
  it('terminates 1,000 seeded human-length matches without corrupting score state', () => {
    const random = lcg(0x51f15e);
    let totalPoints = 0;
    let longestMatch = 0;

    for (let match = 0; match < 1_000; match += 1) {
      useTennisStore.getState().resetMatch();
      let points = 0;
      while (useTennisStore.getState().gameMode !== 'game_over') {
        awardTennis(random() < 0.5 ? 'player' : 'opponent');
        points += 1;
        const score = useTennisStore.getState().score;
        expect(score.playerGames).toBeGreaterThanOrEqual(0);
        expect(score.playerGames).toBeLessThanOrEqual(6);
        expect(score.opponentGames).toBeGreaterThanOrEqual(0);
        expect(score.opponentGames).toBeLessThanOrEqual(6);
        expect(score.playerSets).toBeGreaterThanOrEqual(0);
        expect(score.playerSets).toBeLessThanOrEqual(2);
        expect(score.opponentSets).toBeGreaterThanOrEqual(0);
        expect(score.opponentSets).toBeLessThanOrEqual(2);
        if (!isTiebreak(score)) {
          expect(score.playerPoints).toBeGreaterThanOrEqual(0);
          expect(score.playerPoints).toBeLessThanOrEqual(3);
          expect(score.opponentPoints).toBeGreaterThanOrEqual(0);
          expect(score.opponentPoints).toBeLessThanOrEqual(3);
        }
        if (points > 10_000) {
          throw new Error(`match ${match} did not terminate within 10,000 points`);
        }
      }

      const final = useTennisStore.getState().score;
      expect([final.playerSets, final.opponentSets].filter((sets) => sets === 2)).toHaveLength(1);
      totalPoints += points;
      longestMatch = Math.max(longestMatch, points);
    }

    console.info(
      `[deep-backtest] tennis matches=1000 points=${totalPoints} longest=${longestMatch}`,
    );
  });
});

describe('Orbitap real-store interaction rules', () => {
  beforeEach(() => {
    useOrbitapStore.setState({
      status: 'MENU',
      score: 0,
      highScore: 0,
      shards: 0,
      combo: 0,
      invincibleTime: 0,
      hasRevived: false,
      speedMultiplier: 0.9,
      unlockedSkins: ['cat'],
      equippedSkin: 'cat',
    });
  });

  it('keeps the score-5 Neon Classic skin locked at score zero', () => {
    expect(useOrbitapStore.getState().unlockedSkins).not.toContain('default');
  });

  it('refuses a revive below 50 shards and spends exactly 50 when affordable', () => {
    useOrbitapStore.setState({ status: 'REVIVE_PROMPT', shards: 49 });
    useOrbitapStore.getState().acceptRevive();
    expect(useOrbitapStore.getState()).toMatchObject({
      status: 'REVIVE_PROMPT',
      shards: 49,
      hasRevived: false,
    });

    useOrbitapStore.setState({ shards: 50 });
    useOrbitapStore.getState().acceptRevive();
    expect(useOrbitapStore.getState()).toMatchObject({
      status: 'PLAYING',
      shards: 0,
      hasRevived: true,
      invincibleTime: 2,
      combo: 0,
    });
  });

  it('does not equip a locked skin and unlocks milestones from the final high score', () => {
    useOrbitapStore.setState({ unlockedSkins: ['cat'], equippedSkin: 'cat' });
    useOrbitapStore.getState().equipSkin('midas');
    expect(useOrbitapStore.getState().equippedSkin).toBe('cat');

    useOrbitapStore.setState({ status: 'PLAYING', score: 75, highScore: 0 });
    useOrbitapStore.getState().endGame();
    expect(useOrbitapStore.getState()).toMatchObject({
      status: 'GAME_OVER',
      highScore: 75,
    });
    expect(useOrbitapStore.getState().unlockedSkins).toEqual(
      expect.arrayContaining(['default', 'hacker', 'ghost', 'inferno', 'midas']),
    );
  });

  it('keeps scoring and speed bounded over a long combo trace', () => {
    useOrbitapStore.getState().startGame();
    for (let step = 0; step < 10_000; step += 1) {
      if (step % 17 === 0) useOrbitapStore.getState().resetCombo();
      else useOrbitapStore.getState().addCombo();
      useOrbitapStore.getState().addScore(1);
      const state = useOrbitapStore.getState();
      expect(Number.isSafeInteger(state.score)).toBe(true);
      expect(state.score).toBeGreaterThanOrEqual(0);
      expect(state.speedMultiplier).toBeGreaterThanOrEqual(0.9);
      expect(state.speedMultiplier).toBeLessThanOrEqual(2.8);
    }
  });
});
