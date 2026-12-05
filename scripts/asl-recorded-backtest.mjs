import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const aslRoot = path.resolve(
  option("--asl-root", path.resolve(process.cwd(), "../ASL/asl-system/asl-web")),
);
const requestedFixture = option("--fixture", null);
const fixtureDir = path.join(aslRoot, "scripts/fixtures");
const fixtures = requestedFixture
  ? [requestedFixture]
  : fs
      .readdirSync(fixtureDir)
      .filter((name) => /^live-captures-.*\.json$/.test(name))
      .sort();

assert.ok(fixtures.length > 0, `no recorded ASL fixtures found in ${fixtureDir}`);

const summaries = fixtures.map((fixture) => {
  const fixturePath = path.join(fixtureDir, fixture);
  const captures = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  const replay = spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/replay-captures.ts", fixture],
    {
      cwd: aslRoot,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    },
  );

  if (replay.error) throw replay.error;
  assert.equal(replay.status, 0, replay.stderr || `ASL replay failed for ${fixture}`);

  const rows = replay.stdout
    .split("\n")
    .filter((line) => line.startsWith("#"))
    .map((line) => {
      const match = line.match(/^#(\d+)\s+(.+?)\s+logged=(PASS|fail)\s+now=(PASS|fail)\b/);
      assert.ok(match, `unparseable ASL replay row: ${line}`);
      return {
        index: Number(match[1]),
        target: match[2].trim(),
        logged: match[3],
        now: match[4],
      };
    });

  const replayableCaptures = captures.filter((capture) => capture.target !== "smoke");
  assert.equal(
    rows.length,
    replayableCaptures.length,
    `not every recorded landmark capture was replayed from ${fixture}`,
  );

  const changedOutcomes = rows.filter((row) => row.logged !== row.now);
  const improved = changedOutcomes.filter((row) => row.logged === "fail" && row.now === "PASS");
  const worsened = changedOutcomes.filter((row) => row.logged === "PASS" && row.now === "fail");

  const targets = {};
  for (const row of rows) targets[row.target] = (targets[row.target] ?? 0) + 1;

  const paired = replayableCaptures.map((capture, index) => ({ capture, row: rows[index] }));
  const humanConfirmedPositive = paired.filter(({ capture }) => capture.truth === true);
  const humanConfirmedHistoricalPasses = humanConfirmedPositive.filter(
    ({ capture }) => capture.success === true,
  );
  const humanConfirmedCurrentPasses = humanConfirmedPositive.filter(
    ({ row }) => row.now === "PASS",
  );

  return {
    fixture: fixturePath,
    captures: rows.length,
    historicalPasses: rows.filter((row) => row.now === "PASS").length,
    historicalFailures: rows.filter((row) => row.now === "fail").length,
    changedOutcomes: changedOutcomes.length,
    improved: improved.length,
    worsened: worsened.length,
    outcomeChanges: changedOutcomes,
    humanConfirmedPositive: humanConfirmedPositive.length,
    humanConfirmedHistoricalPasses: humanConfirmedHistoricalPasses.length,
    humanConfirmedCurrentPasses: humanConfirmedCurrentPasses.length,
    targets,
  };
});

const total = (field) => summaries.reduce((sum, item) => sum + item[field], 0);

console.log(
  JSON.stringify(
    {
      ok: true,
      evidence:
        "recorded human pose/hand landmark sequences; not raw camera pixels or a representative accuracy benchmark",
      fixtures: summaries,
      totals: {
        fixtures: summaries.length,
        captures: total("captures"),
        historicalPasses: total("historicalPasses"),
        historicalFailures: total("historicalFailures"),
        changedOutcomes: total("changedOutcomes"),
        improved: total("improved"),
        worsened: total("worsened"),
        humanConfirmedPositive: total("humanConfirmedPositive"),
        humanConfirmedHistoricalPasses: total("humanConfirmedHistoricalPasses"),
        humanConfirmedCurrentPasses: total("humanConfirmedCurrentPasses"),
      },
    },
    null,
    2,
  ),
);
