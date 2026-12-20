import { useEffect, useState } from "react";
import type { JikuSportId } from "../lib/habitCore.ts";
import { getSportMeta, JIKU_SPORTS } from "../lib/sportsRegistry.ts";

interface SportStageProps {
  activeSport: JikuSportId;
  isFullScreen: boolean;
  onEnterFullScreen: () => void;
  onExitFullScreen: () => void;
  onSelectSport: (sport: JikuSportId) => void;
  onCompleteRun: (sport: JikuSportId, score: number, metricLabel: string) => void;
}

export function SportStage({
  activeSport,
  isFullScreen,
  onEnterFullScreen,
  onExitFullScreen,
  onSelectSport,
  onCompleteRun,
}: SportStageProps) {
  const sport = getSportMeta(activeSport);
  const [logOpen, setLogOpen] = useState(false);
  const [manualScore, setManualScore] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as {
        type?: string;
        sport?: JikuSportId;
        score?: number;
        metricLabel?: string;
      } | null;
      if (data?.type === "jiku:run_complete" && data.sport && typeof data.score === "number") {
        onCompleteRun(data.sport, data.score, data.metricLabel ?? `${data.score}`);
        setSavedNotice(`Logged ${data.metricLabel ?? data.score} to your Jiku Passport ✓`);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onCompleteRun]);

  useEffect(() => {
    if (!isFullScreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleExitFullScreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function handleEnterFullScreen() {
    onEnterFullScreen();
    try {
      const el = document.documentElement;
      if (el.requestFullscreen && !document.fullscreenElement) {
        void el.requestFullscreen().catch(() => {
          // iOS Safari / WKWebView uses CSS fixed full-viewport mode.
        });
      }
    } catch {
      // Safe fallback: CSS fixed edge-to-edge full screen is already active.
    }
  }

  function handleExitFullScreen() {
    onExitFullScreen();
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore if fullscreen API is unavailable.
    }
  }

  function handleRecordManual(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(manualScore) || sport.sampleBestScore;
    const label = `${Math.round(numeric).toLocaleString()} ${sport.metricUnit}`;
    onCompleteRun(sport.id, numeric, label);
    setManualScore("");
    setSavedNotice(`Recorded ${label} · Daily Ring updated ✓`);
  }

  return (
    <section
      className={`jk-stage${isFullScreen ? " jk-stage-fullscreen" : ""}`}
      aria-label="Unified sport launcher"
    >
      {!isFullScreen && (
        <div className="jk-stage-topbar">
          <div className="jk-stage-tabs" role="tablist" aria-label="Choose sport">
            {JIKU_SPORTS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === activeSport}
                className={`jk-stage-tab ${item.id === activeSport ? "is-active" : ""}`}
                onClick={() => onSelectSport(item.id)}
              >
                {item.title.replace("Jiku ", "")}
              </button>
            ))}
          </div>
          <div className="jk-stage-top-actions">
            <button
              type="button"
              className="jk-stage-action-btn is-primary"
              aria-label="Enter full screen"
              onClick={handleEnterFullScreen}
            >
              ⤢ Full
            </button>
            <button
              type="button"
              className="jk-stage-action-btn"
              aria-expanded={logOpen}
              onClick={() => setLogOpen((prev) => !prev)}
            >
              Log
            </button>
          </div>
        </div>
      )}

      {isFullScreen && (
        <button
          type="button"
          className="jk-fs-exit-pill"
          onClick={handleExitFullScreen}
          aria-label="Exit full screen back to Jiku hub"
        >
          ‹ Hub
        </button>
      )}

      <div className="jk-stage-frame-wrap">
        <iframe
          key={sport.id}
          src={sport.bundledPath}
          title={sport.title}
          allow="camera; microphone; fullscreen; autoplay"
          className="jk-stage-frame"
        />
      </div>

      {logOpen && !isFullScreen && (
        <div className="jk-log-sheet" role="dialog" aria-label={`Log ${sport.title} score`}>
          <div className="jk-log-sheet-head">
            <span className="jk-eyebrow">
              Log {sport.title} ({sport.metricUnit})
            </span>
            <button
              type="button"
              className="jk-stage-action-btn"
              onClick={() => setLogOpen(false)}
            >
              Close
            </button>
          </div>
          <form className="jk-log-sheet-form" onSubmit={handleRecordManual}>
            <input
              id="jk-score-input"
              type="number"
              min={0}
              value={manualScore}
              onChange={(e) => setManualScore(e.target.value)}
              placeholder={`e.g. ${sport.sampleBestScore}`}
              className="jk-input"
            />
            <button type="submit" className="jk-btn jk-btn-primary">
              Save &amp; Update Ring
            </button>
          </form>
          {savedNotice && <p className="jk-success">{savedNotice}</p>}
          <div className="jk-log-sheet-footer">
            <a
              href={sport.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="jk-btn jk-btn-ghost"
            >
              Open {sport.title} Externally ↗
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
