import { flagshipCaseStudies } from "./case-studies";

export const evidenceUpdatedAt = "2026-12-19";

export const retentionProtocolMetrics = [
  {
    metric: "Activation (First Meaningful Win)",
    definition: "Percentage of new cohort visitors completing one valid core action (punch, rally, hit, rep, sign, or sprint) on Day 0.",
    guardrail: "Camera denial fallback conversion & time-to-first-action.",
    status: "Instrumented via @jiku/habit-core",
  },
  {
    metric: "Repeat Core Action (>= 2)",
    definition: "Share of activated users who voluntarily complete the signature core action at least twice across sessions.",
    guardrail: "Zero forced-tutorial drop-off on session 2.",
    status: "Instrumented via @jiku/habit-core",
  },
  {
    metric: "D7 / D14 / D30 Cohort Retention",
    definition: "Active users completing a core event on Day N divided by the starting local-date cohort.",
    guardrail: "No vanity app-open counting; opt-out & reminder dismiss rates.",
    status: "Cohort SDK deployed; live sample collection active",
  },
  {
    metric: "Return After Missed Day",
    definition: "Share of streak-active users who resume after a missed calendar day via auto Grace Shield or 2-session Repair.",
    guardrail: "Routine floor remains decoupled from ambitious mastery targets.",
    status: "Instrumented via @jiku/habit-core",
  },
] as const;

export const plannedRetentionExperiments = [
  {
    product: "Jiku Tennis",
    hypothesis: "Defaulting Day-0 visitors to a 7-point Blitz and collapsing 22 menu controls until Match #1 lifts first-match completion and D7 repeat play.",
    primary: "Match #1 completion % & D7 repeat match rate",
    guardrail: "Camera-mode adoption & session duration",
  },
  {
    product: "Jiku Boxing",
    hypothesis: "Surfacing Daily 90s at the top of Fight Setup with a weekly Grace Shield lifts D14 retention and post-miss recovery.",
    primary: "D14 cohort retention & return-after-missed-day %",
    guardrail: "Title Bout completion rate (no cannibalization)",
  },
  {
    product: "Jiku Baseball",
    hypothesis: "Defaulting Day-0 batters to Rookie Sunny with a post-game Scouting Card and unlock equip toast increases >= 2 game completion.",
    primary: "Share of batters finishing >= 2 games",
    guardrail: "Boss Matt reach rate by Day 7",
  },
  {
    product: "Jiku Fitness",
    hypothesis: "Replacing consecutive-day streaks with Weekly Consistency Streaks (honoring planned rest days) + .ics reminders lifts Week-2 active rate.",
    primary: "Week-2 active training rate & weekly goal completion",
    guardrail: "Camera workout adoption among camera-capable devices",
  },
  {
    product: "Form: Pickleball",
    hypothesis: "Providing an off-court Camera Roll upload & 3-clip Decision Quiz during onboarding lifts Day-0 activation and D7 court recording.",
    primary: "Day-0 activation & D7 real court recording rate",
    guardrail: "Debrief confidence rating",
  },
  {
    product: "Orbitap",
    hypothesis: "Turning Daily Course into a finite 25-gate Medal Sprint with personal-best shadow ghosts lifts D7 daily returns and ghost shares.",
    primary: "D7 Daily Sprint return % & ghost challenge share rate",
    guardrail: "Average runs per session",
  },
] as const;

export const publishedBenchmarks = flagshipCaseStudies.flatMap((caseStudy) =>
  caseStudy.proof.map((proof) => ({
    product: caseStudy.title,
    metric: proof.label,
    result: proof.value,
    measuredAt: proof.measuredAt,
    method: proof.method,
    kind: "Engineering validation" as const,
  })),
);

export const humanOutcomeGaps = [
  {
    product: "Jiku Boxing & Jiku Fitness",
    metric: "High/low guard transitions and 3s KO replay on phone",
    status: "Offline-verified; device QA queued",
    nextSample: "iPhone Safari check on the 40 MB build verifying KO replay and poise states",
  },
  {
    product: "Jiku Tennis",
    metric: "Clay/Grass/Hard surface feel & down-the-line steering on phone",
    status: "Nov 23 60/60 FPS verified; multi-surface check queued",
    nextSample: "iPhone capture on Paris Clay and London Grass vs. Boss Matt",
  },
  {
    product: "Jiku Baseball",
    metric: "Recentered sweet spot & Rookie–Boss timing feedback",
    status: "36/36 tests + 250k sim passed; iPhone Sunny reel captured",
    nextSample: "iPhone check across Rookie Sunny and left/right/Auto batting stances",
  },
  {
    product: "Baseline OS",
    metric: "Reconstruction error and evidence-finding time",
    status: "Not yet published",
    nextSample: "1 source-linked golden rally with ground-truth notes",
  },
] as const;

export const goldenRallyStages = [
  {
    step: "01",
    title: "Source",
    requirement: "One unedited 20-second rally clip with provenance and permission to publish.",
    status: "Required",
  },
  {
    step: "02",
    title: "Calibration",
    requirement: "Court anchors, confidence, player tracks, and visible failure flags on the shared timeline.",
    status: "Prototype",
  },
  {
    step: "03",
    title: "Reconstruction",
    requirement: "Synchronized source frames, court coordinates, and a 3D replay that can be scrubbed together.",
    status: "Prototype",
  },
  {
    step: "04",
    title: "Question",
    requirement: "One narrow tactical question declared before inspecting the final result.",
    status: "Required",
  },
  {
    step: "05",
    title: "Answer",
    requirement: "A bounded conclusion with uncertainty and direct links back to the supporting frames.",
    status: "Required",
  },
  {
    step: "06",
    title: "Export",
    requirement: "A one-page report containing the claim, evidence frames, method, limitations, and date.",
    status: "Required",
  },
] as const;

export const evidenceDownloads = [
  {
    label: "Baseball physical-run record",
    href: "/evidence/baseball-physical-acceptance-template.json",
    description: "Machine-checkable four-stage record covering deployment, checkpoints, defects, and pass blockers.",
  },
  {
    label: "Baseball observation sheet",
    href: "/evidence/baseball-physical-acceptance-template.csv",
    description: "Timestamped action-by-action annotation rows for permission, tracking, modes, and thermal notes.",
  },
  {
    label: "Usability observation sheet",
    href: "/evidence/usability-session-template.csv",
    description: "First-attempt success, timing, recovery, and qualitative notes for each participant.",
  },
  {
    label: "Device and browser matrix",
    href: "/evidence/device-matrix-template.csv",
    description: "Camera readiness, sustained operation, interruption recovery, and thermal observations.",
  },
  {
    label: "Golden-rally acceptance checklist",
    href: "/evidence/golden-rally-checklist.md",
    description: "The minimum evidence package required before Baseline OS is presented as validated publicly.",
  },
] as const;
