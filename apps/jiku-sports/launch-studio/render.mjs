#!/usr/bin/env node
/**
 * Deterministic 60 FPS Launch Film Renderer (Playwright Chrome -> ffmpeg H.264 + AAC).
 * Renders native 16x9 (1920x1080), 9x16 (1080x1920), and 1x1 (1080x1080) masters
 * from the exact same window.seek(t) timeline, plus contact sheets for visual QA.
 */
import { spawn } from "node:child_process";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const STUDIO_DIR = import.meta.dirname;
const OUT_DIR = path.join(STUDIO_DIR, "out");
const AUDIO_PATH = path.join(OUT_DIR, "soundtrack.wav");
const FPS = 60;
const DURATION = 24.0;
const TOTAL_FRAMES = Math.round(FPS * DURATION); // 1,440 frames

const CHROME_PATH = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
].find((p) => fs.existsSync(p));

const FORMATS = (process.env.FORMATS || "16x9,9x16,1x1")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const SPEC = {
  "16x9": { width: 1920, height: 1080, file: "jiku-sports-launch-16x9.mp4", sheet: "contact-sheet-16x9.png" },
  "9x16": { width: 1080, height: 1920, file: "jiku-sports-launch-9x16.mp4", sheet: "contact-sheet-9x16.png" },
  "1x1":  { width: 1080, height: 1080, file: "jiku-sports-launch-1x1.mp4",  sheet: "contact-sheet-1x1.png" },
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".js": "application/javascript",
  ".css": "text/css",
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const rel = cleanUrl === "/" ? "film.html" : cleanUrl.replace(/^\/+/, "");
      const filePath = path.join(STUDIO_DIR, rel);
      if (!filePath.startsWith(STUDIO_DIR) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function renderFormat(browser, port, fmt) {
  const cfg = SPEC[fmt];
  if (!cfg) throw new Error(`Unknown format: ${fmt}`);
  const outMp4 = path.join(OUT_DIR, cfg.file);
  console.log(`\n==> Rendering ${fmt} (${cfg.width}x${cfg.height} @ ${FPS}fps, ${TOTAL_FRAMES} frames) -> ${cfg.file}`);

  const page = await browser.newPage({
    viewport: { width: cfg.width, height: cfg.height },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:${port}/film.html?format=${fmt}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.ASSETS_READY === true, null, { timeout: 60000 });

  const ffArgs = [
    "-y",
    "-loglevel", "error",
    "-f", "image2pipe",
    "-vcodec", "png",
    "-r", String(FPS),
    "-i", "-",
    "-i", AUDIO_PATH,
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-preset", "medium",
    "-crf", "18",
    "-c:a", "aac",
    "-b:a", "192k",
    "-shortest",
    "-movflags", "+faststart",
    outMp4,
  ];
  const ff = spawn("ffmpeg", ffArgs, { stdio: ["pipe", "inherit", "inherit"] });
  const ffDone = new Promise((resolve, reject) => {
    ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
    ff.on("error", reject);
  });

  const canvasEl = page.locator("#stage");
  const tStart = Date.now();
  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const t = i / FPS;
    await page.evaluate((ts) => window.seek(ts), t);
    const buf = await canvasEl.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once("drain", r));
    }
    if ((i + 1) % 240 === 0 || i === TOTAL_FRAMES - 1) {
      const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
      console.log(`  [${fmt}] ${i + 1}/${TOTAL_FRAMES} frames (${elapsed}s)`);
    }
  }
  ff.stdin.end();
  await ffDone;
  await page.close();

  const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`  [DONE] ${cfg.file} (${mb} MB)`);

  if (cfg.sheet) {
    const sheetPath = path.join(OUT_DIR, cfg.sheet);
    await new Promise((resolve, reject) => {
      const tileFilter = fmt === "9x16"
        ? "fps=1,scale=270:480,tile=6x4"
        : "fps=1,scale=480:270,tile=6x4";
      const s = spawn("ffmpeg", [
        "-y", "-loglevel", "error",
        "-i", outMp4,
        "-vf", tileFilter,
        "-frames:v", "1",
        sheetPath,
      ], { stdio: "inherit" });
      s.on("close", (c) => (c === 0 ? resolve() : reject(new Error(`sheet exit ${c}`))));
    });
    console.log(`  [SHEET] ${cfg.sheet}`);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(AUDIO_PATH)) {
    throw new Error(`Missing soundtrack: ${AUDIO_PATH} — run generate_audio.py first`);
  }
  const { server, port } = await startServer();
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    for (const fmt of FORMATS) {
      await renderFormat(browser, port, fmt);
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log("\nALL LAUNCH FILM MASTERS COMPLETE.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
