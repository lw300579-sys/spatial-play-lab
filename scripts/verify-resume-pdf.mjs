import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const pdfPath = resolve(process.argv[2] ?? "public/ari-swerdlow-resume.pdf");
const bytes = await readFile(pdfPath);
const source = bytes.toString("latin1");

const checks = [
  ["PDF signature", source.startsWith("%PDF-")],
  ["semantic structure tree", source.includes("/StructTreeRoot")],
  ["marked-content flag", /\/MarkInfo\s*<<[^>]*\/Marked\s+true/s.test(source)],
  ["document language", /\/Lang\s*\((?:en|en-US)\)/.test(source)],
  ["document title", source.includes("/Title")],
];

for (const [name, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}`);
}

if (checks.some(([, passed]) => !passed)) {
  process.exitCode = 1;
} else {
  console.log(`Verified tagged PDF: ${pdfPath}`);
}
