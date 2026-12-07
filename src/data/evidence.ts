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
    metric: "Post-overhaul high/low guard & KO replay session check",
    status: "Offline-verified; hardware QA queued",
    nextSample: "iPhone Safari check on 40 MB build verifying 3s KO replay & poises",
  },
  {
    product: "Jiku Tennis",
    metric: "Clay/Grass/Hard surface feel & down-the-line steering on phone",
    status: "Nov 23 60/60 FPS verified; post-overhaul hardware check queued",
    nextSample: "Physical iPhone capture reel on Paris Clay & London Grass vs Boss Matt",
  },
  {
    product: "Jiku Baseball",
    metric: "Centered X = 0.00m sweet spot & Rookie–Boss timing feedback",
    status: "36/36 tests + 250k sim passed; iPhone Sunny reel captured",
    nextSample: "Physical iPhone check across Rookie Sunny & left/right/Auto stances",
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
    status: "Prototype capability",
  },
  {
    step: "03",
    title: "Reconstruction",
    requirement: "Synchronized source frames, court coordinates, and a 3D replay that can be scrubbed together.",
    status: "Prototype capability",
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
    description: "Validator-ready BB01–BB04 record with exact deployment, checkpoints, defects, and pass blockers.",
  },
  {
    label: "Baseball observation sheet",
    href: "/evidence/baseball-physical-acceptance-template.csv",
    description: "Timestamped action-by-action annotation rows for permission, tracking, modes, and thermal evidence.",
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
