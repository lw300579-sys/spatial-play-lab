import { useEffect, useState } from "react";
import { TriathlonRing } from "./components/TriathlonRing.tsx";
import { SportStage } from "./components/SportStage.tsx";
import { DailyLeaderboardPanel } from "./components/DailyLeaderboardPanel.tsx";
import { HighlightStudio } from "./components/HighlightStudio.tsx";
import { PassportModal } from "./components/PassportModal.tsx";
import {
  downloadHabitIcs,
  parseRevengeChallenge,
  type JikuPassportState,
  type JikuSportId,
} from "./lib/habitCore.ts";
import { isNativeIosShell, postNativeMessage, triggerCrossPlatformHaptic } from "./lib/nativeBridge.ts";
import {
  completeSportSession,
  hydratePassportFromVault,
  jikuCohort,
  loadPassport,
  savePassport,
} from "./lib/passportStore.ts";
import { getSportMeta } from "./lib/sportsRegistry.ts";

type AppTab = "home" | "leaderboards" | "studio" | "passport";

export function App() {
  const [tab, setTab] = useState<AppTab>("home");
  const [playingSport, setPlayingSport] = useState<JikuSportId | null>(null);
  const [passport, setPassport] = useState<JikuPassportState>(() => loadPassport());
  const [toast, setToast] = useState<string>("");
  const [revenge] = useState(() =>
    typeof window !== "undefined" ? parseRevengeChallenge(window.location.search) : null,
  );

  useEffect(() => {
    jikuCohort.trackSessionStart({ surface: "jiku-sports-shell" });
    void hydratePassportFromVault().then((restored) => {
      if (restored) setPassport(restored);
    });
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const s = params.get("sport") as JikuSportId | null;
      const t = params.get("tab");
      if (s === "boxing" || s === "tennis" || s === "baseball") {
        setPlayingSport(s);
      } else if (t === "play" || t === "home") {
        setTab("home");
      } else if (t === "leaderboards" || t === "studio" || t === "passport") {
        setTab(t);
      }
    }
  }, []);

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3500);
  }

  function handleComplete(sport: JikuSportId, score: number, metricLabel: string) {
    const res = completeSportSession(passport, sport, score, metricLabel);
    setPassport(res.passport);
    triggerCrossPlatformHaptic(res.ringJustClosed ? "success" : "medium");
    postNativeMessage({
      type: "logWorkout",
      sport,
      durationSeconds: 90,
      caloriesEstimate: sport === "boxing" ? 22 : 16,
      score,
    });
    if (res.ringJustClosed) {
      flash("Daily 3-Sport Kinetic Ring CLOSED! 🏆");
    } else if (res.streakUpdate.shieldConsumed) {
      flash(`Grace Shield saved your ${res.passport.streak.currentStreak}-day streak 🛡️`);
    } else {
      flash(`${getSportMeta(sport).title} logged · ${res.triathlon.completedCount}/3 today ✓`);
    }
  }

  function handleLaunchSport(sport: JikuSportId) {
    setPlayingSport(sport);
    jikuCohort.track("sport_launched", { sport });
  }

  function handleUpdatePassport(next: JikuPassportState) {
    setPassport(next);
    savePassport(next);
  }

  function handleSaveReminder() {
    if (isNativeIosShell()) {
      const sent = postNativeMessage({
        type: "scheduleHabitPush",
        hour: 18,
        minute: 0,
        title: "Jiku Sports · Daily 3-Sport Ring",
        body: "90s Boxing, Tennis, or Baseball keeps your streak alive.",
      });
      if (sent) {
        flash("Daily 6pm iOS reminder scheduled ✓");
        return;
      }
    }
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
      flash("Daily reminder (.ics) saved ✓");
    }
  }

  const isPlaying = playingSport !== null;

  return (
    <div className={`jk-shell${isPlaying ? " is-play-mode is-fullscreen" : ""}`}>
      {!isPlaying && (
        <header className="jk-header">
          <div className="jk-brand">
            <span className="jk-mark" aria-hidden="true">JK</span>
            <div>
              <h1>Jiku Sports</h1>
              <p className="jk-brand-sub">Boxing · Tennis · Baseball</p>
            </div>
          </div>
          <div className="jk-header-actions">
            <button
              type="button"
              className="jk-icon-pill"
              onClick={handleSaveReminder}
              aria-label="Add daily calendar reminder (.ics)"
              title="Add daily reminder (.ics)"
            >
              Remind
            </button>
            <span className="jk-shield-pill tabular">
              🔥 {passport.streak.currentStreak}d
            </span>
          </div>
        </header>
      )}

      {revenge && !isPlaying && (
        <div className="jk-revenge-banner" role="region" aria-label="Incoming revenge challenge">
          <span>
            <strong>{revenge.fromName}</strong> challenged you:{" "}
            <strong>{revenge.metricLabel}</strong> on {revenge.appId}
          </span>
          <button
            type="button"
            className="jk-btn jk-btn-primary"
            onClick={() => {
              if (
                revenge.appId === "boxing" ||
                revenge.appId === "tennis" ||
                revenge.appId === "baseball"
              ) {
                handleLaunchSport(revenge.appId);
              }
            }}
          >
            Accept Revenge
          </button>
        </div>
      )}

      {toast && (
        <div className="jk-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <main className={`jk-main${isPlaying ? " is-play-mode" : ""}`}>
        {isPlaying ? (
          <SportStage
            activeSport={playingSport}
            isFullScreen={true}
            onEnterFullScreen={() => {}}
            onExitFullScreen={() => setPlayingSport(null)}
            onSelectSport={setPlayingSport}
            onCompleteRun={handleComplete}
          />
        ) : (
          <>
            {tab === "home" && (
              <TriathlonRing
                passport={passport}
                onLaunchSport={handleLaunchSport}
                onQuickCheckIn={(sport) => {
                  const meta = getSportMeta(sport);
                  handleComplete(sport, meta.sampleBestScore, `Check-in (${meta.dailyModeLabel})`);
                }}
              />
            )}
            {tab === "leaderboards" && <DailyLeaderboardPanel passport={passport} />}
            {tab === "studio" && <HighlightStudio passport={passport} />}
            {tab === "passport" && (
              <PassportModal passport={passport} onUpdatePassport={handleUpdatePassport} />
            )}
          </>
        )}
      </main>

      {!isPlaying && (
        <nav className="jk-bottom-nav" aria-label="Jiku Sports navigation">
          {(
            [
              { id: "home", label: "Play" },
              { id: "leaderboards", label: "Ranks" },
              { id: "studio", label: "Studio" },
              { id: "passport", label: "Passport" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? "page" : undefined}
              className={`jk-nav-btn ${tab === item.id ? "is-active" : ""}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
export default App;
