export interface ProofMetric {
  value: string;
  label: string;
  detail: string;
  measuredAt: string;
  method: string;
}

export const METRICS = {
  jikuBoxing: {
    coldStartup: {
      value: "14.2s",
      label: "cold tracking startup",
      detail: "The worker-enabled production candidate reached usable tracking in 14.2 seconds with an empty cache.",
      measuredAt: "2026-11-30",
      method: "Controlled browser replay · 4.16 Mbps · cold cache",
    },
    cachedStartup: {
      value: "0.58s",
      label: "cached tracking startup",
      detail: "Median time to usable tracking over five returns with assets already cached.",
      measuredAt: "2026-11-30",
      method: "Controlled browser replay · median of five cached runs",
    },
    occupancy: {
      value: "84%",
      label: "target occupancy",
      detail: "Observed across 347 samples from a 45-second recorded boxing replay.",
      measuredAt: "2026-09-26",
      method: "Recorded 45-second camera replay · 347 samples",
    },
    longestEmpty: {
      value: "0.88s",
      label: "longest empty interval",
      detail: "The liveness watchdog repaired six potential phrase-queue stalls in the same replay.",
      measuredAt: "2026-09-26",
      method: "Recorded replay with watchdog instrumentation",
    },
    tests: {
      value: "464",
      label: "boxing & tracking tests",
      detail: "464/464 automated tests across [15, 30, 60] FPS plus 23/23 standalone service tests pass (3 monorepo-only coach tests skipped).",
      measuredAt: "2026-12-05",
      method: "Automated node --test suite and production verification",
    },
    bundle: {
      value: "40 MB",
      label: "standalone bundle",
      detail: "Standalone VITE_APP_MODE=boxing dist/ shrank from 235 MB to 40 MB (41,324 KB) by dropping unused 143 MB speech models, 34 MB duplicate MediaPipe assets, and Fitness MP3s.",
      measuredAt: "2026-12-05",
      method: "Production dist/ byte-size measurement after tree-shaking",
    },
  },
  jikuTennis: {
    fps: {
      value: "60/60",
      label: "locked phone FPS",
      detail: "Measured 60/60 FPS with 0 hitches on physical iPhone hardware during live rally testing.",
      measuredAt: "2026-11-23",
      method: "On-device iPhone telemetry capture",
    },
    p95: {
      value: "17.0ms",
      label: "p95 frame time",
      detail: "Zero-GC fixed-timestep loop with dynamic segmentation freshness scaled by 8x pose frame interval (min 350ms).",
      measuredAt: "2026-11-23",
      method: "On-device iPhone frame-time telemetry",
    },
    tests: {
      value: "166/166",
      label: "automated tests",
      detail: "27/27 Vitest files pass, verifying unclamped Magnus spin, portrait clamping, Clay/Grass/Hard surfaces, signed down-the-line aim, and adaptive Boss Matt AI.",
      measuredAt: "2026-12-05",
      method: "Automated Vitest suite, ESLint, tsc -b, and Vite build",
    },
  },
  arBaseball: {
    simulations: {
      value: "250k",
      label: "seeded simulations",
      detail: "Deterministic gameplay runs verifying 0% stationary false-positive hits and the Rookie through Boss difficulty skill curve.",
      measuredAt: "2026-12-05",
      method: "Seeded simulation harness with bounded game completion",
    },
    innings: {
      value: "3",
      label: "complete innings",
      detail: "At-bats feed visible fielding, runners, rival scoring, and an ending—not an isolated batting toy.",
      measuredAt: "2026-09-29",
      method: "Deterministic full-game state traversal",
    },
    tests: {
      value: "34/34",
      label: "source tests",
      detail: "Centered X = 0.00m sweet spot, 3-station swept barrel arc, 16-slot latency-compensated coyote buffer, and scaled Rookie–Boss thresholds pass the source suite; post-overhaul physical iPhone check queued.",
      measuredAt: "2026-12-05",
      method: "Current source test suite, 250k simulation, tsc, and next build",
    },
  },
  baselineOs: {
    tests: {
      value: "77",
      label: "automated tests",
      detail: "The underlying analytics project passes its current test suite, lint, and production build.",
      measuredAt: "2026-09-26",
      method: "Automated analytics test suite, lint, and production build",
    },
    timelineFrames: {
      value: "30k+",
      label: "timeline frames",
      detail: "The workspace is designed to keep long telemetry sequences responsive for scrubbing and comparison.",
      measuredAt: "2026-09-26",
      method: "Implementation capacity target; not a human-outcome metric",
    },
    sharedTimeline: {
      value: "1",
      label: "shared timeline",
      detail: "Video, court coordinates, metrics, 3D replay, and evidence references stay aligned around the same moment.",
      measuredAt: "2026-09-26",
      method: "Implementation review of synchronized analysis surfaces",
    },
  },
  catalogCounts: {
    tennisTests: "166/166 automated tests",
    fitnessQuickScan: "18 Quick Scan tests",
    formTests: "699 tests passed",
    formE2E: "5 browser E2E scenarios",
    slicerTests: "9 recovery & slice tests",
    aslGestures: "205 gesture cases",
    aslReplays: "64 landmark replays",
    orbitapSeeds: "10k seeded courses",
    orbitapRng: "640k RNG values",
  },
  resumeHighlights: {
    boxingProof: "464/464 automated tests · standalone dist cut 235 MB → 40 MB; r23 feel preserved",
    tennisProof: "60/60 FPS · 17.0ms p95 · 0 hitches on iPhone; 166/166 Vitest suite",
    baseballProof: "250,000 seeded outcomes; 34/34 source tests; X = 0.00m sweet spot",
    baselineOsProof: "77 automated tests; source-linked golden rally remains the next acceptance artifact",
    snapshotStats: [
      ["250k", "baseball simulations"],
      ["60/60", "iPhone Tennis FPS"],
      ["464", "boxing & tracking tests"],
    ] as const,
  },
} as const;
