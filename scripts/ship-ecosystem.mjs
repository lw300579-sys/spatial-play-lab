#!/usr/bin/env node
/**
 * Deployment & Mirror CLI for the entire Jiku + Baseline OS ecosystem.
 *
 * Usage:
 *   node scripts/ship-ecosystem.mjs --mirror-downloads --dry-run
 *   node scripts/ship-ecosystem.mjs --mirror-downloads
 *   node scripts/ship-ecosystem.mjs --deploy-previews --dry-run
 *   node scripts/ship-ecosystem.mjs --push-supabase --dry-run
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const projectRef = process.env.SUPABASE_PROJECT_REF || "gmtywyfyzpkagsdpvepp";

const mirrorPairs = [
  { name: "Jiku Tennis", src: ".artifacts/ar-implementation/apps/tennis-current/", dest: "/Users/ariswerdlow/Downloads/ARTennisGame/" },
  { name: "Baseline OS", src: ".artifacts/ar-implementation/apps/baseline-os/", dest: "/Users/ariswerdlow/Downloads/Sports Analytics/" },
  { name: "Form: Pickleball Coach", src: ".artifacts/ar-implementation/apps/form/", dest: "/Users/ariswerdlow/Downloads/pickleball-app/" },
  { name: "AR Slicer", src: ".artifacts/ar-implementation/apps/slicer/", dest: "/Users/ariswerdlow/Downloads/AR Fruit Slicer/" },
  { name: "ASL Hero", src: ".artifacts/ar-implementation/apps/asl/", dest: "/Users/ariswerdlow/Downloads/ASL/asl-system/asl-web/" },
  { name: "Orbitap", src: ".artifacts/ar-implementation/apps/orbitap/", dest: "/Users/ariswerdlow/Downloads/arcade_game/" },
];

const deployTargets = [
  { name: "Portfolio", dir: "." },
  { name: "Jiku Sports (Unified)", dir: "apps/jiku-sports", prepCmd: "npm run bundle:sports && npm run build" },
  { name: "Jiku Boxing (Standalone)", dir: ".artifacts/jiku-boxing-standalone", env: { VITE_POSE_WORKER: "1", VITE_APP_MODE: "boxing" } },
  { name: "Jiku Fitness", dir: ".artifacts/ar-implementation/apps/boxing", env: { VITE_POSE_WORKER: "1" } },
  { name: "Jiku Tennis", dir: "/Users/ariswerdlow/Downloads/ARTennisGame" },
  { name: "Jiku Baseball", dir: ".artifacts/ar-implementation/apps/baseball" },
  { name: "Form: Pickleball", dir: "/Users/ariswerdlow/Downloads/pickleball-app" },
  { name: "AR Slicer", dir: "/Users/ariswerdlow/Downloads/AR Fruit Slicer" },
  { name: "ASL Hero", dir: "/Users/ariswerdlow/Downloads/ASL/asl-system/asl-web" },
  { name: "Orbitap", dir: "/Users/ariswerdlow/Downloads/arcade_game" },
];

function resolveCli(name) {
  const check = spawnSync("which", [name], { encoding: "utf8" });
  if (check.status === 0 && check.stdout.trim()) {
    return { bin: check.stdout.trim(), prefixArgs: [] };
  }
  return { bin: "npx", prefixArgs: ["-y", name] };
}

function run(label, cmd, cmdArgs, cwd = root, extraEnv = undefined) {
  console.log(`\n[${dryRun ? "DRY-RUN" : "EXEC"}] ${label}: ${cmd} ${cmdArgs.join(" ")}`);
  if (dryRun) return { status: 0, stdout: "", stderr: "" };
  const res = spawnSync(cmd, cmdArgs, {
    cwd,
    stdio: "inherit",
    env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
  });
  return { status: res.status ?? 1, stdout: "", stderr: "" };
}

function runCapture(label, cmd, cmdArgs, cwd = root, extraEnv = undefined) {
  console.log(`\n[${dryRun ? "DRY-RUN" : "EXEC"}] ${label}: ${cmd} ${cmdArgs.join(" ")}`);
  if (dryRun) return { status: 0, output: "" };
  const res = spawnSync(cmd, cmdArgs, {
    cwd,
    encoding: "utf8",
    stdio: ["inherit", "pipe", "pipe"],
    env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
  });
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  return {
    status: res.status ?? 1,
    output: `${res.stdout || ""}\n${res.stderr || ""}`,
  };
}

function extractPreviewUrl(output) {
  const matches = output.match(/https:\/\/[a-zA-Z0-9.-]+\.vercel\.app/g);
  return matches ? matches[matches.length - 1] : null;
}

let overallExit = 0;

if (args.has("--mirror-downloads")) {
  for (const pair of mirrorPairs) {
    const rsyncArgs = [
      "-a",
      "--exclude=node_modules",
      "--exclude=dist",
      "--exclude=.next",
      "--exclude=.git",
      "--exclude=.vercel",
      "--exclude=.env",
      "--exclude=.env.local",
      "--exclude=__pycache__",
      "--exclude=.venv",
      path.join(root, pair.src),
      pair.dest,
    ];
    if (dryRun) rsyncArgs.unshift("--dry-run");
    const { status } = run(`Mirror ${pair.name}`, "rsync", rsyncArgs);
    if (status !== 0 && !dryRun) process.exit(status);
  }
}

if (args.has("--push-supabase")) {
  const cloudDir = path.join(root, "packages/jiku-cloud");
  const configPath = path.join(cloudDir, "supabase/config.toml");
  if (!fs.existsSync(configPath)) {
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, 'project_id = "jiku-cloud"\n', "utf8");
  }
  const supa = resolveCli("supabase");
  const linkRes = run(
    `Supabase Link (${projectRef})`,
    supa.bin,
    [...supa.prefixArgs, "link", "--project-ref", projectRef],
    cloudDir,
  );
  if (linkRes.status !== 0 && !dryRun) {
    console.error(`[FAIL] supabase link exited with ${linkRes.status}`);
    process.exit(linkRes.status);
  }
  const pushRes = run(
    "Supabase DB Push",
    supa.bin,
    [...supa.prefixArgs, "db", "push", "--remote", "--include-all", "--yes"],
    cloudDir,
  );
  if (pushRes.status !== 0 && !dryRun) {
    console.error(`[FAIL] supabase db push exited with ${pushRes.status}`);
    process.exit(pushRes.status);
  }
  for (const fn of ["cohort-ingest", "daily-leaderboard", "passport-sync", "web-push-dispatch"]) {
    const fnRes = run(
      `Deploy Edge Function ${fn}`,
      supa.bin,
      [...supa.prefixArgs, "functions", "deploy", fn, `--remote=${projectRef}`, "--no-verify-jwt", "--yes"],
      cloudDir,
    );
    if (fnRes.status !== 0 && !dryRun) {
      console.error(`[FAIL] function deploy ${fn} exited with ${fnRes.status}`);
      process.exit(fnRes.status);
    }
  }
}

if (args.has("--deploy-previews")) {
  const vercel = resolveCli("vercel");
  const results = [];
  for (const t of deployTargets) {
    const targetDir = path.isAbsolute(t.dir) ? t.dir : path.join(root, t.dir);
    if (t.prepCmd) {
      const prepRes = run(`Prep ${t.name}`, "sh", ["-c", t.prepCmd], targetDir, t.env);
      if (prepRes.status !== 0 && !dryRun) {
        results.push({ name: t.name, dir: t.dir, status: prepRes.status, url: null });
        overallExit = 1;
        continue;
      }
    }
    const deployRes = runCapture(
      `Deploy Preview ${t.name}`,
      vercel.bin,
      [...vercel.prefixArgs, "deploy", "--yes"],
      targetDir,
      t.env,
    );
    const url = extractPreviewUrl(deployRes.output);
    results.push({ name: t.name, dir: t.dir, status: deployRes.status, url });
    if (deployRes.status !== 0) overallExit = 1;
  }

  console.log("\n=== Preview Deploy Summary ===");
  for (const r of results) {
    const badge = r.status === 0 ? "OK" : `FAIL(${r.status})`;
    console.log(`- ${r.name}: ${badge}${r.url ? ` -> ${r.url}` : ""}`);
  }
}

if (!args.has("--mirror-downloads") && !args.has("--deploy-previews") && !args.has("--push-supabase")) {
  console.log("Usage: node scripts/ship-ecosystem.mjs [--mirror-downloads | --deploy-previews | --push-supabase] [--dry-run]");
}

if (overallExit !== 0) process.exit(overallExit);
