import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import { evaluateBaseballEvidence } from "./lib/physical-evidence.mjs";

const args = process.argv.slice(2);
const allowPending = args.includes("--allow-pending");
const input = args.find((arg) => !arg.startsWith("--"));

if (!input) {
  console.error("Usage: npm run validate:baseball-evidence -- <run.json> [--allow-pending]");
  process.exit(1);
}

let record;
try {
  record = JSON.parse(await readFile(resolve(input), "utf8"));
} catch (error) {
  console.error(`Unable to read ${input}: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

const result = evaluateBaseballEvidence(record);
console.log(`Baseball physical acceptance: ${result.decision}`);

for (const [label, items] of [
  ["Structural errors", result.structuralErrors],
  ["Observed failures", result.failures],
  ["Pass blockers", result.blockers],
]) {
  if (!items.length) continue;
  console.log(`\n${label} (${items.length})`);
  for (const item of items) console.log(`- ${item}`);
}

if (result.decision === "PASS") process.exit(0);
if (result.decision === "PENDING" && allowPending) process.exit(0);
process.exit(result.decision === "PENDING" ? 2 : 1);
