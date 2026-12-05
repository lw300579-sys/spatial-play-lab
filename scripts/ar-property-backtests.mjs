import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_ROOTS = {
  tennis: path.resolve(process.cwd(), "../ARTennisGame"),
  pickleball: path.resolve(process.cwd(), "../pickleball-app"),
  orbitap: path.resolve(process.cwd(), "../arcade_game"),
};

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? path.resolve(process.argv[index + 1]) : fallback;
}

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function finitePoint(point) {
  return [point.x, point.y, point.z, point.time, point.bounceCount].every(Number.isFinite);
}

async function testTennis(root) {
  const moduleUrl = pathToFileURL(path.join(root, "src/game/ballPrediction.ts")).href;
  const { predictAtZ, predictFirstBounce } = await import(moduleUrl);
  const random = rng(0x51f15e);
  const config = {
    gravity: -9.81,
    drag: 0.02,
    magnus: 0.35,
    floorY: 0.08,
    restitution: 0.72,
  };
  const deadlineFailures = [];

  for (let i = 0; i < 2_000; i += 1) {
    const position = {
      x: random() * 6 - 3,
      y: random() * 2.2 + 0.2,
      z: random() * 8 + 1,
    };
    const velocity = {
      x: random() * 10 - 5,
      y: random() * 10 - 2,
      z: -(random() * 15 + 1),
    };
    const spin = {
      x: random() * 4 - 2,
      y: random() * 4 - 2,
      z: random() * 2 - 1,
    };
    const targetZ = -(random() * 8 + 1);

    const intercept = predictAtZ(position, velocity, spin, targetZ, config, 4, 1 / 120);
    if (intercept) {
      assert.ok(finitePoint(intercept), `non-finite tennis intercept at case ${i}`);
      assert.equal(intercept.z, targetZ, `wrong tennis target plane at case ${i}`);
      if (intercept.time < 0 || intercept.time > 4 + Number.EPSILON * 32) {
        deadlineFailures.push({ case: i, position, velocity, spin, targetZ, intercept });
      }
      assert.ok(Number.isInteger(intercept.bounceCount) && intercept.bounceCount >= 0);
    }

    const bounce = predictFirstBounce(position, velocity, spin, config, 4, 1 / 120);
    if (bounce) {
      assert.ok(finitePoint(bounce), `non-finite tennis bounce at case ${i}`);
      assert.equal(bounce.y, config.floorY, `wrong tennis floor at case ${i}`);
      assert.equal(bounce.bounceCount, 1);
      assert.ok(bounce.time > 0 && bounce.time <= 4, `invalid bounce time at case ${i}`);
    }
  }

  assert.equal(
    deadlineFailures.length,
    0,
    `predictAtZ exceeded maxTime in ${deadlineFailures.length} case(s): ${JSON.stringify(deadlineFailures.slice(0, 3))}`,
  );

  return { cases: 2_000, properties: 8 };
}

function shot(id, timestampMs) {
  return {
    id,
    timestampMs,
    shotType: "dink",
    elbowAngle: 165,
    elbowLeadPct: 20,
    hipRotDeg: 60,
    contactDistNorm: 0.5,
    wristStability: 85,
    shoulderLevelPct: 75,
    courtZone: { row: 0, col: 1 },
    pointWon: null,
    rallyLength: null,
    qualityScore: 80,
  };
}

