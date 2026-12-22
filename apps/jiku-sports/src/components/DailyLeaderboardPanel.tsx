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
import { buildSportChallengeTweet, buildXShareIntentUrl } from "../lib/shareIntents.ts";
import { getSportMeta, JIKU_SPORTS } from "../lib/sportsRegistry.ts";
import { IconShare } from "./Icons.tsx";

interface DailyLeaderboardPanelProps {
  passport: JikuPassportState;
  onLaunchSport?: (sport: JikuSportId) => void;
}

export function DailyLeaderboardPanel({ passport, onLaunchSport }: DailyLeaderboardPanelProps) {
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
    const url = buildRevengeChallengeUrl(`https://jiku-sports.vercel.app/?sport=${sportId}`, {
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

      <div className="jk-ranks-actions">
        <button type="button" className="jk-btn jk-btn-primary jk-btn-compact" onClick={() => void handleSubmitMyBest()}>
          Post My Best ({passport.sports[sportId].bestLabel})
        </button>
        <button type="button" className="jk-btn jk-btn-secondary jk-btn-compact" onClick={() => void handleSendRevenge()}>
          Send Revenge Link
        </button>
        <a
          href={buildXShareIntentUrl(
            buildSportChallengeTweet({
              sportTitle: sport.title,
              metricLabel: passport.sports[sportId].bestScore > 0 ? passport.sports[sportId].bestLabel : sport.sampleBestLabel,
              hasPersonalBest: passport.sports[sportId].bestScore > 0,
            }),
            `https://jiku-sports.vercel.app/?sport=${sportId}`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="jk-btn jk-btn-ghost jk-btn-compact jk-x-cta jk-ranks-x-btn"
        >
          <IconShare size={14} />
          Post to X
        </a>
      </div>
      {feedback && <p className="jk-success">{feedback}</p>}

      {loading ? (
        <p className="jk-muted">Loading today’s rankings…</p>
      ) : !board || board.entries.length === 0 ? (
        <div className="jk-podium-empty">
          <svg
            width="180"
            height="86"
            viewBox="0 0 180 86"
            role="img"
            aria-label="Open 3-place daily podium waiting for today's first score"
          >
            <rect x="14" y="42" width="46" height="40" rx="6" fill="#101d17" stroke="rgba(255,255,255,0.14)" />
            <text x="37" y="67" textAnchor="middle" fill="#b7c7bd" fontSize="14" fontWeight="700" fontFamily="ui-monospace, monospace">2</text>
            <rect x="67" y="18" width="46" height="64" rx="6" fill="rgba(200,240,106,0.14)" stroke="#c8f06a" strokeWidth="1.5" />
            <text x="90" y="47" textAnchor="middle" fill="#c8f06a" fontSize="18" fontWeight="800" fontFamily="ui-monospace, monospace">1</text>
            <circle cx="90" cy="10" r="4" fill="#c8f06a" />
            <rect x="120" y="52" width="46" height="30" rx="6" fill="#101d17" stroke="rgba(255,255,255,0.14)" />
            <text x="143" y="72" textAnchor="middle" fill="#b7c7bd" fontSize="14" fontWeight="700" fontFamily="ui-monospace, monospace">3</text>
          </svg>
          <strong>The #1 spot is wide open.</strong>
          <p className="jk-muted jk-small">
            Zero bots, zero fake scores. Set today’s mark to beat in {sport.dailyModeLabel}.
          </p>
          {onLaunchSport && (
            <button
              type="button"
              className="jk-btn jk-btn-primary jk-btn-compact"
              onClick={() => onLaunchSport(sportId)}
            >
              Claim #1 in {sport.title.replace("Jiku ", "")}
            </button>
          )}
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
