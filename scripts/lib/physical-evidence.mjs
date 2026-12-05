export const BASEBALL_CANDIDATE = Object.freeze({
  app: "AR Baseball",
  target: "preview",
  url: "https://ar-baseball-bnkzxc620-nms-projects-e9ba3578.vercel.app/",
  deploymentId: "dpl_HX8NdwzrR8EW6YZNfPZrvmJhZTN5",
  candidateManifestSha256: "cafcdac3b2c076e2ffef68028a18789b2cdbfd0aba86221eb28978242d203d2b",
});

export const REQUIRED_CAPTURE_IDS = Object.freeze(["BB01", "BB02", "BB03", "BB04"]);

export const REQUIRED_BASEBALL_CASE_IDS = Object.freeze([
  "BB01_PERMISSION_DENY",
  "BB01_RETRY_WHILE_DENIED",
  "BB01_GRANT_WITHOUT_RELOAD",
  "BB01_INVALID_STANCE",
  "BB01_PARTIAL_FRAME",
  "BB01_VALID_TPOSE",
  "BB01_QUIT_CONFIRMATION",
  "BB01_SECOND_SESSION",
  "BB01_DEFAULT_PROFILE_SKIP",
  "BB02_SLOW_SWING",
  "BB02_NORMAL_SWING",
  "BB02_FAST_SWING",
  "BB02_EARLY_SWING",
  "BB02_LATE_SWING",
  "BB02_CHECK_SWING",
  "BB02_LEAVE_FRAME",
  "BB02_RETURN_TO_FRAME",
  "BB02_WRIST_OCCLUSION",
  "BB02_LOW_LIGHT_RECOVERY",
  "BB02_CROPPED_BODY_RECOVERY",
  "BB02_HELP_PRESERVES_STATE",
  "BB03_BACKGROUND_RESUME",
  "BB03_ROTATE_LANDSCAPE",
  "BB03_ROTATE_PORTRAIT",
  "BB03_RIVAL_COMPLETE_RESTART",
  "BB03_DAILY_COMPLETE_REENTER",
  "BB03_PASS_PLAY_COMPLETE_REMATCH",
  "BB03_NONMODE_SURFACES",
  "BB03_SCREEN_READER_NAMES",
  "BB04_TEN_MINUTE_RUN",
  "BB04_POST_RUN_QUIT",
]);

export const REQUIRED_PERF_SECONDS = Object.freeze([0, 120, 240, 360, 480, 600]);

const CASE_STATUSES = new Set(["WAIT", "PASS", "FAIL", "N/A"]);
const GAP_DISPOSITIONS = new Set(["ACCEPTED_OUT_OF_SCOPE", "OPEN_PRODUCT_WORK"]);
const REQUIRED_ENVIRONMENT_FIELDS = [
  "deviceModel",
  "osVersion",
  "browserVersion",
  "orientation",
  "batteryStartPercent",
  "lowPowerMode",
  "brightnessPercent",
  "caseState",
  "chargingState",
  "roomLighting",
  "phoneDistance",
  "networkType",
];
const REQUIRED_PERF_FIELDS = [
  "pipeline",
  "fps",
  "frameTimeP95Ms",
  "poseMs",
  "poseHz",
  "segmentationMs",
  "dpr",
  "qualityTier",
];

function present(value) {
  return value !== null && value !== undefined && value !== "";
}

function uniqueBy(items, key) {
  return new Set(items.map((item) => item?.[key])).size === items.length;
}

