import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  evaluateBaseballEvidence,
  REQUIRED_BASEBALL_CASE_IDS,
  REQUIRED_PERF_SECONDS,
} from "../lib/physical-evidence.mjs";

const template = JSON.parse(
  await readFile(new URL("../../public/evidence/baseball-physical-acceptance-template.json", import.meta.url), "utf8"),
);

function completedRecord() {
  const record = structuredClone(template);
  record.runId = "BB-2026-09-29-TEST-PHONE";
  record.recordedAt = "2026-09-29T12:00:00-07:00";
  record.operator = "TEST";
  Object.assign(record.environment, {
    deviceModel: "Test Phone",
    osVersion: "Test OS 1",
    browserVersion: "Test Browser 1",
    orientation: "portrait-first; portrait and landscape checked",
    batteryStartPercent: 90,
    lowPowerMode: "off",
    brightnessPercent: 60,
    caseState: "off",
    chargingState: "not charging",
    roomLighting: "even indoor lighting",
    phoneDistance: "2 m",
    networkType: "Wi-Fi",
  });
  for (const capture of record.captures) {
    capture.fileName = `${capture.id}_test.mp4`;
    capture.originalUntrimmed = true;
  }
  for (const testCase of record.cases) {
    testCase.status = "PASS";
    testCase.observed = "Observed expected behavior.";
    testCase.videoTimestamp = "00:00–00:05";
  }
  Object.assign(record.performance, {
    continuousGameplaySeconds: 600,
    batteryEndPercent: 82,
    temperatureStart: "cool",
    temperatureEnd: "warm",
    postRunResponsive: true,
  });
  for (const sample of record.performance.samples) {
    Object.assign(sample, {
      pipeline: "GPU",
      fps: 60,
      frameTimeP95Ms: 17,
      poseMs: 8,
      poseHz: 30,
      segmentationMs: 4,
      dpr: 1.5,
      qualityTier: "high",
    });
  }
  for (const gap of record.productGaps) gap.disposition = "OPEN_PRODUCT_WORK";
  Object.assign(record.attestations, {
    originalRecordings: true,
    microphoneOrSpokenSteps: true,
    noInventedMeasurements: true,
    reviewerCheckedLedger: true,
  });
  return record;
}

test("template contains every required case and performance checkpoint", () => {
  assert.deepEqual(template.cases.map(({ id }) => id), [...REQUIRED_BASEBALL_CASE_IDS]);
  assert.deepEqual(template.performance.samples.map(({ elapsedSeconds }) => elapsedSeconds), [...REQUIRED_PERF_SECONDS]);
  const result = evaluateBaseballEvidence(template);
  assert.equal(result.decision, "PENDING");
  assert.deepEqual(result.structuralErrors, []);
});

test("complete evidence passes", () => {
  const result = evaluateBaseballEvidence(completedRecord());
  assert.equal(result.decision, "PASS");
  assert.deepEqual(result.blockers, []);
  assert.deepEqual(result.failures, []);
});

test("a failed physical case fails the run", () => {
  const record = completedRecord();
  record.cases.find(({ id }) => id === "BB02_FAST_SWING").status = "FAIL";
  const result = evaluateBaseballEvidence(record);
  assert.equal(result.decision, "FAIL");
  assert.match(result.failures.join("\n"), /BB02_FAST_SWING/);
});

test("an open P1 defect fails the run", () => {
  const record = completedRecord();
  record.defects.push({ id: "BB-001", severity: "P1", status: "OPEN" });
  const result = evaluateBaseballEvidence(record);
  assert.equal(result.decision, "FAIL");
  assert.match(result.failures.join("\n"), /BB-001/);
});

test("an incomplete ten-minute sample remains pending", () => {
  const record = completedRecord();
  record.performance.samples.find(({ elapsedSeconds }) => elapsedSeconds === 600).fps = null;
  const result = evaluateBaseballEvidence(record);
  assert.equal(result.decision, "PENDING");
  assert.match(result.blockers.join("\n"), /600s fps/);
});
