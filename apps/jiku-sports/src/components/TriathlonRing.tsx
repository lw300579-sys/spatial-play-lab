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
import { getSavedWaitlistJoin, submitJikuWaitlist } from "../lib/waitlistClient.ts";
import { IconShare } from "./Icons.tsx";

interface TriathlonRingProps {
  passport: JikuPassportState;
  onLaunchSport: (sport: JikuSportId) => void;
  onQuickCheckIn?: (sport: JikuSportId) => void;
  onReplayIntro?: () => void;
  waitlistJoined?: boolean;
  onWaitlistJoined?: () => void;
}

export function TriathlonRing({
  passport,
  onLaunchSport,
  onReplayIntro,
  waitlistJoined,
  onWaitlistJoined,
}: TriathlonRingProps) {
  const [countdown, setCountdown] = useState("--:--:--");
  const [icsSaved, setIcsSaved] = useState(false);
  const [email, setEmail] = useState("");
  const [waitlistBusy, setWaitlistBusy] = useState(false);
  const [waitlistError, setWaitlistError] = useState("");
  const [localDone, setLocalDone] = useState(() => Boolean(getSavedWaitlistJoin()));
  const waitlistDone = Boolean(waitlistJoined) || localDone;

  useEffect(() => {
    const tick = () => setCountdown(formatCountdown(msUntilLocalMidnight()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const triathlon = getDailyTriathlonProgress(passport);
  const strip = getRecent7DayStrip(passport.streak.activeDates);
  const pct = Math.min(1, triathlon.completedCount / triathlon.targetCount);
  const radius = 22;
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

  async function handleWaitlistSubmit(event: React.FormEvent) {
    event.preventDefault();
    setWaitlistError("");
    setWaitlistBusy(true);
    const result = await submitJikuWaitlist({
      email,
      source: "hub_footer",
      planInterest: "free_ios",
      displayName: passport.displayName,
    });
    setWaitlistBusy(false);
    if (result.ok) {
      setLocalDone(true);
      setEmail("");
      onWaitlistJoined?.();
    } else {
      setWaitlistError(result.error ?? "Could not save your email. Try again.");
    }
  }

  return (
    <section className="jk-triathlon" aria-label="Instant play 3-sport arena hub">
      <div className="jk-hero-strip">
        <div className="jk-ring-wrap-sm">
          <svg
            width="56"
            height="56"
            viewBox="0 0 56 56"
            role="img"
            aria-label={`${triathlon.completedCount} of 3 daily sports completed`}
          >
            <circle cx="28" cy="28" r={radius} stroke="rgba(255,255,255,0.12)" strokeWidth="5.5" fill="none" />
            <circle
              cx="28"
              cy="28"
              r={radius}
              stroke="#c8f06a"
              strokeWidth="5.5"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 28 28)"
              style={{ transition: "stroke-dashoffset 240ms cubic-bezier(0.22, 1, 0.36, 1)" }}
            />
          </svg>
          <div className="jk-ring-center tabular">
            <span className="jk-ring-count-sm">
              {triathlon.completedCount}/{triathlon.targetCount}
            </span>
          </div>
        </div>

        <div className="jk-hero-strip-copy">
          <h2 className="jk-hero-headline">
            {triathlon.ringClosed ? "3-Sport Ring Closed ✓" : "Your phone is now a Wii."}
          </h2>
          <p className="jk-hero-sub">
            Pick any sport · Zero downloads · 100% on-device
          </p>
          <div className="jk-hero-telemetry">
            <span className="jk-eyebrow tabular">
              #{triathlon.edition} · {countdown}
            </span>
            <div className="jk-streak-dots" aria-label="Last 7 days activity">
              {strip.map((cell) => (
                <span
                  key={cell.dateKey}
                  className={`jk-day-dot-sm ${cell.completed ? "is-done" : ""} ${cell.isToday ? "is-today" : ""}`}
                  title={cell.dateKey}
                >
                  {cell.label}
                </span>
              ))}
            </div>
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
          const hasPlayed = stats.sessionsCompleted > 0;
          const shortName = sport.title.replace("Jiku ", "");

          return (
            <article key={sport.id} className={`jk-sport-card ${doneToday ? "is-done" : ""}`}>
              <div className="jk-sport-card-media">
                <img
                  src={sport.thumbUrl}
                  alt={`${sport.title} live gameplay frame`}
                  width={320}
                  height={320}
                  loading="eager"
                  className="jk-sport-thumb"
                />
                <span className={`jk-media-badge tabular ${doneToday ? "is-complete" : ""}`}>
                  {doneToday ? "DONE ✓" : sport.durationLabel.toUpperCase()}
                </span>
              </div>

              <div className="jk-sport-card-body">
                <div className="jk-sport-card-heading">
                  <div>
                    <p className="jk-sport-meta">{sport.heroBadge}</p>
                    <h3>{sport.title}</h3>
                  </div>
                </div>
                <p className="jk-sport-subline tabular">
                  {hasPlayed ? `PB: ${stats.bestLabel} · ${sport.dailyModeLabel}` : `${sport.dailyModeLabel} · Camera or Tap`}
                </p>
                <button
                  type="button"
                  className="jk-btn jk-btn-primary jk-sport-play-btn"
                  onClick={() => onLaunchSport(sport.id)}
                >
                  Play {shortName} →
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <section className="jk-waitlist-card" aria-label="iOS App Store early access waitlist">
        {waitlistDone ? (
          <div className="jk-waitlist-done">
            <span className="jk-waitlist-check" aria-hidden="true">✓</span>
            <div>
              <strong>You&apos;re on the Day-1 iOS drop list.</strong>
              <p className="jk-waitlist-note">We&apos;ll email you when the App Store app &amp; AirPlay TV mode ship.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="jk-waitlist-copy">
              <p className="jk-eyebrow">Early Access · Optional</p>
              <h3>iOS App Store + Weekly Global Drops</h3>
              <p className="jk-waitlist-note">
                Get notified the minute the native iOS app &amp; AirPlay TV mode ship. Zero spam.
              </p>
            </div>
            <form className="jk-waitlist-form" onSubmit={handleWaitlistSubmit}>
              <label htmlFor="jk-hub-waitlist-email" className="jk-sr-only">
                Email address for iOS App Store launch alerts
              </label>
              <input
                id="jk-hub-waitlist-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="jk-input jk-input-compact"
              />
              <button
                type="submit"
                disabled={waitlistBusy}
                className="jk-btn jk-btn-primary jk-btn-compact jk-waitlist-btn"
              >
                {waitlistBusy ? "Saving…" : "Notify Me"}
              </button>
            </form>
            {waitlistError && <p className="jk-waitlist-error" role="alert">{waitlistError}</p>}
          </>
        )}
      </section>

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
        <div className="jk-footer-meta-links">
          <span className="jk-privacy-note">On-device camera only</span>
          {onReplayIntro && (
            <button type="button" className="jk-legal-link" onClick={onReplayIntro}>
              Setup Tour
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
