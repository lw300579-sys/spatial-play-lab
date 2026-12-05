export type SimMode = "filter" | "gate" | "recovery";
export type SportSkin = "boxing" | "baseball";
export type NoiseLevel = "low" | "normal" | "high";
export type SampleRateHz = 60 | 15;
export type PresetGesture = "combo" | "guard" | "baseball" | "occlusion";
export type WatchdogPhase = "LOCKED" | "DEGRADED · HOLD" | "PAUSED · WATCHDOG" | "RE-LOCKED";

export interface Vec2 {
  x: number;
  y: number;
}

export interface TrackerStepResult {
  tMs: number;
  truePt: Vec2;
  rawPt: Vec2;
  smoothPt: Vec2;
  emaPt: Vec2;
  speedPx: number;
  cutoffHz: number;
  rawWobblePx: number;
  smoothWobblePx: number;
  emaLagPx: number;
  emaLagMs: number;
  smoothLagPx: number;
  smoothLagMs: number;
  confidence: number;
  dwellMs: number;
  watchdogPhase: WatchdogPhase;
  rawCrossed: boolean;
  emaCrossed: boolean;
  smoothCrossed: boolean;
  smoothScored: boolean;
  smoothRejected: boolean;
  rawPhantomInGuard: boolean;
}

export interface SimulationConfig {
  mode: SimMode;
  minCutoff: number;
  beta: number;
  noiseAmplitude: number;
  velocityThreshold: number;
  occlusionForced: boolean;
}

export interface FilterRuntimeState {
  seed: number;
  prevRaw: (Vec2 & { t: number }) | null;
  prevSmooth: (Vec2 & { t: number }) | null;
  prevEma: (Vec2 & { t: number }) | null;
  prevTrue: (Vec2 & { t: number }) | null;
  prevDx: number;
  prevDy: number;
  lastCrossSmoothX: number | null;
  lastCrossRawX: number | null;
  lastCrossEmaX: number | null;
  confidence: number;
  degradedSinceMs: number | null;
  wasDegraded: boolean;
}

export const LOGICAL_W = 560;
export const LOGICAL_H = 268;
export const TRACK_H = 206;
export const CONTACT_PLANE_X = LOGICAL_W * 0.66;
export const OCCLUSION_RECT = {
  x: LOGICAL_W * 0.56,
  y: 34,
  w: LOGICAL_W * 0.32,
  h: TRACK_H - 68,
} as const;

export const TUNING_PRESETS = [
  {
    id: "tuned",
    label: "Tuned (Jiku r23)",
    detail: "Calm guard (1.2 Hz) + instant punch snap (β 0.015)",
    minCutoff: 1.2,
    beta: 0.015,
    fps: 60 as SampleRateHz,
  },
  {
    id: "sluggish",
    label: "Too sluggish",
    detail: "Low cutoff, zero slope -> heavy lag misses fast strikes",
    minCutoff: 0.4,
    beta: 0,
    fps: 60 as SampleRateHz,
  },
  {
    id: "twitchy",
    label: "Too twitchy",
    detail: "High cutoff (4.0 Hz) -> shaky guard & phantom hits",
    minCutoff: 4.0,
    beta: 0.05,
    fps: 60 as SampleRateHz,
  },
  {
    id: "throttled",
    label: "15 fps phone lag",
    detail: "Simulates thermal drop (67 ms steps) with dt-aware filter",
    minCutoff: 1.2,
    beta: 0.015,
    fps: 15 as SampleRateHz,
  },
] as const;

export type TuningPresetId = (typeof TUNING_PRESETS)[number]["id"];

export function createInitialRuntimeState(seed = 1337): FilterRuntimeState {
  return {
    seed,
    prevRaw: null,
    prevSmooth: null,
    prevEma: null,
    prevTrue: null,
    prevDx: 0,
    prevDy: 0,
    lastCrossSmoothX: null,
    lastCrossRawX: null,
    lastCrossEmaX: null,
    confidence: 0.94,
    degradedSinceMs: null,
    wasDegraded: false,
  };
}

