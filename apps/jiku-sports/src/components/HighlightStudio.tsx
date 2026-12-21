import { useMemo, useState } from "react";
import {
  dailyEditionNumber,
  renderProofCardDataUrl,
  shareOrCopy,
  type JikuPassportState,
  type JikuSportId,
} from "../lib/habitCore.ts";
import { buildSportChallengeTweet, buildXShareIntentUrl } from "../lib/shareIntents.ts";
import { getSportMeta, JIKU_SPORTS } from "../lib/sportsRegistry.ts";
import { IconShare } from "./Icons.tsx";

interface HighlightStudioProps {
  passport: JikuPassportState;
}

async function recordAnimatedClip(opts: {
  sportLabel: string;
  headlineNum: number;
  headlineRaw: string;
  headlineUnit: string;
  subtitle: string;
  athleteName: string;
  streakDays: number;
  ringsClosed: number;
  runsCount: number;
  editionNumber: number;
}): Promise<{ blob: Blob; ext: "mp4" | "webm"; mime: string } | null> {
  if (typeof document === "undefined" || typeof MediaRecorder === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof canvas.captureStream !== "function") return null;

  const preferredMimes = [
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  const chosenMime = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m));
  if (!chosenMime) return null;

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: chosenMime, videoBitsPerSecond: 2_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosenMime }));
  });

  recorder.start();
  const durationMs = 3000;
  const startTs = performance.now();

  await new Promise<void>((resolve) => {
    const drawFrame = () => {
      const elapsed = performance.now() - startTs;
      const t = Math.min(1, elapsed / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);

      // Background
      ctx.fillStyle = "#101d17";
      ctx.fillRect(0, 0, 720, 1280);

      // Ambient pulsing ring glow
      const glow = ctx.createRadialGradient(360, 560, 20, 360, 560, 340);
      glow.addColorStop(0, `rgba(200, 240, 106, ${(0.12 + 0.06 * Math.sin(t * Math.PI * 2)).toFixed(3)})`);
      glow.addColorStop(1, "rgba(16, 29, 23, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 720, 1280);

      // Outer hardware border
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, 648, 1208);

      // Top eyebrow
      ctx.fillStyle = "#c8f06a";
      ctx.font = "700 22px ui-monospace, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.fillText(`JIKU SPORTS · ${opts.sportLabel.toUpperCase()}`, 72, 128);
      ctx.fillStyle = "#b7c7bd";
      ctx.font = "600 18px ui-monospace, Menlo, monospace";
      ctx.fillText(`EDITION #${opts.editionNumber} · ${opts.athleteName.toUpperCase()}`, 72, 166);

      // Animated kinetic ring
      ctx.beginPath();
      ctx.arc(360, 500, 185, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.10)";
      ctx.lineWidth = 22;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(360, 500, 185, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.08, ease));
      ctx.strokeStyle = "#c8f06a";
      ctx.lineWidth = 22;
      ctx.lineCap = "round";
      ctx.stroke();

      // Count-up headline score
      const displayVal =
        Number.isFinite(opts.headlineNum) && opts.headlineNum > 0
          ? Math.round(opts.headlineNum * ease).toLocaleString()
          : opts.headlineRaw;
      ctx.fillStyle = "#f4f6ec";
      ctx.font = "800 108px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(displayVal, 360, 515);

      ctx.fillStyle = "#c8f06a";
      ctx.font = "700 30px ui-monospace, Menlo, monospace";
      ctx.fillText(opts.headlineUnit, 360, 572);

      ctx.fillStyle = "#b7c7bd";
      ctx.font = "600 24px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(opts.subtitle, 360, 760);

      // 3 Stat tiles
      const tiles = [
        { label: "STREAK", value: `${opts.streakDays}d` },
        { label: "RINGS", value: `${opts.ringsClosed}` },
        { label: "RUNS", value: `${opts.runsCount}` },
      ];
      tiles.forEach((tile, i) => {
        const tx = 72 + i * 200;
        const ty = 850;
        ctx.fillStyle = "#172921";
        ctx.fillRect(tx, ty, 176, 128);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 2;
        ctx.strokeRect(tx, ty, 176, 128);
        ctx.textAlign = "left";
        ctx.fillStyle = "#b7c7bd";
        ctx.font = "600 16px ui-monospace, Menlo, monospace";
        ctx.fillText(tile.label, tx + 22, ty + 42);
        ctx.fillStyle = "#f4f6ec";
        ctx.font = "800 44px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(tile.value, tx + 22, ty + 96);
      });

      // Bottom watermark CTA
      ctx.textAlign = "center";
      ctx.fillStyle = "#c8f06a";
      ctx.font = "700 20px ui-monospace, Menlo, monospace";
      ctx.fillText("BEAT THIS RUN ON CAMERA", 360, 1138);
      ctx.fillStyle = "#f4f6ec";
      ctx.font = "700 26px ui-monospace, Menlo, monospace";
      ctx.fillText("jiku-sports.vercel.app", 360, 1182);

      if (t < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        resolve();
      }
    };
    requestAnimationFrame(drawFrame);
  });

  recorder.stop();
  const blob = await done;
  stream.getTracks().forEach((tr) => tr.stop());
  const ext = chosenMime.includes("mp4") ? "mp4" : "webm";
  return { blob, ext, mime: chosenMime };
}