export function evaluateBaseballEvidence(record) {
  const structuralErrors = [];
  const blockers = [];
  const failures = [];

  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return {
      decision: "INVALID",
      structuralErrors: ["Evidence must be a JSON object."],
      blockers,
      failures,
    };
  }

  if (record.schemaVersion !== 2) structuralErrors.push("schemaVersion must be 2.");
  if (record.app !== BASEBALL_CANDIDATE.app) structuralErrors.push(`app must be ${BASEBALL_CANDIDATE.app}.`);
  if (record.deploymentTarget !== BASEBALL_CANDIDATE.target) {
    structuralErrors.push(`deploymentTarget must be ${BASEBALL_CANDIDATE.target}.`);
  }
  if (record.deploymentUrl !== BASEBALL_CANDIDATE.url) {
    structuralErrors.push(`deploymentUrl must be ${BASEBALL_CANDIDATE.url}`);
  }
  if (record.deploymentId !== BASEBALL_CANDIDATE.deploymentId) {
    structuralErrors.push(`deploymentId must be ${BASEBALL_CANDIDATE.deploymentId}.`);
  }
  if (record.candidateManifestSha256 !== BASEBALL_CANDIDATE.candidateManifestSha256) {
    structuralErrors.push(`candidateManifestSha256 must be ${BASEBALL_CANDIDATE.candidateManifestSha256}.`);
  }
  if (!present(record.runId) || record.runId.includes("YYYY-MM-DD")) blockers.push("runId must identify the real run.");
  if (!present(record.recordedAt)) blockers.push("recordedAt is required.");
  if (!present(record.operator)) blockers.push("operator is required.");

  if (!record.environment || typeof record.environment !== "object") {
    structuralErrors.push("environment must be an object.");
  } else {
    for (const field of REQUIRED_ENVIRONMENT_FIELDS) {
      if (!present(record.environment[field])) blockers.push(`environment.${field} is required.`);
    }
  }

  if (!Array.isArray(record.captures)) {
    structuralErrors.push("captures must be an array.");
  } else {
    if (!uniqueBy(record.captures, "id")) structuralErrors.push("capture ids must be unique.");
    for (const id of REQUIRED_CAPTURE_IDS) {
      const capture = record.captures.find((item) => item?.id === id);
      if (!capture) {
        structuralErrors.push(`captures is missing ${id}.`);
        continue;
      }
      if (!present(capture.fileName)) blockers.push(`${id} fileName is required.`);
      else if (!new RegExp(`^${id}_.+\\.mp4$`, "i").test(capture.fileName)) {
        blockers.push(`${id} fileName must follow ${id}_<description>.MP4.`);
      }
      if (capture.originalUntrimmed !== true) blockers.push(`${id} must be an original, untrimmed recording.`);
    }
  }

  if (!Array.isArray(record.cases)) {
    structuralErrors.push("cases must be an array.");
  } else {
    if (!uniqueBy(record.cases, "id")) structuralErrors.push("case ids must be unique.");
    for (const id of REQUIRED_BASEBALL_CASE_IDS) {
      const testCase = record.cases.find((item) => item?.id === id);
      if (!testCase) {
        structuralErrors.push(`cases is missing ${id}.`);
        continue;
      }
      if (!CASE_STATUSES.has(testCase.status)) {
        structuralErrors.push(`${id} has invalid status ${String(testCase.status)}.`);
      } else if (testCase.status === "WAIT") {
        blockers.push(`${id} is still WAIT.`);
      } else if (testCase.status === "FAIL") {
        failures.push(`${id} failed.`);
      } else if (testCase.status === "N/A" && !present(testCase.notApplicableReason)) {
        blockers.push(`${id} needs a notApplicableReason.`);
      }
      if (testCase.status !== "WAIT") {
        if (!present(testCase.observed)) blockers.push(`${id} needs an observed result.`);
        if (!present(testCase.videoTimestamp)) blockers.push(`${id} needs a videoTimestamp.`);
      }
    }
  }

  const performance = record.performance;
  if (!performance || typeof performance !== "object") {
    structuralErrors.push("performance must be an object.");
  } else {
    if (!Number.isFinite(performance.continuousGameplaySeconds) || performance.continuousGameplaySeconds < 600) {
      blockers.push("performance.continuousGameplaySeconds must be at least 600.");
    }
    if (!Array.isArray(performance.samples)) {
      structuralErrors.push("performance.samples must be an array.");
    } else {
      if (!uniqueBy(performance.samples, "elapsedSeconds")) {
        structuralErrors.push("performance sample elapsedSeconds values must be unique.");
      }
      for (const elapsedSeconds of REQUIRED_PERF_SECONDS) {
        const sample = performance.samples.find((item) => item?.elapsedSeconds === elapsedSeconds);
        if (!sample) {
          structuralErrors.push(`performance.samples is missing ${elapsedSeconds}s.`);
          continue;
        }
        for (const field of REQUIRED_PERF_FIELDS) {
          if (!present(sample[field])) blockers.push(`performance ${elapsedSeconds}s ${field} is required.`);
        }
      }
    }
    for (const field of ["batteryEndPercent", "temperatureStart", "temperatureEnd"]) {
      if (!present(performance[field])) blockers.push(`performance.${field} is required.`);
    }
    if (performance.postRunResponsive !== true) blockers.push("performance.postRunResponsive must be true.");
  }

  if (!Array.isArray(record.productGaps)) {
    structuralErrors.push("productGaps must be an array.");
  } else {
    for (const mode of ["Derby", "Practice"]) {
      const gap = record.productGaps.find((item) => item?.mode === mode);
      if (!gap) structuralErrors.push(`productGaps is missing ${mode}.`);
      else if (!GAP_DISPOSITIONS.has(gap.disposition)) {
        blockers.push(`${mode} needs ACCEPTED_OUT_OF_SCOPE or OPEN_PRODUCT_WORK disposition.`);
      }
    }
  }

  if (!Array.isArray(record.defects)) {
    structuralErrors.push("defects must be an array.");
  } else {
    for (const defect of record.defects) {
      if (!present(defect.id) || !present(defect.severity) || !present(defect.status)) {
        structuralErrors.push("Every defect needs id, severity, and status.");
        continue;
      }
      if (["P0", "P1"].includes(defect.severity) && defect.status !== "CLOSED") {
        failures.push(`${defect.severity} defect ${defect.id} is ${defect.status}.`);
      }
    }
  }

  for (const field of ["originalRecordings", "microphoneOrSpokenSteps", "noInventedMeasurements", "reviewerCheckedLedger"]) {
    if (record.attestations?.[field] !== true) blockers.push(`attestations.${field} must be true.`);
  }

  const decision = structuralErrors.length
    ? "INVALID"
    : failures.length
      ? "FAIL"
      : blockers.length
        ? "PENDING"
        : "PASS";

  return { decision, structuralErrors, blockers, failures };
}
