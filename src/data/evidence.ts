import { flagshipCaseStudies } from "./case-studies";

export const evidenceUpdatedAt = "2026-12-06";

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