export function HighlightStudio({ passport }: HighlightStudioProps) {
  const [sportId, setSportId] = useState<JikuSportId>("baseball");
  const [aspect, setAspect] = useState<"9:16" | "4:5">("9:16");
  const [recording, setRecording] = useState(false);
  const [notice, setNotice] = useState("");
  const sport = getSportMeta(sportId);
  const stats = passport.sports[sportId];
  const hasRealBest = stats.bestScore > 0;
  const headline = hasRealBest ? stats.bestLabel.split(" ")[0] : sport.sampleBestLabel.split(" ")[0];
  const headlineNum = Number(headline.replaceAll(",", ""));
  const headlineUnit = hasRealBest
    ? stats.bestLabel.split(" ").slice(1).join(" ") || sport.metricUnit
    : sport.metricUnit;
  const edition = dailyEditionNumber();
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
        editionNumber: edition,
        statPills: [
          { label: "Streak", value: `${passport.streak.currentStreak}d` },
          { label: "Rings", value: `${passport.triathlonRingsClosed}` },
          { label: "Runs", value: `${stats.sessionsCompleted}` },
        ],
        challengeUrl: "https://jiku-sports.vercel.app",
      }),
    [aspect, sport, headline, headlineUnit, hasRealBest, passport, edition, stats.sessionsCompleted],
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

  async function handleExportVideo() {
    if (recording) return;
    setRecording(true);
    setNotice("Rendering 3s 9:16 reel…");
    try {
      const clip = await recordAnimatedClip({
        sportLabel: sport.title,
        headlineNum,
        headlineRaw: headline,
        headlineUnit,
        subtitle: `${sport.dailyModeLabel} · ${hasRealBest ? "Personal Best" : "Sample Card"}`,
        athleteName: passport.displayName,
        streakDays: passport.streak.currentStreak,
        ringsClosed: passport.triathlonRingsClosed,
        runsCount: stats.sessionsCompleted,
        editionNumber: edition,
      });
      if (!clip) {
        handleDownload();
        setNotice("Video unsupported here — saved PNG instead ✓");
        return;
      }
      const filename = `jiku-${sportId}-reel.${clip.ext}`;
      const file = new File([clip.blob], filename, { type: clip.mime });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({
          files: [file],
          title: `${sport.title} Reel`,
          text: `${passport.displayName} hit ${headline} ${headlineUnit} on Jiku Sports! https://jiku-sports.vercel.app`,
        });
        setNotice("9:16 video clip shared ✓");
      } else {
        const url = URL.createObjectURL(clip.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setNotice(`3s 9:16 .${clip.ext} saved ✓`);
      }
    } catch {
      setNotice("Share canceled.");
    } finally {
      setRecording(false);
    }
  }

  async function handleShareLink() {
    const outcome = await shareOrCopy({
      title: `${sport.title} Proof Card`,
      text: `${passport.displayName} hit ${headline} ${headlineUnit} on ${sport.title}!`,
      url: `https://jiku-sports.vercel.app/?sport=${sportId}`,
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
            {aspect === "9:16" ? "1080×1920" : "1080×1350"} PNG &amp; 3s animated reel · on-device
          </p>
          <div className="jk-studio-btn-row jk-studio-btn-row-3">
            <button
              type="button"
              className="jk-btn jk-btn-primary jk-btn-compact"
              disabled={recording}
              onClick={() => void handleExportVideo()}
            >
              {recording ? "Rendering…" : "Video Clip"}
            </button>
            <button type="button" className="jk-btn jk-btn-secondary jk-btn-compact" onClick={handleDownload}>
              PNG
            </button>
            <button type="button" className="jk-btn jk-btn-secondary jk-btn-compact" onClick={() => void handleShareLink()}>
              Copy
            </button>
          </div>
          <a
            href={buildXShareIntentUrl(
              buildSportChallengeTweet({
                sportTitle: sport.title,
                metricLabel: `${headline} ${headlineUnit}`,
                hasPersonalBest: hasRealBest,
              }),
              `https://jiku-sports.vercel.app/?sport=${sportId}`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="jk-btn jk-btn-ghost jk-btn-compact jk-x-cta"
          >
            <IconShare size={14} />
            Share Reel on X
          </a>
          {notice && <p className="jk-success jk-compact-notice">{notice}</p>}
        </div>
      </div>
    </section>
  );
}
