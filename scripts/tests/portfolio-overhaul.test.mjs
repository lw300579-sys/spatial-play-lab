import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

test("api/events keeps privacy-safe zero-cookie allowlist with all overhaul events", () => {
  const route = fs.readFileSync(path.join(root, "src/app/api/events/route.ts"), "utf8");
  for (const ev of [
    "case_study_open",
    "live_product_open",
    "contact_intent",
    "resume_download",
    "evidence_open",
    "reel_play",
    "reel_chapter",
    "qr_open",
    "sandbox_complete",
    "intent_selected",
    "daily_seed_launch",
    "ics_download",
  ]) {
    assert.ok(route.includes(`"${ev}"`), `Missing allowlisted event: ${ev}`);
  }
  assert.ok(!/set-cookie/i.test(route), "api/events must not set cookies");
});

test("DailySeedsRail deep-links directly into live daily modes across ecosystem", () => {
  const rail = fs.readFileSync(path.join(root, "src/components/game-card/daily-seeds-rail.tsx"), "utf8");
  assert.ok(rail.includes("?mode=daily_gauntlet"), "Missing Boxing Daily 90s deep-link");
  assert.ok(rail.includes("?mode=gauntlet"), "Missing Tennis Daily Gauntlet deep-link");
  assert.ok(rail.includes("?mode=daily_derby"), "Missing Baseball Daily Derby deep-link");
  assert.ok(rail.includes("?mode=daily"), "Missing Orbitap Daily Sprint deep-link");
  assert.ok(rail.includes("downloadHabitIcs"), "Missing .ics calendar habit download");
});

test("IntentRouter covers phone, desktop, and CV evaluation paths without breaking DESIGN.md", () => {
  const router = fs.readFileSync(path.join(root, "src/components/hero/intent-router.tsx"), "utf8");
  assert.ok(router.includes("Play on phone (Camera)"));
  assert.ok(router.includes("Try right here (No camera)"));
  assert.ok(router.includes("Evaluate CV & Systems"));
  assert.ok(!/sticker-/.test(router), "Must not reintroduce legacy sticker classes");
});

test("evidence page preserves release-gate phrase 'Proof, gaps' and includes retention protocol", () => {
  const page = fs.readFileSync(path.join(root, "src/app/evidence/page.tsx"), "utf8");
  const data = fs.readFileSync(path.join(root, "src/data/evidence.ts"), "utf8");
  assert.ok(page.includes("Proof, gaps"));
  assert.ok(page.includes("Behavioral retention"));
  assert.ok(data.includes("retentionProtocolMetrics"));
  assert.ok(data.includes("plannedRetentionExperiments"));
});

test("@jiku/habit-core is synced across all 10 targets", () => {
  const expectedTargets = [
    "src/lib/habitCore.ts",
    ".artifacts/jiku-boxing-standalone/src/lib/habitCore.ts",
    ".artifacts/ar-implementation/apps/boxing/src/lib/habitCore.ts",
    ".artifacts/ar-implementation/apps/tennis-current/src/game/habitCore.ts",
    ".artifacts/ar-implementation/apps/baseball/game/habitCore.ts",
    ".artifacts/ar-implementation/apps/form/src/utils/habitCore.ts",
    ".artifacts/ar-implementation/apps/slicer/src/game/habitCore.ts",
    ".artifacts/ar-implementation/apps/asl/src/lib/habitCore.ts",
    ".artifacts/ar-implementation/apps/orbitap/src/game/habitCore.ts",
    ".artifacts/ar-implementation/apps/baseline-os/frontend/src/utils/habitCore.ts",
  ];
  for (const rel of expectedTargets) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing synced habitCore.ts at ${rel}`);
  }
});

test("live cloud API routes (/api/cohort and /api/leaderboard) and LiveRetentionDashboard exist", () => {
  assert.ok(fs.existsSync(path.join(root, "src/lib/cloud-store.ts")));
  assert.ok(fs.existsSync(path.join(root, "src/app/api/cohort/route.ts")));
  assert.ok(fs.existsSync(path.join(root, "src/app/api/leaderboard/route.ts")));
  assert.ok(fs.existsSync(path.join(root, "src/components/evidence/live-retention-dashboard.tsx")));

  const evidencePage = fs.readFileSync(path.join(root, "src/app/evidence/page.tsx"), "utf8");
  assert.ok(evidencePage.includes("<LiveRetentionDashboard />"));

  const dashboard = fs.readFileSync(
    path.join(root, "src/components/evidence/live-retention-dashboard.tsx"),
    "utf8",
  );
  assert.ok(dashboard.includes("zero simulated retention numbers"), "Must disclose honest reporting rule");
});