async function testPickleball(root) {
  const moduleUrl = pathToFileURL(path.join(root, "src/utils/rallyStateMachine.ts")).href;
  const { createRallyStateMachine, tickRallyStateMachine } = await import(moduleUrl);
  const random = rng(0xc0a7ca5e);
  const validStates = new Set(["IDLE", "SERVE_PENDING", "RALLY_ACTIVE", "POINT_COMPLETED", "BETWEEN_POINTS"]);
  let ticks = 0;

  for (let trace = 0; trace < 1_000; trace += 1) {
    const machine = createRallyStateMachine();
    let timestampMs = 1_000;
    let previousCompleted = 0;

    for (let step = 0; step < 160; step += 1) {
      timestampMs += Math.floor(random() * 900) + 1;
      const roll = random();
      const input = {
        timestampMs,
        audioSpike: random(),
        shotEvent: roll < 0.18 ? shot(`${trace}-${step}`, timestampMs) : null,
        bounceDetected: roll >= 0.18 && roll < 0.33,
        ballVisible: random() < 0.7,
        playerMoving: random() < 0.7,
      };
      if (input.bounceDetected && random() < 0.12) {
        input.landing = {
          lateral: random(),
          depth: random(),
          inBounds: false,
          call: "out",
          depthFromFarFt: random() * 10,
        };
      }

      const result = tickRallyStateMachine(machine, input);
      ticks += 1;
      assert.ok(validStates.has(machine.state), `invalid rally state at trace ${trace}, step ${step}`);
      assert.ok(machine.completedPoints.length >= previousCompleted);
      assert.ok(machine.completedPoints.length <= previousCompleted + 1);

      if (result.completedPoint) {
        assert.equal(machine.state, "BETWEEN_POINTS");
        assert.equal(machine.currentRallyShots.length, 0);
        assert.equal(result.completedPoint.shotCount, result.completedPoint.events.length);
        assert.ok(result.completedPoint.durationSec >= 1);
        assert.ok(result.completedPoint.confidence >= 0 && result.completedPoint.confidence <= 1);
      }
      previousCompleted = machine.completedPoints.length;
    }

    if (machine.state === "RALLY_ACTIVE") {
      timestampMs = Math.max(timestampMs, machine.lastActivityMs) + 3_501;
      tickRallyStateMachine(machine, { timestampMs, audioSpike: 0 });
      assert.equal(machine.state, "BETWEEN_POINTS", `active rally did not terminate at trace ${trace}`);
    } else if (machine.state === "SERVE_PENDING") {
      timestampMs = Math.max(timestampMs, machine.lastActivityMs) + 2_501;
      tickRallyStateMachine(machine, { timestampMs, audioSpike: 0 });
      assert.equal(machine.state, "BETWEEN_POINTS", `pending serve did not terminate at trace ${trace}`);
    }
  }

  return { cases: 1_000, ticks, properties: 9 };
}

async function testOrbitap(root) {
  const moduleUrl = pathToFileURL(path.join(root, "src/store/gameState.ts")).href;
  const gameState = await import(moduleUrl);
  const {
    activeObstacles,
    activeShards,
    getDailyKey,
    getDailySeed,
    getLevelSeed,
    levelRandom,
    setLevelSeed,
  } = gameState;

  for (let seed = 0; seed < 10_000; seed += 1) {
    setLevelSeed(seed);
    const normalizedSeed = seed === 0 ? 1 : seed;
    assert.equal(getLevelSeed(), normalizedSeed);
    const first = Array.from({ length: 32 }, () => levelRandom());
    assert.ok(first.every((value) => value >= 0 && value < 1 && Number.isFinite(value)));

    activeObstacles.push({ id: 1 });
    activeShards.push({ id: 1 });
    setLevelSeed(seed);
    assert.equal(activeObstacles.length, 0);
    assert.equal(activeShards.length, 0);
    const second = Array.from({ length: 32 }, () => levelRandom());
    assert.deepEqual(second, first, `non-deterministic Orbitap seed ${seed}`);
  }

  const keys = new Set();
  const dailySeeds = new Set();
  for (let day = 0; day < 366; day += 1) {
    const date = new Date(Date.UTC(2028, 0, 1 + day, 12, 30));
    const sameUtcDay = new Date(Date.UTC(2028, 0, 1 + day, 23, 59));
    assert.equal(getDailyKey(date), getDailyKey(sameUtcDay));
    assert.equal(getDailySeed(date), getDailySeed(sameUtcDay));
    assert.ok(getDailySeed(date) > 0);
    keys.add(getDailyKey(date));
    dailySeeds.add(getDailySeed(date));
  }
  assert.equal(keys.size, 366);
  assert.equal(dailySeeds.size, 366, "daily course seed collision in leap-year sweep");

  return { cases: 10_366, randomValues: 640_000, properties: 8 };
}

const roots = {
  tennis: option("--tennis-root", DEFAULT_ROOTS.tennis),
  pickleball: option("--pickleball-root", DEFAULT_ROOTS.pickleball),
  orbitap: option("--orbitap-root", DEFAULT_ROOTS.orbitap),
};

const tests = {
  tennis: () => testTennis(roots.tennis),
  pickleball: () => testPickleball(roots.pickleball),
  orbitap: () => testOrbitap(roots.orbitap),
};
const results = {};
let ok = true;

for (const [name, run] of Object.entries(tests)) {
  try {
    results[name] = { ok: true, ...(await run()) };
  } catch (error) {
    ok = false;
    results[name] = {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

console.log(JSON.stringify({ ok, roots, results }, null, 2));
if (!ok) process.exitCode = 1;
