import { useEffect, useState } from "react";
import {
  downloadHabitIcs,
  formatCountdown,
  getDailyTriathlonProgress,
  getRecent7DayStrip,
  msUntilLocalMidnight,
  type JikuPassportState,
  type JikuSportId,
} from "../lib/habitCore.ts";
import { buildSportChallengeTweet, buildXShareIntentUrl } from "../lib/shareIntents.ts";
import { JIKU_SPORTS } from "../lib/sportsRegistry.ts";
import { IconBaseball, IconBoxing, IconShare, IconTennis } from "./Icons.tsx";

const SPORT_ICONS = {
  boxing: IconBoxing,
  tennis: IconTennis,
  baseball: IconBaseball,
} as const;

interface TriathlonRingProps {
  passport: JikuPassportState;
  onLaunchSport: (sport: JikuSportId) => void;
  onQuickCheckIn: (sport: JikuSportId) => void;
  onReplayIntro?: () => void;
}

export function TriathlonRing({ passport, onLaunchSport, onQuickCheckIn, onReplayIntro }: TriathlonRingProps) {
  const [countdown, setCountdown] = useState("--:--:--");
  const [icsSaved, setIcsSaved] = useState(false);

  useEffect(() => {
    const tick = () => setCountdown(formatCountdown(msUntilLocalMidnight()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const triathlon = getDailyTriathlonProgress(passport);
  const strip = getRecent7DayStrip(passport.streak.activeDates);
  const pct = Math.min(1, triathlon.completedCount / triathlon.targetCount);
  const radius = 38;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - pct);

  function saveDailyCalendar() {
    const ok = downloadHabitIcs(
      {
        title: "Jiku Daily 3-Sport Kinetic Ring",
        description:
          "Play Boxing Daily 90s, Tennis Gauntlet, and Baseball Derby to close your Daily 3-Sport Ring.",
        deepLinkUrl: "https://jiku-sports.vercel.app/?sport=boxing",
        hour: 18,
        minute: 0,
        durationMinutes: 5,
      },
      "jiku-sports-triathlon.ics",
    );
    if (ok) {
      setIcsSaved(true);
      window.setTimeout(() => setIcsSaved(false), 3000);
    }
  }

  return (
    <section className="jk-triathlon" aria-label="Daily 3-sport kinetic ring">
      <div className="jk-triathlon-top">
        <div className="jk-ring-wrap">
          <svg
            width="92"
            height="92"
            viewBox="0 0 92 92"
            role="img"
            aria-label={`${triathlon.completedCount} of 3 daily sports completed`}
          >
            <circle cx="46" cy="46" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="8" fill="none" />
            <circle
              cx="46"
              cy="46"
              r={radius}
              stroke="#c8f06a"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 46 46)"
              style={{ transition: "stroke-dashoffset 260ms cubic-bezier(0.22, 1, 0.36, 1)" }}
            />
          </svg>
          <div className="jk-ring-center tabular">
            <span className="jk-ring-count">
              {triathlon.completedCount}/{triathlon.targetCount}
            </span>
            <span className="jk-ring-sub">{triathlon.ringClosed ? "DONE" : "RING"}</span>
          </div>
        </div>

        <div className="jk-triathlon-copy">
          <p className="jk-eyebrow tabular">
            Edition #{triathlon.edition} · {countdown}
          </p>
          <h2 className="jk-triathlon-title">
            {triathlon.ringClosed
              ? "3-Sport Ring Closed ✓"
              : "Close today’s 3-sport ring"}
          </h2>
          <p className="jk-triathlon-rule">1 run keeps your streak · 3 closes the ring</p>

          <div className="jk-streak-strip" aria-label="Last 7 days activity">
            {strip.map((cell) => (
              <span
                key={cell.dateKey}
                className={`jk-day-dot ${cell.completed ? "is-done" : ""} ${cell.isToday ? "is-today" : ""}`}
                title={cell.dateKey}
              >
                {cell.label}
              </span>
            ))}
            <span className="jk-shield-pill jk-shield-compact tabular">
              {passport.streak.graceShields} shield
            </span>
          </div>
        </div>
      </div>

      {triathlon.completedCount >= 1 && (
        <div className="jk-reminder-nudge">
          <span>Lock in your streak with a daily 6pm reminder.</span>
          <button type="button" className="jk-btn jk-btn-ghost jk-btn-sm" onClick={saveDailyCalendar}>
            {icsSaved ? "Saved ✓" : "Add (.ics)"}
          </button>
        </div>
      )}

      <div className="jk-sport-grid">
        {JIKU_SPORTS.map((sport) => {
          const doneToday = triathlon.completedSports.includes(sport.id);
          const stats = passport.sports[sport.id];
          const SportIcon = SPORT_ICONS[sport.id as keyof typeof SPORT_ICONS] ?? IconBoxing;
          return (
            <article key={sport.id} className={`jk-sport-card ${doneToday ? "is-done" : ""}`}>
              <div className="jk-sport-card-head">
                <div className="jk-sport-card-title-row">
                  <span className={`jk-sport-icon-chip ${doneToday ? "is-done" : ""}`}>
                    <SportIcon active={doneToday} size={20} />
                  </span>
                  <div>
                    <p className="jk-sport-meta tabular">
                      {sport.dailyModeLabel} · {sport.durationLabel}
                    </p>
                    <h3>{sport.title}</h3>
                  </div>
                </div>
                <div className="jk-sport-card-meta-right tabular">
                  <span className={`jk-status-pill ${doneToday ? "is-complete" : ""}`}>
                    {doneToday ? "Done ✓" : "Ready"}
                  </span>
                  <span className="jk-sport-best-inline">PB: {stats.bestLabel}</span>
                </div>
              </div>
              <p className="jk-muted jk-small jk-sport-tagline">{sport.tagline}</p>
              <div className="jk-sport-card-actions">
                <button
                  type="button"
                  className="jk-btn jk-btn-primary jk-sport-play-btn"
                  onClick={() => onLaunchSport(sport.id)}
                >
                  Step Into {sport.dailyModeLabel}
                </button>
                <button
                  type="button"
                  className="jk-btn jk-btn-secondary jk-sport-log-btn"
                  onClick={() => onQuickCheckIn(sport.id)}
                >
                  Quick Log
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="jk-home-footer-bar">
        <a
          href={buildXShareIntentUrl(
            buildSportChallengeTweet({
              sportTitle: "Jiku Sports",
              metricLabel: "3-Sport Ring",
              hasPersonalBest: false,
            }),
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="jk-btn jk-btn-ghost jk-btn-sm jk-x-cta"
        >
          <IconShare size={14} />
          Challenge a Friend on X
        </a>
        {onReplayIntro && (
          <button
            type="button"
            className="jk-legal-link"
            onClick={onReplayIntro}
          >
            Replay Intro
          </button>
        )}
      </div>
    </section>
  );
}
