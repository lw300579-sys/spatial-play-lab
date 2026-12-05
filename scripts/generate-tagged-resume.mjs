import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const output = resolve(root, "output/pdf/ari-swerdlow-resume.pdf");
const publicCopy = resolve(root, "public/ari-swerdlow-resume.pdf");
const resumeUrl = process.env.RESUME_URL ?? "http://127.0.0.1:3000/resume";

await mkdir(dirname(output), { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage();
  const response = await page.goto(resumeUrl, { waitUntil: "networkidle" });
  if (!response?.ok()) {
    throw new Error(`Resume page returned ${response?.status() ?? "no response"}: ${resumeUrl}`);
  }

  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path: output,
    format: "Letter",
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
    margin: { top: "0", right: "0", bottom: "0", left: "0" },
  });
  await copyFile(output, publicCopy);
  console.log(`Generated tagged resume: ${output}`);
  console.log(`Updated public copy: ${publicCopy}`);
} finally {
  await browser.close();
}
