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
      value: "468",
      label: "boxing & tracking tests",
      detail: "468 automated tests across 15, 30, and 60 FPS plus 23 standalone service tests pass.",
      measuredAt: "2026-12-06",
      method: "Automated node --test suite and production verification",
    },
    bundle: {
      value: "40 MB",
      label: "standalone bundle",
      detail: "Standalone boxing build shrank from 235 MB to 40 MB by dropping 143 MB of speech models, duplicate MediaPipe assets, and Fitness audio.",
      measuredAt: "2026-12-05",
      method: "Production bundle size measurement after tree-shaking",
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
      detail: "Fixed-timestep loop with zero per-frame allocations and dynamic segmentation freshness scaled to pose cadence.",
      measuredAt: "2026-11-23",
      method: "On-device iPhone frame-time telemetry",
    },
    tests: {
      value: "169/169",
      label: "automated tests",
      detail: "27 test files verify Magnus spin physics, portrait framing, Clay/Grass/Hard surfaces, signed down-the-line aim, and adaptive Boss Matt AI.",
      measuredAt: "2026-12-06",
      method: "Automated Vitest suite, ESLint, TypeScript check, and production build",
    },
  },
  arBaseball: {
    simulations: {
      value: "250k",
      label: "seeded simulations",
      detail: "Deterministic gameplay runs verifying 0% stationary false-positive hits and the Rookie through Boss difficulty curve.",
      measuredAt: "2026-12-05",
      method: "Seeded simulation harness with bounded game completion",
    },
    innings: {
      value: "3",
      label: "complete innings",
      detail: "Every at-bat feeds fielding, baserunners, rival scoring, and a full three-inning finish.",
      measuredAt: "2026-09-29",
      method: "Deterministic full-game state traversal",
    },
    tests: {
      value: "36/36",
      label: "source tests",
      detail: "Recentered bat sweet spot, swept barrel arc, 16-slot 120Hz timing buffer, Timing Arc Meter, and scaled Rookie–Boss thresholds pass the source suite.",
      measuredAt: "2026-12-06",
      method: "Source test suite, 250k simulation, TypeScript check, and Next.js build",
    },
  },
  baselineOs: {
    tests: {
      value: "77",
      label: "automated tests",
      detail: "The analytics project passes its current test suite, lint, and production build.",
      measuredAt: "2026-09-26",
      method: "Automated analytics test suite, lint, and production build",
    },
    timelineFrames: {
      value: "30k+",
      label: "timeline frames",
      detail: "Designed to keep long match telemetry sequences responsive during scrubbing and comparison.",
      measuredAt: "2026-09-26",
      method: "Implementation capacity target",
    },
    sharedTimeline: {
      value: "1",
      label: "shared timeline",
      detail: "Video, court coordinates, metrics, 3D replay, and evidence references stay aligned to the same frame.",
      measuredAt: "2026-09-26",
      method: "Implementation review of synchronized analysis surfaces",
    },
  },
  catalogCounts: {
    tennisTests: "169/169 automated tests",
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
    boxingProof: "468 automated tests · standalone bundle cut from 235 MB to 40 MB",
    tennisProof: "60/60 FPS · 17.0ms p95 · 0 hitches on iPhone; 169/169 automated tests",
    baseballProof: "250,000 seeded outcomes; 36/36 source tests; recentered sweet spot",
    baselineOsProof: "77 automated tests; source-linked golden rally queued next",
    snapshotStats: [
      ["250k", "baseball simulations"],
      ["60/60", "iPhone Tennis FPS"],
      ["468", "boxing & tracking tests"],
    ] as const,
  },
} as const;
