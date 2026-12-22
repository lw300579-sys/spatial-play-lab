"use client";

import { useEffect, useState } from "react";
import {
  AR_BASEBALL_URL,
  JIKU_BOXING_URL,
  JIKU_SPORTS_URL,
  JIKU_TENNIS_URL,
} from "@/data/games";
import {
  dailyEditionNumber,
  downloadHabitIcs,
  formatCountdown,
  localDateKey,
  msUntilLocalMidnight,
} from "@/lib/habitCore";
import { trackPortfolioEvent } from "@/lib/track-event";

const DAILY_SEEDS = [
  {
    id: "boxing-daily-90s",
    title: "Boxing Daily 90s",
    meta: "90s · Camera or Tap",
    href: `${JIKU_BOXING_URL}?mode=daily_gauntlet`,
  },
  {
    id: "tennis-daily-gauntlet",
    title: "Tennis Gauntlet",
    meta: "7-pt · Camera or Tap",
    href: `${JIKU_TENNIS_URL}?mode=gauntlet`,
  },
  {
    id: "baseball-daily-derby",
    title: "Baseball Derby",
    meta: "10 outs · Camera or Tap",
    href: `${AR_BASEBALL_URL}?mode=daily_derby`,
  },
  {
    id: "orbitap-daily-sprint",
    title: "Orbitap Sprint",
    meta: "25 gates · No camera",
    href: "https://arcadegame-kappa.vercel.app/?mode=daily",
  },
] as const;

export function DailySeedsRail() {
  const [edition, setEdition] = useState<number | null>(null);
  const [dateLabel, setDateLabel] = useState<string>("");
  const [countdown, setCountdown] = useState<string>("--:--:--");
  const [calendarSaved, setCalendarSaved] = useState(false);

  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      const key = localDateKey(now);
      setDateLabel(key);
      setEdition(dailyEditionNumber(key, "2026-01-01"));
      setCountdown(formatCountdown(msUntilLocalMidnight(now)));
    };
    syncClock();
    const timer = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  function handleCalendarHabit() {
    const ok = downloadHabitIcs(
      {
        title: "Daily 3-Min Kinetic Triathlon (Jiku)",
        description:
          "Play one 90-second seeded round across Boxing, Tennis, Baseball, or Orbitap to keep your daily movement floor alive.",
        deepLinkUrl: "https://ari-swerdlow.vercel.app/#games",
        hour: 18,
        minute: 0,
        durationMinutes: 5,
      },
      "jiku-daily-triathlon.ics",
    );
    if (ok) {
      setCalendarSaved(true);
      trackPortfolioEvent("ics_download", "daily-triathlon");
      window.setTimeout(() => setCalendarSaved(false), 3000);
    }
  }

  return (
    <aside className="daily-seeds-rail" aria-label="Today's seeded daily challenges">
      <div className="daily-seeds-header">
        <div>
          <p className="daily-seeds-eyebrow tabular-nums">
            <span className="live-dot" aria-hidden="true" />
            <span>
              Daily Seeded Challenges{edition ? ` · Edition #${edition}` : ""}
              {dateLabel ? ` · ${dateLabel}` : ""}
            </span>
          </p>
          <p className="daily-seeds-sub">
            Same seed for everyone today. Finish any one 90-second run to complete your daily floor.
          </p>
        </div>
        <div className="daily-seeds-meta">
          <a
            href={JIKU_SPORTS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="daily-seeds-app-link"
            onClick={() => trackPortfolioEvent("live_product_open", "daily-seeds-jiku-sports")}
          >
            Open 3-in-1 App ↗
          </a>
          <span className="daily-seeds-countdown tabular-nums" aria-live="off">
            Next drop in {countdown}
          </span>
          <button
            type="button"
            className="daily-seeds-ics-btn"
            onClick={handleCalendarHabit}
          >
            {calendarSaved ? "Calendar file saved ✓" : "Add daily reminder (.ics)"}
          </button>
        </div>
      </div>

      <div className="daily-seeds-grid">
        {DAILY_SEEDS.map((seed) => (
          <a
            key={seed.id}
            href={seed.href}
            target="_blank"
            rel="noopener noreferrer"
            className="daily-seed-chip"
            onClick={() => trackPortfolioEvent("daily_seed_launch", seed.id)}
          >
            <span className="daily-seed-title">{seed.title}</span>
            <span className="daily-seed-meta">{seed.meta} ↗</span>
          </a>
        ))}
      </div>
    </aside>
  );
}
