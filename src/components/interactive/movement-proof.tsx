"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  buildReplayTimeline,
  CONTACT_PLANE_X,
  createInitialRuntimeState,
  describeFilterDecision,
  LOGICAL_H,
  LOGICAL_W,
  OCCLUSION_RECT,
  stepTracker,
  TRACK_H,
  TUNING_PRESETS,
  type FilterRuntimeState,
  type NoiseLevel,
  type PresetGesture,
  type SampleRateHz,
  type SimMode,
  type SportSkin,
  type TrackerStepResult,
  type TuningPresetId,
  type Vec2,
  type WatchdogPhase,
} from "./movement-proof-engine";

interface Ripple {
  x: number;
  y: number;
  bornAt: number;
  kind: "scored" | "rejected" | "phantom";
  label: string;
}

type DrillPhase = "idle" | "hold" | "window" | "result";

interface DrillVerdict {
  rawText: string;
  rawOk: boolean;
  emaText: string;
  emaOk: boolean;
  smoothText: string;
  smoothOk: boolean;
  summary: string;
}

const MAX_TRAIL = 38;
const MAX_SCOPE = 56;

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function MovementProof({
  defaultMode = "filter",
  defaultSport = "boxing",
}: {
  defaultMode?: SimMode;
  defaultSport?: SportSkin;
}) {
  const baseId = useId();
  const minCutoffId = `${baseId}-min-cutoff`;
  const betaId = `${baseId}-beta`;
  const thresholdId = `${baseId}-threshold`;
  const scrubberId = `${baseId}-scrubber`;

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const [mode, setMode] = useState<SimMode>(defaultMode);
  const [sport, setSport] = useState<SportSkin>(defaultSport);
  const [noiseLevel, setNoiseLevel] = useState<NoiseLevel>("normal");
  const [minCutoff, setMinCutoff] = useState(1.2);
  const [beta, setBeta] = useState(0.015);
  const [sampleFps, setSampleFps] = useState<SampleRateHz>(60);
  const [activePreset, setActivePreset] = useState<TuningPresetId | "custom">("tuned");
  const [showEma, setShowEma] = useState(true);
  const [velocityThreshold, setVelocityThreshold] = useState(340);
  const [occlusionForced, setOcclusionForced] = useState(false);

  // Replay transport state
  const [activeGesture, setActiveGesture] = useState<PresetGesture>(
    defaultSport === "baseball" ? "baseball" : "combo",
  );
  const [sourceKind, setSourceKind] = useState<"replay" | "live">("replay");
  const [isPlaying, setIsPlaying] = useState(() => defaultMode === "filter");
  const [slowMo, setSlowMo] = useState(false);
  const [frameIndex, setFrameIndex] = useState(40);

  // Live pointer + consequence telemetry
  const [liveHistory, setLiveHistory] = useState<TrackerStepResult[]>([]);
  const [consequences, setConsequences] = useState({
    rawPhantoms: 0,
    smoothHits: 0,
    smoothRejects: 0,
    lastGateNote:
      "Sweep fast across the contact plane to score, or drift slowly in guard to test rejection.",
  });

  // Playable timing drill (Contact Gate mode)
  const [drillPhase, setDrillPhase] = useState<DrillPhase>("idle");
  const [drillStatus, setDrillStatus] = useState(
    "Hold steady inside the Guard Box, then snap across the plane when the target flashes.",
  );
  const [drillVerdict, setDrillVerdict] = useState<DrillVerdict | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Live pointer runtime refs
  const liveRuntimeRef = useRef<FilterRuntimeState>(createInitialRuntimeState(77));
  const ripplesRef = useRef<Ripple[]>([]);
  const activePointerIdRef = useRef<number | null>(null);
  const rippleRafRef = useRef<number | null>(null);

  // Timing drill refs
  const drillTimerRef = useRef<number | null>(null);
  const drillHoldPhantomsRef = useRef<number>(0);
  const drillSmoothScoredRef = useRef<boolean>(false);
  const drillEmaLagAtCrossRef = useRef<number | null>(null);
  const drillPhaseRef = useRef<DrillPhase>("idle");

  const noiseAmplitude = noiseLevel === "low" ? 5 : noiseLevel === "high" ? 20 : 12;

  // Deterministic full replay timeline recomputed cleanly when tuning or preset changes
  const replayTimeline = useMemo(
    () =>
      buildReplayTimeline(activeGesture, sampleFps, {
        mode,
        minCutoff,
        beta,
        noiseAmplitude,
        velocityThreshold,
        occlusionForced,
      }),
    [activeGesture, sampleFps, mode, minCutoff, beta, noiseAmplitude, velocityThreshold, occlusionForced],
  );

  // Clamp frame index if timeline length shrank (e.g., 60fps -> 15fps)
  const clampedFrameIndex = Math.min(frameIndex, Math.max(0, replayTimeline.length - 1));

  // Active history slice and current step (from either scrubbed/playing replay or live pointer)
  const activeSlice = useMemo(() => {
    if (sourceKind === "live" && liveHistory.length > 0) {
      return liveHistory;
    }
    return replayTimeline.slice(0, clampedFrameIndex + 1);
  }, [sourceKind, liveHistory, replayTimeline, clampedFrameIndex]);

  const currentStep =
    sourceKind === "live" && liveHistory.length > 0
      ? liveHistory[liveHistory.length - 1]
      : (replayTimeline[clampedFrameIndex] ?? replayTimeline[0]);

  // Replay-mode cumulative counts up to current frame
  const replayTotals = useMemo(() => {
    let rawPhantoms = 0;
    let smoothHits = 0;
    let smoothRejects = 0;
    let maxEmaLagMs = 0;
    for (const s of activeSlice) {
      if (s.rawPhantomInGuard) rawPhantoms += 1;
      if (s.smoothScored) smoothHits += 1;
      if (s.smoothRejected) smoothRejects += 1;
      if (s.emaLagMs > maxEmaLagMs) maxEmaLagMs = s.emaLagMs;
    }
    return { rawPhantoms, smoothHits, smoothRejects, maxEmaLagMs };
  }, [activeSlice]);

  // Replay playback loop (respects slow-mo and reduced motion)
  useEffect(() => {
    if (!isPlaying || sourceKind !== "replay" || prefersReducedMotion) return;

    const frameIntervalMs = (1000 / sampleFps) * (slowMo ? 4 : 1);
    let lastTick = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (now - lastTick >= frameIntervalMs) {
        lastTick = now;
        setFrameIndex((prev) => {
          const next = prev + 1;
          return next >= replayTimeline.length ? 0 : next;
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, sourceKind, prefersReducedMotion, sampleFps, slowMo, replayTimeline.length]);

  // Canvas drawing
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scaleX = canvas.width / (LOGICAL_W * dpr);
    const scaleY = canvas.height / (LOGICAL_H * dpr);

    ctx.save();
    ctx.setTransform(dpr * scaleX, 0, 0, dpr * scaleY, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Measurement grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
    ctx.lineWidth = 1;
    for (let x = 40; x < LOGICAL_W; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, TRACK_H);
      ctx.stroke();
    }
    for (let y = 40; y < TRACK_H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_W, y);
      ctx.stroke();
    }

    // Sport-specific field zones
    const guardBox = { x: 24, y: 38, w: 196, h: TRACK_H - 72 };
    ctx.fillStyle =
      drillPhase === "hold" ? "rgba(200, 240, 106, 0.07)" : "rgba(255, 255, 255, 0.025)";
    ctx.fillRect(guardBox.x, guardBox.y, guardBox.w, guardBox.h);
    ctx.strokeStyle =
      drillPhase === "hold" ? "rgba(200, 240, 106, 0.55)" : "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(guardBox.x, guardBox.y, guardBox.w, guardBox.h);
    ctx.setLineDash([]);

    ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
    ctx.fillText(
      sport === "baseball" ? "READY STANCE" : "GUARD BOX (CALM ZONE)",
      guardBox.x + 8,
      guardBox.y + 15,
    );

    // Target pad / Strike zone on the right side
    const targetX = LOGICAL_W * 0.81;
    const targetY = TRACK_H * 0.52;
    const targetActive = drillPhase === "window" || Boolean(currentStep?.smoothScored);

    ctx.strokeStyle = targetActive ? "#c8f06a" : "rgba(200, 240, 106, 0.28)";
    ctx.fillStyle = targetActive ? "rgba(200, 240, 106, 0.16)" : "rgba(200, 240, 106, 0.04)";
    ctx.lineWidth = targetActive ? 2.5 : 1.5;
    if (sport === "boxing") {
      ctx.beginPath();
      ctx.arc(targetX, targetY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = targetActive ? "#c8f06a" : "rgba(200, 240, 106, 0.7)";
      ctx.fillText(drillPhase === "window" ? "STRIKE NOW!" : "TARGET PAD", targetX - 31, targetY - 31);
    } else {
      ctx.strokeRect(targetX - 24, targetY - 28, 48, 56);
      ctx.fillRect(targetX - 24, targetY - 28, 48, 56);
      ctx.fillStyle = targetActive ? "#c8f06a" : "rgba(200, 240, 106, 0.7)";
      ctx.fillText(drillPhase === "window" ? "SWING NOW!" : "STRIKE ZONE", targetX - 32, targetY - 35);
    }

    // Contact plane line (always visible subtly, emphasized in gate mode)
    ctx.strokeStyle =
      mode === "gate"
        ? drillPhase === "window"
          ? "#c8f06a"
          : "rgba(200, 240, 106, 0.58)"
        : "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = mode === "gate" ? 2 : 1;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(CONTACT_PLANE_X, 14);
    ctx.lineTo(CONTACT_PLANE_X, TRACK_H - 12);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = mode === "gate" ? "rgba(200, 240, 106, 0.9)" : "rgba(255, 255, 255, 0.42)";
    ctx.fillText(
      sport === "baseball" ? "BAT PLANE" : "CONTACT PLANE",
      CONTACT_PLANE_X - 42,
      20,
    );

    // Occlusion zone in recovery mode
    if (mode === "recovery") {
      ctx.fillStyle = "rgba(183, 61, 43, 0.14)";
      ctx.fillRect(OCCLUSION_RECT.x, OCCLUSION_RECT.y, OCCLUSION_RECT.w, OCCLUSION_RECT.h);
      ctx.strokeStyle = "rgba(227, 109, 88, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(OCCLUSION_RECT.x, OCCLUSION_RECT.y, OCCLUSION_RECT.w, OCCLUSION_RECT.h);
      ctx.setLineDash([]);

      ctx.fillStyle = "#f2a495";
      ctx.fillText("OCCLUSION ZONE", OCCLUSION_RECT.x + 10, OCCLUSION_RECT.y + 16);
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fillText("CONF < 0.45 -> HOLD -> PAUSE", OCCLUSION_RECT.x + 10, OCCLUSION_RECT.y + 30);
    }

    const trail = activeSlice.slice(-MAX_TRAIL);
    if (trail.length > 0) {
      // 1. True Ground-Truth wrist path (dashed white reference)
      if (trail.length > 1) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(trail[0].truePt.x, trail[0].truePt.y);
        for (let i = 1; i < trail.length; i += 1) {
          ctx.lineTo(trail[i].truePt.x, trail[i].truePt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 2. Raw noisy camera trail
      if (trail.length > 1) {
        ctx.strokeStyle = "rgba(227, 109, 88, 0.65)";
        ctx.lineWidth = 1.35;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(trail[0].rawPt.x, trail[0].rawPt.y);
        for (let i = 1; i < trail.length; i += 1) {
          ctx.lineTo(trail[i].rawPt.x, trail[i].rawPt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 3. Fixed-alpha EMA trail + visible rubber-band tether to true hand
      if (showEma && trail.length > 1) {
        ctx.strokeStyle = "rgba(212, 163, 72, 0.85)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(trail[0].emaPt.x, trail[0].emaPt.y);
        for (let i = 1; i < trail.length; i += 1) {
          ctx.lineTo(trail[i].emaPt.x, trail[i].emaPt.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 4. 1-Euro adaptive path
      const latest = trail[trail.length - 1];
      const isPaused = mode === "recovery" && latest.watchdogPhase.startsWith("PAUSED");
      if (trail.length > 1) {
        ctx.strokeStyle = isPaused ? "rgba(227, 109, 88, 0.85)" : "#c8f06a";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(trail[0].smoothPt.x, trail[0].smoothPt.y);
        for (let i = 1; i < trail.length; i += 1) {
          ctx.lineTo(trail[i].smoothPt.x, trail[i].smoothPt.y);
        }
        ctx.stroke();
      }

      // Rubber-band lag tether from True Hand -> Fixed EMA when lagging noticeably
      if (showEma && latest.emaLagPx > 6) {
        ctx.strokeStyle = "rgba(212, 163, 72, 0.55)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(latest.truePt.x, latest.truePt.y);
        ctx.lineTo(latest.emaPt.x, latest.emaPt.y);
        ctx.stroke();
      }

      // True hand ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      ctx.arc(latest.truePt.x, latest.truePt.y, 7.5, 0, Math.PI * 2);
      ctx.stroke();

      // Raw noisy crosshair
      ctx.strokeStyle = "#e36d58";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(latest.rawPt.x - 4.5, latest.rawPt.y);
      ctx.lineTo(latest.rawPt.x + 4.5, latest.rawPt.y);
      ctx.moveTo(latest.rawPt.x, latest.rawPt.y - 4.5);
      ctx.lineTo(latest.rawPt.x, latest.rawPt.y + 4.5);
      ctx.stroke();

      // Fixed EMA head
      if (showEma) {
        ctx.fillStyle = "#d4a348";
        ctx.beginPath();
        ctx.arc(latest.emaPt.x, latest.emaPt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1-Euro head
      ctx.fillStyle = isPaused ? "#e36d58" : "#c8f06a";
      ctx.beginPath();
      ctx.arc(latest.smoothPt.x, latest.smoothPt.y, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Replay-mode hit / phantom marker badges
      if (sourceKind === "replay") {
        for (const s of trail) {
          if (s.smoothScored) {
            ctx.fillStyle = "#c8f06a";
            ctx.beginPath();
            ctx.arc(s.smoothPt.x, s.smoothPt.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText("HIT", Math.min(s.smoothPt.x + 8, LOGICAL_W - 34), Math.max(s.smoothPt.y - 8, 22));
          } else if (s.rawPhantomInGuard && mode === "gate") {
            ctx.fillStyle = "#f2a495";
            ctx.fillText("!", s.rawPt.x + 5, s.rawPt.y - 4);
          }
        }
      }
    }

    // Live interaction ripples
    const now = performance.now();
    const activeRipples = ripplesRef.current.filter((r) => {
      if (r.bornAt === 0) r.bornAt = now;
      return now - r.bornAt < 650;
    });
    ripplesRef.current = activeRipples;
    for (const r of activeRipples) {
      const p = (now - r.bornAt) / 650;
      const radius = 6 + p * 32;
      const alpha = 1 - p;
      ctx.strokeStyle =
        r.kind === "scored"
          ? `rgba(200, 240, 106, ${alpha})`
          : `rgba(227, 109, 88, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "700 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle =
        r.kind === "scored" ? `rgba(200, 240, 106, ${alpha})` : `rgba(242, 164, 149, ${alpha})`;
      ctx.fillText(r.label, Math.min(r.x + 8, LOGICAL_W - 88), Math.max(r.y - 10, 18));
    }

    // Bottom Dual Diagnostic Strip (Wobble Error vs Hand-to-Glove Lag)
    ctx.fillStyle = "rgba(8, 16, 12, 0.92)";
    ctx.fillRect(0, TRACK_H, LOGICAL_W, LOGICAL_H - TRACK_H);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, TRACK_H);
    ctx.lineTo(LOGICAL_W, TRACK_H);
    ctx.moveTo(LOGICAL_W * 0.5, TRACK_H);
    ctx.lineTo(LOGICAL_W * 0.5, LOGICAL_H);
    ctx.stroke();

    ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.fillText("CAMERA WOBBLE VS 1-EURO (PX)", 10, TRACK_H + 14);
    ctx.fillText("HAND-TO-GLOVE LAG (PX)", LOGICAL_W * 0.5 + 10, TRACK_H + 14);

    const scopeSamples = activeSlice.slice(-MAX_SCOPE);
    if (scopeSamples.length > 1) {
      const stripTop = TRACK_H + 20;
      const stripH = LOGICAL_H - stripTop - 6;
      const maxErr = 34;

      // Left half: Wobble (Raw vs 1-Euro)
      const leftStart = 10;
      const leftStepW = (LOGICAL_W * 0.5 - 20) / Math.max(scopeSamples.length - 1, 1);

      ctx.strokeStyle = "rgba(227, 109, 88, 0.72)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      scopeSamples.forEach((s, idx) => {
        const sx = leftStart + idx * leftStepW;
        const sy = TRACK_H + (LOGICAL_H - TRACK_H) - 5 - Math.min(1, s.rawWobblePx / maxErr) * stripH;
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      ctx.strokeStyle = "#c8f06a";
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      scopeSamples.forEach((s, idx) => {
        const sx = leftStart + idx * leftStepW;
        const sy = TRACK_H + (LOGICAL_H - TRACK_H) - 5 - Math.min(1, s.smoothWobblePx / maxErr) * stripH;
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();

      // Right half: Lag behind true hand (Fixed EMA vs 1-Euro)
      const rightStart = LOGICAL_W * 0.5 + 10;
      const rightStepW = (LOGICAL_W * 0.5 - 20) / Math.max(scopeSamples.length - 1, 1);
      const maxLag = 55;

      if (showEma) {
        ctx.strokeStyle = "rgba(212, 163, 72, 0.88)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        scopeSamples.forEach((s, idx) => {
          const sx = rightStart + idx * rightStepW;
          const sy = TRACK_H + (LOGICAL_H - TRACK_H) - 5 - Math.min(1, s.emaLagPx / maxLag) * stripH;
          if (idx === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        });
        ctx.stroke();
      }

      ctx.strokeStyle = "#c8f06a";
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      scopeSamples.forEach((s, idx) => {
        const sx = rightStart + idx * rightStepW;
        const sy = TRACK_H + (LOGICAL_H - TRACK_H) - 5 - Math.min(1, s.smoothLagPx / maxLag) * stripH;
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
    }

    ctx.restore();
  }, [activeSlice, currentStep?.smoothScored, drillPhase, mode, showEma, sourceKind, sport]);

  // ResizeObserver for crisp HiDPI canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(Math.round((rect.width || LOGICAL_W) * dpr), LOGICAL_W);
      const targetH = Math.max(Math.round((rect.height || LOGICAL_H) * dpr), LOGICAL_H);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      drawCanvas();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [drawCanvas]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const scheduleRippleLoop = useCallback(() => {
    if (rippleRafRef.current !== null) return;
    const tick = () => {
      drawCanvas();
      if (ripplesRef.current.length > 0) {
        rippleRafRef.current = requestAnimationFrame(tick);
      } else {
        rippleRafRef.current = null;
      }
    };
    rippleRafRef.current = requestAnimationFrame(tick);
  }, [drawCanvas]);

  useEffect(() => {
    return () => {
      if (rippleRafRef.current !== null) cancelAnimationFrame(rippleRafRef.current);
      if (drillTimerRef.current !== null) window.clearTimeout(drillTimerRef.current);
    };
  }, []);

  function clearDrillTimers() {
    if (drillTimerRef.current !== null) {
      window.clearTimeout(drillTimerRef.current);
      drillTimerRef.current = null;
    }
  }

  function updateDrillPhase(next: DrillPhase) {
    drillPhaseRef.current = next;
    setDrillPhase(next);
  }

  function finishDrill(reason: "scored" | "late" | "missed") {
    clearDrillTimers();
    const phantoms = drillHoldPhantomsRef.current;
    const emaLag = drillEmaLagAtCrossRef.current;
    const rawOk = phantoms === 0;
    const emaOk = emaLag !== null && emaLag <= 35;
    const smoothOk = reason === "scored";

    updateDrillPhase("result");
    setDrillVerdict({
      rawOk,
      rawText:
        phantoms > 0
          ? `False-fired ${phantoms}× in guard from jitter`
          : "Held steady (low jitter)",
      emaOk,
      emaText:
        emaLag === null
          ? "Too slow to reach contact plane in time"
          : emaLag > 35
            ? `Arrived ~${emaLag} ms late behind hand`
            : `Arrived (~${emaLag} ms lag)`,
      smoothOk,
      smoothText:
        reason === "scored"
          ? "Calm in guard, then snapped across window on time"
          : reason === "late"
            ? "Too sluggish — missed the open strike window"
            : "Crossed slowly or stopped short of the plane",
      summary:
        reason === "scored"
          ? "1-Euro passed both tests: steady guard + on-time impact."
          : reason === "late"
            ? "Window closed before impact — try raising punch snap (β) or using Tuned preset."
            : "Drill finished — drag faster across the contact plane on the flash.",
    });
    setDrillStatus(
      reason === "scored"
        ? "Window hit! Compare how Raw, Fixed EMA, and 1-Euro behaved on your attempt."
        : "Window missed — review the 3-tracker breakdown below or retry.",
    );
  }

  function startTimingDrill() {
    clearDrillTimers();
    setMode("gate");
    setSourceKind("live");
    setIsPlaying(false);
    liveRuntimeRef.current = createInitialRuntimeState(99);
    ripplesRef.current = [];
    drillHoldPhantomsRef.current = 0;
    drillSmoothScoredRef.current = false;
    drillEmaLagAtCrossRef.current = null;
    setDrillVerdict(null);
    updateDrillPhase("hold");
    setDrillStatus("Step 1/2: Hold your cursor or finger inside the Guard Box for 1 second…");

    // Seed initial position inside Guard Box so visual immediately shows
    const seedStep = stepTracker(
      liveRuntimeRef.current,
      { x: 112, y: 112 },
      0,
      {
        mode: "gate",
        minCutoff,
        beta,
        noiseAmplitude,
        velocityThreshold,
        occlusionForced: false,
      },
    );
    setLiveHistory([seedStep]);

    drillTimerRef.current = window.setTimeout(() => {
      if (drillPhaseRef.current !== "hold") return;
      updateDrillPhase("window");
      setDrillStatus("Step 2/2: STRIKE NOW! Snap across the Contact Plane within 420 ms!");

      drillTimerRef.current = window.setTimeout(() => {
        if (drillPhaseRef.current === "window" && !drillSmoothScoredRef.current) {
          finishDrill("late");
        }
      }, 420);
    }, 1050);
  }

  function handleLiveSample(pt: Vec2, timestampMs: number) {
    const step = stepTracker(liveRuntimeRef.current, pt, timestampMs, {
      mode,
      minCutoff,
      beta,
      noiseAmplitude,
      velocityThreshold,
      occlusionForced,
    });

    setLiveHistory((prev) => [...prev.slice(-79), step]);

    if (step.rawPhantomInGuard) {
      if (drillPhaseRef.current === "hold") {
        drillHoldPhantomsRef.current += 1;
      }
      setConsequences((prev) => ({ ...prev, rawPhantoms: prev.rawPhantoms + 1 }));
    }

    if (mode === "gate") {
      if (step.emaCrossed && drillPhaseRef.current === "window") {
        drillEmaLagAtCrossRef.current = step.emaLagMs;
      }
      if (step.smoothScored) {
        ripplesRef.current.push({
          x: CONTACT_PLANE_X,
          y: step.smoothPt.y,
          bornAt: 0,
          kind: "scored",
          label: "+163 PTS",
        });
        scheduleRippleLoop();
        setConsequences((prev) => ({
          ...prev,
          smoothHits: prev.smoothHits + 1,
          lastGateNote: `Crossed at ${Math.round(step.speedPx)} px/s (>= ${velocityThreshold}) -> Contact scored`,
        }));
        if (drillPhaseRef.current === "window") {
          drillSmoothScoredRef.current = true;
          drillEmaLagAtCrossRef.current = step.emaLagMs;
          finishDrill("scored");
        }
      } else if (step.smoothRejected) {
        ripplesRef.current.push({
          x: CONTACT_PLANE_X,
          y: step.smoothPt.y,
          bornAt: 0,
          kind: "rejected",
          label: "REJECTED",
        });
        scheduleRippleLoop();
        setConsequences((prev) => ({
          ...prev,
          smoothRejects: prev.smoothRejects + 1,
          lastGateNote: `Crossed at ${Math.round(step.speedPx)} px/s (< ${velocityThreshold}) -> Guard drift rejected`,
        }));
      }
    }
  }

  function canvasCoordsFromEvent(event: React.PointerEvent<HTMLCanvasElement>): Vec2 | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(rect.width, 1)) * LOGICAL_W,
      y: ((event.clientY - rect.top) / Math.max(rect.height, 1)) * LOGICAL_H,
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    setIsPlaying(false);
    if (sourceKind !== "live") {
      liveRuntimeRef.current = createInitialRuntimeState(77);
      setLiveHistory([]);
      setSourceKind("live");
    }
    activePointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    const coords = canvasCoordsFromEvent(event);
    if (coords) handleLiveSample(coords, event.timeStamp);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.pointerType === "touch" && activePointerIdRef.current !== event.pointerId) return;
    if (sourceKind !== "live" && event.buttons === 0 && event.pointerType === "mouse") {
      // Allow hover exploration on desktop when replay is paused
      if (isPlaying) return;
      liveRuntimeRef.current = createInitialRuntimeState(77);
      setLiveHistory([]);
      setSourceKind("live");
    }
    if (isPlaying) return;
    const coords = canvasCoordsFromEvent(event);
    if (coords) handleLiveSample(coords, event.timeStamp);
  }

  function handlePointerRelease(event: React.PointerEvent<HTMLCanvasElement>) {
    if (activePointerIdRef.current === event.pointerId) {
      activePointerIdRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
  }

  function applyTuningPreset(preset: (typeof TUNING_PRESETS)[number]) {
    setMinCutoff(preset.minCutoff);
    setBeta(preset.beta);
    setSampleFps(preset.fps);
    setActivePreset(preset.id);
  }

  function selectReplayGesture(gesture: PresetGesture) {
    clearDrillTimers();
    updateDrillPhase("idle");
    setActiveGesture(gesture);
    setSourceKind("replay");
    setFrameIndex(0);
    if (gesture === "baseball") setSport("baseball");
    if (gesture === "combo" || gesture === "guard") setSport("boxing");
    if (!prefersReducedMotion) {
      setIsPlaying(true);
    } else {
      setFrameIndex(Math.floor(replayTimeline.length * 0.48));
    }
  }

  // Telemetry & bandwidth bar math
  const cutoffHz = currentStep?.cutoffHz ?? minCutoff;
  const bandwidthPct = Math.max(4, Math.min(100, Math.round(((cutoffHz - 0.4) / 14) * 100)));
  const narratorText = currentStep
    ? describeFilterDecision(currentStep, mode, sampleFps)
    : "Move across the stage or run a replay to inspect filter behavior.";

  const activePhantoms = sourceKind === "live" ? consequences.rawPhantoms : replayTotals.rawPhantoms;
  const activeHits = sourceKind === "live" ? consequences.smoothHits : replayTotals.smoothHits;
  const activeRejects =
    sourceKind === "live" ? consequences.smoothRejects : replayTotals.smoothRejects;

  const wobbleDisplay = Math.round((currentStep?.rawWobblePx ?? 0) * 10) / 10;
  const smoothWobbleDisplay = Math.round((currentStep?.smoothWobblePx ?? 0) * 10) / 10;
  const emaLagMsDisplay = currentStep?.emaLagMs ?? 0;
  const emaLagPxDisplay = Math.round((currentStep?.emaLagPx ?? 0) * 10) / 10;
  const smoothLagMsDisplay = currentStep?.smoothLagMs ?? 0;
  const confDisplay = currentStep?.confidence ?? 0.94;
  const dwellDisplay = currentStep?.dwellMs ?? 0;
  const watchdogPhase: WatchdogPhase = currentStep?.watchdogPhase ?? "LOCKED";

  const modeTitle =
    mode === "filter"
      ? "1-Euro predictor-corrector vs. noisy landmark stream"
      : mode === "gate"
        ? "Planar contact & active-swing velocity gate"
        : "Tracking-loss occlusion & liveness watchdog";

  return (
    <div className="interactive-panel mt-8" aria-label="Movement proof simulation">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--paper)] px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <p className="eyebrow">Interactive simulation · 100% camera-free</p>
          <p className="mt-0.5 text-sm font-semibold text-[var(--ink)]">{modeTitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-[var(--radius-control)] border border-[var(--rule)] bg-[var(--paper-recessed)] p-0.5" role="group" aria-label="Sport field context">
            {(
              [
                { id: "boxing", label: "Boxing" },
                { id: "baseball", label: "Baseball" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                className={sport === s.id ? "btn-primary" : "btn-secondary"}
                style={{ minHeight: "36px", padding: "0.25rem 0.65rem", fontSize: "0.74rem", border: "none" }}
                aria-pressed={sport === s.id}
                onClick={() => setSport(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Simulation mode">
            {(
              [
                { id: "filter", label: "1-Euro Filter" },
                { id: "gate", label: "Contact Gate" },
                { id: "recovery", label: "Tracking Loss" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                className={mode === item.id ? "btn-primary" : "btn-secondary"}
                style={{ minHeight: "40px", padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
                aria-pressed={mode === item.id}
                onClick={() => {
                  clearDrillTimers();
                  updateDrillPhase("idle");
                  setMode(item.id);
                  setOcclusionForced(false);
                  if (item.id === "recovery") {
                    setActiveGesture("occlusion");
                    setSourceKind("replay");
                    setFrameIndex(Math.floor(replayTimeline.length * 0.5));
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid min-w-0 gap-4 p-4 lg:grid-cols-[1.32fr_0.68fr] lg:p-5">
        {/* Left column: Stage + Replay Transport + 3-Tracker Consequence Strip */}
        <div className="min-w-0 space-y-3">
          <div ref={stageRef} className="interactive-stage relative overflow-hidden p-2.5 sm:p-3">
            <canvas
              ref={canvasRef}
              width={LOGICAL_W}
              height={LOGICAL_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className="aspect-[560/268] w-full cursor-crosshair touch-none rounded-[6px]"
              aria-label="Interactive movement tracking canvas; drag to simulate hand movement or scrub the deterministic replay"
            />

            {/* Replay transport & frame scrubber */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2.5">
              <button
                type="button"
                className="gameplay-toggle"
                style={{ minHeight: "40px", padding: "0.25rem 0.75rem", fontSize: "0.75rem" }}
                onClick={() => {
                  if (sourceKind === "live") {
                    setSourceKind("replay");
                    setFrameIndex(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((v) => !v);
                  }
                }}
              >
                {isPlaying && sourceKind === "replay" ? "Pause" : "Play loop"}
              </button>

              <button
                type="button"
                className="gameplay-toggle gameplay-toggle-secondary"
                style={{
                  minHeight: "40px",
                  padding: "0.25rem 0.65rem",
                  fontSize: "0.74rem",
                  borderColor: slowMo ? "var(--volt)" : undefined,
                  color: slowMo ? "var(--volt)" : undefined,
                }}
                aria-pressed={slowMo}
                onClick={() => setSlowMo((v) => !v)}
              >
                0.25× Slow-mo
              </button>

              <div className="flex min-w-[160px] flex-1 items-center gap-2">
                <label htmlFor={scrubberId} className="sr-only">
                  Replay frame scrubber
                </label>
                <input
                  id={scrubberId}
                  aria-label="Replay frame scrubber"
                  aria-valuetext={`Frame ${clampedFrameIndex + 1} of ${replayTimeline.length}, ${Math.round(currentStep?.tMs ?? 0)} milliseconds`}
                  type="range"
                  min={0}
                  max={Math.max(0, replayTimeline.length - 1)}
                  step={1}
                  value={clampedFrameIndex}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setSourceKind("replay");
                    setFrameIndex(Number(e.target.value));
                  }}
                  className="w-full cursor-pointer accent-[#c8f06a]"
                />
                <span className="shrink-0 font-mono text-[0.72rem] tabular-nums text-[#d8e7de]">
                  {sourceKind === "live"
                    ? "LIVE"
                    : `${((currentStep?.tMs ?? 0) / 1000).toFixed(2)}s`}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[0.7rem] text-[#c7d7cd]">
              <span>
                {sourceKind === "live"
                  ? "Live pointer = true hand (tap Play loop for replay)"
                  : "Drag inside frame anytime to test live"}
              </span>
              <span className="flex flex-wrap items-center gap-3">
                <span>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full border border-white/80" />
                  True hand
                </span>
                <span>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#e36d58]" />
                  Raw camera
                </span>
                {showEma && (
                  <span>
                    <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#d4a348]" />
                    Fixed EMA
                  </span>
                )}
                <span>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#c8f06a]" />
                  1-Euro
                </span>
              </span>
            </div>
          </div>

          {/* 3-Tracker Consequence Strip */}
          <div
            className="grid gap-2.5 sm:grid-cols-3"
            aria-label="Side-by-side tracker consequences"
          >
            <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-3">
              <p className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[#9c3121]">
                Raw camera stream
              </p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[var(--ink)]">
                ±{wobbleDisplay} px wobble
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                {activePhantoms > 0
                  ? `${activePhantoms} phantom guard trigger${activePhantoms === 1 ? "" : "s"}`
                  : "Unfiltered joint jitter passes straight through"}
              </p>
            </div>

            <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-3">
              <p className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[#8a5d08]">
                Fixed-alpha EMA
              </p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[var(--ink)]">
                {emaLagMsDisplay} ms behind ({emaLagPxDisplay} px)
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                {emaLagMsDisplay > 35
                  ? "Rubber-band lag arrives late to fast punches"
                  : "Steady in guard, waits too long to open up"}
              </p>
            </div>

            <div className="rounded-[var(--radius-bezel)] border border-[var(--forest)]/45 bg-[var(--forest-tint)] p-3">
              <p className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[var(--forest)]">
                1-Euro (adaptive)
              </p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-[var(--forest)]">
                ±{smoothWobbleDisplay} px · {smoothLagMsDisplay} ms lag
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)] tabular-nums">
                {mode === "gate"
                  ? `${activeHits} scored · ${activeRejects} slow rejected`
                  : mode === "recovery"
                    ? `${watchdogPhase} · 0 phantom hits`
                    : `${sampleFps} fps dt-aware adaptive cutoff`}
              </p>
            </div>
          </div>
        </div>

        {/* Right column: Plain-English Narrator + Bandwidth Meter + Presets + Controls */}
        <div className="flex min-w-0 flex-col justify-between gap-3 border-t border-[var(--rule)] pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="space-y-3">
            {/* Plain-English Live Narrator */}
            <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper)] p-3">
              <p className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[var(--forest)]">
                What the filter is doing right now
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink)]" role="status" aria-live="polite">
                {narratorText}
              </p>

              {/* Visual Bandwidth Gauge */}
              <div className="mt-2.5 border-t border-[var(--rule)] pt-2">
                <div className="flex items-center justify-between font-mono text-[0.68rem] text-[var(--ink-subtle)]">
                  <span>Calm (filters wobble)</span>
                  <span className="font-bold tabular-nums text-[var(--ink)]">
                    {cutoffHz.toFixed(1)} Hz
                  </span>
                  <span>Snappy (0-lag punch)</span>
                </div>
                <div
                  className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[var(--paper-recessed)]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-[var(--forest)] transition-[width] duration-150 ease-out"
                    style={{ width: `${bandwidthPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* "Break It" Failure Mode Presets */}
            <div>
              <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
                Try breaking it (presets)
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {TUNING_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.detail}
                    className={activePreset === preset.id ? "btn-primary" : "btn-secondary"}
                    style={{
                      minHeight: "40px",
                      padding: "0.25rem 0.5rem",
                      fontSize: "0.73rem",
                      justifyContent: "flex-start",
                    }}
                    aria-pressed={activePreset === preset.id}
                    onClick={() => applyTuningPreset(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Sliders */}
            <div className="space-y-2 border-t border-[var(--rule)] pt-2.5">
              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                  <label htmlFor={minCutoffId}>Guard steadiness (min cutoff)</label>
                  <span className="font-bold tabular-nums text-[var(--ink)]">
                    {minCutoff.toFixed(1)} Hz
                  </span>
                </div>
                <input
                  id={minCutoffId}
                  aria-label="Guard steadiness minimum cutoff in Hertz"
                  aria-valuetext={`${minCutoff.toFixed(1)} Hertz — ${minCutoff <= 1.2 ? "steady guard" : "more responsive"}`}
                  type="range"
                  min={0.4}
                  max={4.0}
                  step={0.2}
                  value={minCutoff}
                  onChange={(e) => {
                    setMinCutoff(Number(e.target.value));
                    setActivePreset("custom");
                  }}
                  className="mt-1 w-full cursor-pointer accent-[var(--forest)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                  <label htmlFor={betaId}>Punch snap (speed slope β)</label>
                  <span className="font-bold tabular-nums text-[var(--ink)]">
                    {beta.toFixed(3)}
                  </span>
                </div>
                <input
                  id={betaId}
                  aria-label="Punch snap speed slope beta"
                  aria-valuetext={`${beta.toFixed(3)} — ${beta === 0 ? "fixed smoothing, higher lag" : "opens quickly on fast swings"}`}
                  type="range"
                  min={0}
                  max={0.05}
                  step={0.005}
                  value={beta}
                  onChange={(e) => {
                    setBeta(Number(e.target.value));
                    setActivePreset("custom");
                  }}
                  className="mt-1 w-full cursor-pointer accent-[var(--forest)]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                <div className="flex flex-1 gap-1" role="group" aria-label="Camera jitter level">
                  {(["low", "normal", "high"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className={noiseLevel === lvl ? "btn-primary" : "btn-secondary"}
                      style={{ minHeight: "40px", padding: "0.25rem 0.45rem", fontSize: "0.73rem", flex: 1 }}
                      aria-pressed={noiseLevel === lvl}
                      onClick={() => setNoiseLevel(lvl)}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={showEma ? "btn-primary" : "btn-secondary"}
                  style={{ minHeight: "40px", padding: "0.25rem 0.6rem", fontSize: "0.73rem" }}
                  aria-pressed={showEma}
                  onClick={() => setShowEma((v) => !v)}
                >
                  Fixed EMA
                </button>
              </div>
            </div>

            {/* Mode-specific controls */}
            {mode === "gate" && (
              <div className="space-y-2.5 border-t border-[var(--rule)] pt-2.5">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                    <label htmlFor={thresholdId}>Strike speed gate</label>
                    <span className="font-bold tabular-nums text-[var(--ink)]">
                      {velocityThreshold} px/s
                    </span>
                  </div>
                  <input
                    id={thresholdId}
                    aria-label="Strike speed threshold in pixels per second"
                    aria-valuetext={`${velocityThreshold} pixels per second`}
                    type="range"
                    min={220}
                    max={640}
                    step={20}
                    value={velocityThreshold}
                    onChange={(e) => setVelocityThreshold(Number(e.target.value))}
                    className="mt-1 w-full cursor-pointer accent-[var(--forest)]"
                  />
                </div>

                <div className="rounded-[var(--radius-bezel)] border border-[var(--rule)] bg-[var(--paper-recessed)] p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[0.68rem] font-bold uppercase tracking-wider text-[var(--ink)]">
                      Beat-the-window drill
                    </p>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ minHeight: "36px", padding: "0.25rem 0.65rem", fontSize: "0.73rem" }}
                      onClick={startTimingDrill}
                    >
                      {drillPhase === "hold" || drillPhase === "window" ? "Restart drill" : "Start drill"}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]" role="status" aria-live="polite">
                    {drillPhase === "idle" ? consequences.lastGateNote : drillStatus}
                  </p>
                  {drillVerdict && (
                    <ul className="mt-2 space-y-1 border-t border-[var(--rule)] pt-2 text-[0.72rem]">
                      <li className={drillVerdict.rawOk ? "text-[var(--forest)]" : "text-[var(--terracotta)]"}>
                        <strong>Raw:</strong> {drillVerdict.rawText}
                      </li>
                      <li className={drillVerdict.emaOk ? "text-[var(--forest)]" : "text-[#8a5d08]"}>
                        <strong>EMA:</strong> {drillVerdict.emaText}
                      </li>
                      <li className={drillVerdict.smoothOk ? "text-[var(--forest)]" : "text-[var(--terracotta)]"}>
                        <strong>1-Euro:</strong> {drillVerdict.smoothText}
                      </li>
                    </ul>
                  )}
                </div>
              </div>
            )}

            {mode === "recovery" && (
              <div className="space-y-2 border-t border-[var(--rule)] pt-2.5">
                <dl className="grid grid-cols-3 divide-x divide-[var(--rule)] border-y border-[var(--rule)] py-2 tabular-nums">
                  <div className="pr-2">
                    <dt className="font-mono text-[0.68rem] text-[var(--ink-subtle)]">Confidence</dt>
                    <dd
                      className={`font-mono text-sm font-bold ${
                        confDisplay < 0.45 ? "text-[var(--terracotta)]" : "text-[var(--forest)]"
                      }`}
                    >
                      {confDisplay.toFixed(2)}
                    </dd>
                  </div>
                  <div className="px-2">
                    <dt className="font-mono text-[0.68rem] text-[var(--ink-subtle)]">Grace dwell</dt>
                    <dd className="font-mono text-sm font-bold text-[var(--ink)]">
                      {dwellDisplay} ms
                    </dd>
                  </div>
                  <div className="pl-2">
                    <dt className="font-mono text-[0.68rem] text-[var(--ink-subtle)]">Phantom hits</dt>
                    <dd className="font-mono text-sm font-bold text-[var(--forest)]">0</dd>
                  </div>
                </dl>

                <button
                  type="button"
                  className={occlusionForced ? "btn-primary w-full" : "btn-secondary w-full"}
                  style={{ minHeight: "40px", fontSize: "0.75rem" }}
                  aria-pressed={occlusionForced}
                  onClick={() => setOcclusionForced((v) => !v)}
                >
                  {occlusionForced ? "Restore camera landmarks" : "Force camera occlusion"}
                </button>
              </div>
            )}
          </div>

          {/* Replay Gestures Footer */}
          <div className="border-t border-[var(--rule)] pt-2.5">
            <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-[var(--ink-subtle)]">
              Looping motion replays
            </p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "combo", label: "Jab-cross" },
                  { id: "guard", label: "Guard jitter" },
                  { id: "baseball", label: "Baseball swing" },
                  { id: "occlusion", label: "Occlusion" },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={
                    sourceKind === "replay" && activeGesture === g.id
                      ? "btn-primary"
                      : "btn-secondary"
                  }
                  style={{ minHeight: "40px", padding: "0.25rem 0.5rem", fontSize: "0.73rem" }}
                  aria-pressed={sourceKind === "replay" && activeGesture === g.id}
                  onClick={() => {
                    if (g.id === "occlusion") setMode("recovery");
                    selectReplayGesture(g.id);
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