export function alphaForCutoff(cutoff: number, dt: number): number {
  const tau = 1 / (2 * Math.PI * Math.max(cutoff, 0.05));
  return 1 / (1 + tau / Math.max(dt, 1e-4));
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function nextNoise(state: FilterRuntimeState, amplitude: number): Vec2 {
  state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
  const u1 = ((state.seed & 0xffff) / 0xffff) * 2 - 1;
  state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
  const u2 = ((state.seed & 0xffff) / 0xffff) * 2 - 1;
  return { x: u1 * amplitude, y: u2 * amplitude };
}

/**
 * Advances one sample through Raw, Fixed-alpha EMA, and 1-Euro filters simultaneously
 * against the same ground-truth wrist coordinate.
 */
export function stepTracker(
  state: FilterRuntimeState,
  trueIn: Vec2,
  timestampMs: number,
  config: SimulationConfig,
): TrackerStepResult {
  const truePt: Vec2 = {
    x: clamp(trueIn.x, 14, LOGICAL_W - 14),
    y: clamp(trueIn.y, 14, TRACK_H - 14),
  };

  const inOcclusionZone =
    config.mode === "recovery" &&
    (config.occlusionForced ||
      (truePt.x >= OCCLUSION_RECT.x &&
        truePt.x <= OCCLUSION_RECT.x + OCCLUSION_RECT.w &&
        truePt.y >= OCCLUSION_RECT.y &&
        truePt.y <= OCCLUSION_RECT.y + OCCLUSION_RECT.h));

  const targetConf = inOcclusionZone ? 0.18 : 0.94;
  state.confidence = state.confidence * 0.55 + targetConf * 0.45;
  const conf = state.confidence;

  const noise = nextNoise(state, config.noiseAmplitude * (inOcclusionZone ? 1.85 : 1));
  const rawPt: Vec2 = {
    x: clamp(truePt.x + noise.x, 8, LOGICAL_W - 8),
    y: clamp(truePt.y + noise.y, 8, TRACK_H - 8),
  };

  let smoothPt: Vec2;
  let emaPt: Vec2;
  let cutoffHz = config.minCutoff;
  let speedPx = 0;
  let dt = 1 / 60;

  if (!state.prevRaw || !state.prevSmooth || !state.prevEma) {
    smoothPt = { ...rawPt };
    emaPt = { ...rawPt };
  } else {
    dt = Math.max((timestampMs - state.prevRaw.t) / 1000, 1 / 120);
    const dx = (rawPt.x - state.prevRaw.x) / dt;
    const dy = (rawPt.y - state.prevRaw.y) / dt;
    const alphaD = alphaForCutoff(1.0, dt);
    const edx = alphaD * dx + (1 - alphaD) * state.prevDx;
    const edy = alphaD * dy + (1 - alphaD) * state.prevDy;
    state.prevDx = edx;
    state.prevDy = edy;

    speedPx = Math.hypot(edx, edy);
    cutoffHz = config.minCutoff + config.beta * speedPx;
    const alpha = alphaForCutoff(cutoffHz, dt);

    if (config.mode === "recovery" && conf < 0.45) {
      smoothPt = { x: state.prevSmooth.x, y: state.prevSmooth.y };
    } else {
      smoothPt = {
        x: alpha * rawPt.x + (1 - alpha) * state.prevSmooth.x,
        y: alpha * rawPt.y + (1 - alpha) * state.prevSmooth.y,
      };
    }

    // Fixed low-alpha EMA (tau ~ 110ms) adjusted by dt so comparison stays fair at 15 vs 60 fps
    const fixedAlpha = alphaForCutoff(1.4, dt) * 0.65;
    emaPt = {
      x: fixedAlpha * rawPt.x + (1 - fixedAlpha) * state.prevEma.x,
      y: fixedAlpha * rawPt.y + (1 - fixedAlpha) * state.prevEma.y,
    };
  }

  // Error against true hand position
  const rawWobblePx = Math.hypot(rawPt.x - truePt.x, rawPt.y - truePt.y);
  const smoothWobblePx = Math.hypot(smoothPt.x - truePt.x, smoothPt.y - truePt.y);
  const emaLagPx = Math.hypot(truePt.x - emaPt.x, truePt.y - emaPt.y);
  const smoothLagPx = Math.hypot(truePt.x - smoothPt.x, truePt.y - smoothPt.y);

  const trueSpeed = state.prevTrue
    ? Math.hypot(truePt.x - state.prevTrue.x, truePt.y - state.prevTrue.y) / Math.max(dt, 1 / 120)
    : 0;
  const effectiveSpeed = Math.max(trueSpeed, 90);
  const emaLagMs = Math.round((emaLagPx / effectiveSpeed) * 1000);
  const smoothLagMs = Math.round((smoothLagPx / effectiveSpeed) * 1000);

  // Crossing detection for all three pipelines
  const prevSmoothX = state.lastCrossSmoothX ?? smoothPt.x;
  const prevRawX = state.lastCrossRawX ?? rawPt.x;
  const prevEmaX = state.lastCrossEmaX ?? emaPt.x;
  state.lastCrossSmoothX = smoothPt.x;
  state.lastCrossRawX = rawPt.x;
  state.lastCrossEmaX = emaPt.x;

  const smoothCrossed = prevSmoothX < CONTACT_PLANE_X && smoothPt.x >= CONTACT_PLANE_X;
  const rawCrossed = prevRawX < CONTACT_PLANE_X && rawPt.x >= CONTACT_PLANE_X;
  const emaCrossed = prevEmaX < CONTACT_PLANE_X && emaPt.x >= CONTACT_PLANE_X;

  const smoothScored = smoothCrossed && speedPx >= config.velocityThreshold;
  const smoothRejected = smoothCrossed && speedPx < config.velocityThreshold;

  const rawStepSpeed = state.prevRaw
    ? Math.hypot(rawPt.x - state.prevRaw.x, rawPt.y - state.prevRaw.y) / Math.max(dt, 1 / 120)
    : 0;
  const rawPhantomInGuard =
    truePt.x < CONTACT_PLANE_X - 6 &&
    (rawCrossed || (rawWobblePx > 10 && rawStepSpeed >= config.velocityThreshold && trueSpeed < 120));

  // Watchdog recovery state
  let dwellMs = 0;
  let watchdogPhase: WatchdogPhase = "LOCKED";
  if (config.mode === "recovery") {
    if (conf < 0.45) {
      if (state.degradedSinceMs === null) state.degradedSinceMs = timestampMs;
      dwellMs = Math.round(timestampMs - state.degradedSinceMs);
      state.wasDegraded = true;
      watchdogPhase = dwellMs >= 280 ? "PAUSED · WATCHDOG" : "DEGRADED · HOLD";
    } else {
      state.degradedSinceMs = null;
      if (state.wasDegraded && conf >= 0.65) {
        state.wasDegraded = false;
        watchdogPhase = "RE-LOCKED";
      } else {
        watchdogPhase = "LOCKED";
      }
    }
  }

  state.prevRaw = { ...rawPt, t: timestampMs };
  state.prevSmooth = { ...smoothPt, t: timestampMs };
  state.prevEma = { ...emaPt, t: timestampMs };
  state.prevTrue = { ...truePt, t: timestampMs };

  return {
    tMs: timestampMs,
    truePt,
    rawPt,
    smoothPt,
    emaPt,
    speedPx,
    cutoffHz,
    rawWobblePx,
    smoothWobblePx,
    emaLagPx,
    emaLagMs: clamp(emaLagMs, 0, 240),
    smoothLagPx,
    smoothLagMs: clamp(smoothLagMs, 0, 240),
    confidence: conf,
    dwellMs,
    watchdogPhase,
    rawCrossed,
    emaCrossed,
    smoothCrossed,
    smoothScored,
    smoothRejected,
    rawPhantomInGuard,
  };
}

/**
 * Samples a named sport gesture at normalized progress p in [0, 1] (~1.4s duration).
 */
export function sampleGestureAt(kind: PresetGesture, p: number): Vec2 {
  if (kind === "combo") {
    // Calm guard hold (0..0.28) -> explosive jab (0.28..0.52) -> pull to guard (0.52..0.72) -> sharp cross (0.72..1)
    if (p < 0.28) {
      return { x: 112 + Math.sin(p * Math.PI * 4) * 3, y: 116 + Math.cos(p * Math.PI * 4) * 2 };
    }
    if (p < 0.52) {
      const q = (p - 0.28) / 0.24;
      const ease = 1 - Math.pow(1 - q, 2.2);
      return { x: 112 + ease * 342, y: 116 - Math.sin(q * Math.PI) * 24 };
    }
    if (p < 0.72) {
      const q = (p - 0.52) / 0.2;
      return { x: 454 - q * 248, y: 116 + q * 18 };
    }
    const q = (p - 0.72) / 0.28;
    const ease = 1 - Math.pow(1 - q, 2.1);
    return { x: 206 + ease * 276, y: 134 - Math.sin(q * Math.PI) * 38 };
  }

  if (kind === "baseball") {
    // Ready load (0..0.32) -> fast bat whip across strike zone (0.32..0.72) -> follow-through
    if (p < 0.32) {
      const q = p / 0.32;
      return { x: 96 - q * 22, y: 128 + q * 12 };
    }
    if (p < 0.75) {
      const q = (p - 0.32) / 0.43;
      const whip = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      return { x: 74 + whip * 412, y: 140 - Math.sin(q * Math.PI) * 66 };
    }
    const q = (p - 0.75) / 0.25;
    return { x: 486 - q * 30, y: 140 - q * 26 };
  }

  if (kind === "occlusion") {
    // Guard -> punch into occlusion zone -> hold obscured -> clean exit back to guard
    if (p < 0.26) {
      const q = p / 0.26;
      return { x: 76 + q * 268, y: 108 };
    }
    if (p < 0.72) {
      const q = (p - 0.26) / 0.46;
      return { x: 344 + q * 92, y: 108 + Math.sin(q * Math.PI * 2) * 14 };
    }
    const q = (p - 0.72) / 0.28;
    return { x: 436 - q * 310, y: 108 };
  }

  // Guard micro-tremor near contact edge
  return {
    x: 152 + Math.sin(p * Math.PI * 4) * 9,
    y: 112 + Math.cos(p * Math.PI * 3) * 8,
  };
}

export function buildReplayTimeline(
  kind: PresetGesture,
  fps: SampleRateHz,
  config: SimulationConfig,
): TrackerStepResult[] {
  const durationMs = kind === "occlusion" ? 1680 : 1400;
  const frameStepMs = Math.round(1000 / fps);
  const totalFrames = Math.max(12, Math.round(durationMs / frameStepMs));
  const state = createInitialRuntimeState(42);
  const results: TrackerStepResult[] = [];

  for (let i = 0; i <= totalFrames; i += 1) {
    const p = i / totalFrames;
    const pt = sampleGestureAt(kind, p);
    results.push(stepTracker(state, pt, i * frameStepMs, config));
  }
  return results;
}

export function describeFilterDecision(
  step: Pick<TrackerStepResult, "speedPx" | "cutoffHz" | "watchdogPhase" | "smoothWobblePx" | "rawWobblePx" | "emaLagMs">,
  mode: SimMode,
  fps: SampleRateHz,
): string {
  if (mode === "recovery") {
    if (step.watchdogPhase === "PAUSED · WATCHDOG") {
      return "Confidence stayed below 0.45 past 280 ms → arena paused cleanly with zero phantom hits.";
    }
    if (step.watchdogPhase === "DEGRADED · HOLD") {
      return "Landmark lost inside occlusion → holding last safe glove pose inside the 280 ms grace window.";
    }
    if (step.watchdogPhase === "RE-LOCKED") {
      return "Confidence climbed back above 0.65 → tracking re-locked smoothly without a sudden jump.";
    }
  }

  if (fps === 15 && step.speedPx > 260) {
    return `Throttled to 15 fps (67 ms step) at ${Math.round(step.speedPx)} px/s → time-aware dt keeps cutoff open at ${step.cutoffHz.toFixed(1)} Hz.`;
  }

  if (step.speedPx >= 340) {
    return `Fast snap (${Math.round(step.speedPx)} px/s) → cutoff opened to ${step.cutoffHz.toFixed(1)} Hz so 1-Euro catches up while fixed EMA lags ~${step.emaLagMs} ms behind.`;
  }

  if (step.speedPx >= 140) {
    return `Transitioning (${Math.round(step.speedPx)} px/s) → cutoff ramping to ${step.cutoffHz.toFixed(1)} Hz to balance smoothness and responsiveness.`;
  }

  const cutPct =
    step.rawWobblePx > 0.5
      ? Math.max(0, Math.round((1 - step.smoothWobblePx / step.rawWobblePx) * 100))
      : 0;
  return `Hand is calm → smoothing locked tight at ${step.cutoffHz.toFixed(1)} Hz${cutPct > 0 ? `, filtering ${cutPct}% of camera wobble` : ""} so guard stays steady.`;
}
