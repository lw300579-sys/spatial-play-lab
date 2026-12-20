#!/usr/bin/env node
/**
 * Syncs packages/habit-core/src/habitCore.ts into every standalone app
 * so each Vercel deployment stays 100% self-contained while maintaining
 * one single tested source of truth.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const sourcePath = path.join(__dirname, "src/habitCore.ts");
const source = fs.readFileSync(sourcePath, "utf8");

const banner = `// AUTO-SYNCED FROM packages/habit-core/src/habitCore.ts — DO NOT EDIT DIRECTLY\n// Re-run: node packages/habit-core/sync-to-apps.mjs\n\n`;

const targets = [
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
  "apps/jiku-sports/src/lib/habitCore.ts",
];

let synced = 0;
for (const rel of targets) {
  const dest = path.join(root, rel);
  const appRoot = path.dirname(path.dirname(dest));
  if (!fs.existsSync(appRoot)) {
    console.log(`[skip] ${rel} (app dir missing)`);
    continue;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, banner + source, "utf8");
  console.log(`[sync] ${rel}`);
  synced += 1;
}

console.log(`Synced @jiku/habit-core to ${synced} targets.`);
