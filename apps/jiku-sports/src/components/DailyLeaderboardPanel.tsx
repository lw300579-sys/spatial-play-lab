import { useEffect, useState } from "react";
import {
  buildRevengeChallengeUrl,
  fetchDailyLeaderboard,
  localDateKey,
  shareOrCopy,
  submitDailyLeaderboardScore,
  type JikuPassportState,
  type JikuSportId,
  type LeaderboardResponse,
} from "../lib/habitCore.ts";
import { getSportMeta, JIKU_SPORTS } from "../lib/sportsRegistry.ts";

interface DailyLeaderboardPanelProps {
  passport: JikuPassportState;
}

export function DailyLeaderboardPanel({ passport }: DailyLeaderboardPanelProps) {
  const [sportId, setSportId] = useState<JikuSportId>("boxing");
  const [board, setBoard] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const dateKey = localDateKey();
  const sport = getSportMeta(sportId);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchDailyLeaderboard(sportId, dateKey).then((res) => {
      if (active) {
        setBoard(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [sportId, dateKey]);

  async function handleSubmitMyBest() {
    const myBest = passport.sports[sportId].bestScore || 0;
    if (myBest <= 0) {
      setFeedback(`Play or log a ${sport.title} run first to post your score.`);
      return;
    }
    try {
      const updated = await submitDailyLeaderboardScore({
        appId: sportId,
        dateKey,
        displayName: passport.displayName,
        score: myBest,
        metricLabel: passport.sports[sportId].bestLabel,
        anonId: passport.passportId,
      });
      setBoard(updated);
      setFeedback(
        updated.source === "cloud"
          ? "Posted to live Daily Seed leaderboard ✓"
          : "Saved to local leaderboard (offline mode).",
      );
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not submit score.");
    }
  }

  async function handleSendRevenge() {
    const score = passport.sports[sportId].bestScore || sport.sampleBestScore;
    const label =
      passport.sports[sportId].bestScore > 0
        ? passport.sports[sportId].bestLabel
        : sport.sampleBestLabel;
    const url = buildRevengeChallengeUrl(sport.externalUrl, {
      appId: sportId,
      dateKey,
      fromName: passport.displayName,
      targetScore: score,
      metricLabel: label,
    });
    const outcome = await shareOrCopy({
      title: `Beat my ${sport.title} Daily Seed`,
      text: `${passport.displayName} posted ${label} on today’s ${sport.dailyModeLabel}. Think you can top it?`,
      url,
    });
    setFeedback(
      outcome === "shared"
        ? "Revenge challenge shared ✓"
        : outcome === "copied"
          ? "Revenge link copied ✓"
          : "Copy blocked — share directly from the sport.",
    );
  }

  return (
    <section className="jk-panel" aria-label="Daily seeded leaderboards">
      <div className="jk-panel-head">
        <div>
          <p className="jk-eyebrow">Real players only · Zero NPCs · {dateKey}</p>
          <h2>Daily Seed Leaderboards</h2>
        </div>
        <span className="jk-shield-pill">
          {board?.source === "cloud" ? "Live Cloud" : "Local Cache"}
        </span>
      </div>

      <div className="jk-stage-tabs" role="tablist" aria-label="Leaderboard sport">
        {JIKU_SPORTS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === sportId}
            className={`jk-stage-tab ${item.id === sportId ? "is-active" : ""}`}
            onClick={() => {
              setSportId(item.id);
              setFeedback("");
            }}
          >
            {item.title.replace("Jiku ", "")}
          </button>
        ))}
      </div>

      <div className="jk-panel-actions">
        <button type="button" className="jk-btn jk-btn-primary" onClick={() => void handleSubmitMyBest()}>
          Post My Best ({passport.sports[sportId].bestLabel})
        </button>
        <button type="button" className="jk-btn jk-btn-secondary" onClick={() => void handleSendRevenge()}>
          Send Revenge Challenge
        </button>
      </div>
      {feedback && <p className="jk-success">{feedback}</p>}

      {loading ? (
        <p className="jk-muted">Loading today’s rankings…</p>
      ) : !board || board.entries.length === 0 ? (
        <div className="jk-empty-box">
          <strong>No entries on today’s {sport.dailyModeLabel} seed yet.</strong>
          <p className="jk-muted jk-small">
            We never populate fake bot rankings. Complete today’s seed and claim Rank #1.
          </p>
        </div>
      ) : (
        <ol className="jk-lb-list">
          {board.entries.map((entry) => (
            <li key={`${entry.rank}-${entry.displayName}-${entry.submittedAt}`} className="jk-lb-row tabular">
              <span className="jk-lb-rank">#{entry.rank}</span>
              <span className="jk-lb-name">{entry.displayName}</span>
              <span className="jk-lb-score">{entry.metricLabel}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
