import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("Supabase migration defines all 5 core tables, RLS, and retention views", () => {
  const sql = fs.readFileSync(
    path.join(root, "supabase/migrations/20261219_jiku_cloud_core.sql"),
    "utf8",
  );
  for (const tbl of [
    "public.cohort_events",
    "public.daily_leaderboard_entries",
    "public.jiku_passports",
    "public.revenge_challenges",
    "public.push_subscriptions",
    "public.v_cohort_retention_daily",
    "public.v_experiment_lifts",
  ]) {
    assert.ok(sql.includes(tbl), `Missing SQL object: ${tbl}`);
  }
  const rlsCount = (sql.match(/enable row level security/gi) ?? []).length;
  assert.equal(rlsCount, 5, "All 5 tables must enable RLS");
});

test("all 4 Supabase Edge Functions exist with CORS preflight handling", () => {
  for (const fn of ["cohort-ingest", "daily-leaderboard", "passport-sync", "web-push-dispatch"]) {
    const fnPath = path.join(root, "supabase/functions", fn, "index.ts");
    assert.ok(fs.existsSync(fnPath), `Missing Edge Function: ${fn}`);
    const src = fs.readFileSync(fnPath, "utf8");
    assert.ok(src.includes("Access-Control-Allow-Origin"), `${fn} missing CORS header`);
    assert.ok(src.includes('req.method === "OPTIONS"'), `${fn} missing OPTIONS preflight`);
  }
});
