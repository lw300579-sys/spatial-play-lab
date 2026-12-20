import { useMemo, useState } from "react";
import {
  dailyEditionNumber,
  renderProofCardDataUrl,
  shareOrCopy,
  type JikuPassportState,
  type JikuSportId,
} from "../lib/habitCore.ts";
import { getSportMeta, JIKU_SPORTS } from "../lib/sportsRegistry.ts";

interface HighlightStudioProps {
  passport: JikuPassportState;
}

export function HighlightStudio({ passport }: HighlightStudioProps) {
  const [sportId, setSportId] = useState<JikuSportId>("baseball");
  const [aspect, setAspect] = useState<"9:16" | "4:5">("9:16");
  const [notice, setNotice] = useState("");
  const sport = getSportMeta(sportId);
  const stats = passport.sports[sportId];
  const hasRealBest = stats.bestScore > 0;
  const headline = hasRealBest ? stats.bestLabel.split(" ")[0] : sport.sampleBestLabel.split(" ")[0];
  const headlineUnit = hasRealBest
    ? stats.bestLabel.split(" ").slice(1).join(" ") || sport.metricUnit
    : sport.metricUnit;
  const previewUrl = useMemo(
    () =>
      renderProofCardDataUrl({
        aspect,
        sportLabel: sport.title,
        headlineValue: headline,
        headlineUnit,
        subtitle: `${sport.dailyModeLabel} · ${hasRealBest ? "Personal Best" : "Sample Card"}`,
        athleteName: passport.displayName,
        streakDays: passport.streak.currentStreak,
        editionNumber: dailyEditionNumber(),
        statPills: [
          { label: "Streak", value: `${passport.streak.currentStreak}d` },
          { label: "Rings", value: `${passport.triathlonRingsClosed}` },
          { label: "Runs", value: `${stats.sessionsCompleted}` },
        ],
        challengeUrl: sport.externalUrl,
      }),
    [aspect, sport, headline, headlineUnit, hasRealBest, passport, stats.sessionsCompleted],
  );

  function handleDownload() {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `jiku-${sportId}-${aspect.replace(":", "x")}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setNotice("High-res PNG saved ✓");
  }

  async function handleShareLink() {
    const outcome = await shareOrCopy({
      title: `${sport.title} Proof Card`,
      text: `${passport.displayName} hit ${headline} ${headlineUnit} on ${sport.title}!`,
      url: sport.externalUrl,
    });
    setNotice(outcome === "shared" ? "Shared ✓" : outcome === "copied" ? "Challenge link copied ✓" : "Copy blocked");
  }

  return (
    <section className="jk-panel jk-studio-panel" aria-label="9:16 Highlight Proof-Card Studio">
      <div className="jk-studio-head">
        <p className="jk-eyebrow">TikTok · Reels · iMessage ready</p>
        <h2>Proof-Card Studio</h2>
      </div>

      <div className="jk-studio-toolbar">
        <div className="jk-stage-tabs" role="tablist" aria-label="Highlight sport">
          {JIKU_SPORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === sportId}
              className={`jk-stage-tab ${item.id === sportId ? "is-active" : ""}`}
              onClick={() => setSportId(item.id)}
            >
              {item.title.replace("Jiku ", "")}
            </button>
          ))}
        </div>
        <div className="jk-aspect-toggle" role="group" aria-label="Card aspect ratio">
          <button
            type="button"
            className={`jk-stage-tab ${aspect === "9:16" ? "is-active" : ""}`}
            onClick={() => setAspect("9:16")}
          >
            9:16
          </button>
          <button
            type="button"
            className={`jk-stage-tab ${aspect === "4:5" ? "is-active" : ""}`}
            onClick={() => setAspect("4:5")}
          >
            4:5
          </button>
        </div>
      </div>

      <div className="jk-studio-layout">
        <div className="jk-studio-preview">
          {previewUrl ? (
            <img src={previewUrl} alt={`${sport.title} ${aspect} proof card`} className="jk-studio-img" />
          ) : (
            <p className="jk-muted">Rendering Canvas proof card…</p>
          )}
        </div>
        <div className="jk-studio-controls">
          <p className="jk-studio-caption">
            {aspect === "9:16" ? "1080×1920" : "1080×1350"} on-device PNG · zero server uploads
          </p>
          <div className="jk-studio-btn-row">
            <button type="button" className="jk-btn jk-btn-primary" onClick={handleDownload}>
              Download PNG
            </button>
            <button type="button" className="jk-btn jk-btn-secondary" onClick={() => void handleShareLink()}>
              Share Link
            </button>
          </div>
          {notice && <p className="jk-success jk-compact-notice">{notice}</p>}
        </div>
      </div>
    </section>
  );
}
