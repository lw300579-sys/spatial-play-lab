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
      value: "20/20",
      label: "boxing engine tests",
      detail: "Deterministic engine coverage including spawn recovery, round transitions, and the 100,000-beat scheduler trace.",
      measuredAt: "2026-09-30",
      method: "Automated deterministic test suite",
    },
  },
  arBaseball: {
    simulations: {
      value: "250k",
      label: "seeded simulations",
      detail: "Deterministic gameplay runs used to test outcome distribution and game-state completion.",
      measuredAt: "2026-09-29",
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
      value: "21/21",
      label: "source tests",
      detail: "Calibration, tracking recovery, sport-language regressions, game rules, and restart behavior pass the source suite; physical camera response remains unaccepted.",
      measuredAt: "2026-09-30",
      method: "Current source test suite plus production build; not a physical-device camera test",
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
    tennisTests: "40 gameplay tests",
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
    boxingProof: "20/20 deterministic engine tests; current-build physical acceptance pending",
    baseballProof: "250,000 seeded outcomes; 21/21 current source tests; physical acceptance pending",
    baselineOsProof: "77 automated tests; source-linked golden rally remains the next acceptance artifact",
    snapshotStats: [
      ["250k", "baseball simulations"],
      ["699", "coach tests"],
      ["5", "camera products"],
    ] as const,
  },
} as const;
