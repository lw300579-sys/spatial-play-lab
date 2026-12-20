#!/usr/bin/env node
/**
 * Unified ecosystem verification check across @jiku/habit-core,
 * the Portfolio website, and all 9 individual applications.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

const checks = [
  { name: "@jiku/habit-core unit tests", cwd: root, cmd: "node", args: ["--test", "packages/habit-core/tests/habitCore.test.mjs"] },
  { name: "jiku-cloud schema & Edge Functions", cwd: root, cmd: "node", args: ["--test", "packages/jiku-cloud/tests/cloud.test.mjs"] },
  { name: "Jiku Sports unified app tests", cwd: path.join(root, "apps/jiku-sports"), cmd: "npm", args: ["test"] },
  { name: "Portfolio overhaul & sync invariants", cwd: root, cmd: "node", args: ["--test", "scripts/tests/portfolio-overhaul.test.mjs", "scripts/tests/physical-evidence.test.mjs"] },
  { name: "Jiku Boxing standalone tests", cwd: path.join(root, ".artifacts/jiku-boxing-standalone"), cmd: "npm", args: ["test", "--", "--test-reporter=dot"] },
  { name: "Jiku Fitness tests", cwd: path.join(root, ".artifacts/ar-implementation/apps/boxing"), cmd: "npm", args: ["test", "--", "--test-reporter=dot"] },
  { name: "Jiku Tennis Vitest", cwd: path.join(root, ".artifacts/ar-implementation/apps/tennis-current"), cmd: "npx", args: ["vitest", "run"] },
  { name: "Jiku Baseball tests", cwd: path.join(root, ".artifacts/ar-implementation/apps/baseball"), cmd: "npm", args: ["test", "--", "--test-reporter=dot"] },
  { name: "Form: Pickleball Vitest", cwd: path.join(root, ".artifacts/ar-implementation/apps/form"), cmd: "npx", args: ["vitest", "run"] },
  { name: "Baseline OS frontend Vitest", cwd: path.join(root, ".artifacts/ar-implementation/apps/baseline-os/frontend"), cmd: "npx", args: ["vitest", "run"] },
  { name: "AR Slicer Vitest", cwd: path.join(root, ".artifacts/ar-implementation/apps/slicer"), cmd: "npx", args: ["vitest", "run"] },
  { name: "ASL Hero retention suite", cwd: path.join(root, ".artifacts/ar-implementation/apps/asl"), cmd: "npx", args: ["tsx", "scripts/test-retention-overhaul.ts"] },
  { name: "Orbitap core tests", cwd: path.join(root, ".artifacts/ar-implementation/apps/orbitap"), cmd: "node", args: ["--test", "tests/orbitap-core.test.mjs"] },
];

let failed = 0;
for (const c of checks) {
  process.stdout.write(`→ ${c.name} ... `);
  const res = spawnSync(c.cmd, c.args, { cwd: c.cwd, stdio: "pipe", encoding: "utf8" });
  if (res.status === 0) {
    console.log("PASS");
  } else {
    failed += 1;
    console.log(`FAIL (exit ${res.status})`);
    console.log((res.stdout || "").slice(-500));
    console.log((res.stderr || "").slice(-500));
  }
}

console.log(`\nEcosystem verification: ${checks.length - failed}/${checks.length} checks passed.`);
process.exit(failed === 0 ? 0 : 1);
