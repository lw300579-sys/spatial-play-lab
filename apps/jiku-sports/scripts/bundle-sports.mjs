#!/usr/bin/env node
/**
 * Assembles verified bundles for ALL 4 Jiku Sports (Boxing, Tennis, Baseball, Fitness)
 * into apps/jiku-sports/public/sports/ for unified same-origin deployment
 * WITHOUT regressing any frozen standalone builds.
 *
 * Strategy:
 *   - Isolated version-matched MediaPipe runtimes so zero WASM collisions occur:
 *       * Boxing (`0.10.32`): versioned `public/pose-runtime/<hash>/`
 *       * Tennis (`0.10.35`): `public/mediapipe/`
 *       * Baseball (`1.0.1`): `public/sports/baseball/mediapipe/`
 *   - Boxing copies its verified `dist/` with copy-time HTML/JS `/assets/` rewrites.
 *   - Tennis builds natively via `vite build --base=/sports/tennis/` so dynamic chunks and
 *     MediaPipe workers resolve cleanly under `/sports/tennis/`.
 *   - Baseball exports statically via `JIKU_STATIC_EXPORT=1 next build` (`basePath: '/sports/baseball'`)
 *     so it runs 100% in-app without `X-Frame-Options: DENY` or external browser redirects.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const appDir = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(appDir, "../..");

function mergeMissingDir(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  let copied = 0;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copied += mergeMissingDir(srcPath, destPath);
    } else if (!fs.existsSync(destPath)) {
      fs.copyFileSync(srcPath, destPath);
      copied += 1;
    }
  }
  return copied;
}

function runCmd(label, cmd, args, cwd, extraEnv) {
  console.log(`[build] ${label}: ${cmd} ${args.join(" ")}`);
  const res = spawnSync(cmd, args, {
    cwd,
    stdio: "inherit",
    env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
  });
  if (res.status !== 0) {
    console.error(`[FAIL] ${label} exited with ${res.status}`);
    process.exit(res.status ?? 1);
  }
}

// 1. Copy shared runtimes ONCE to root public/
const rootPoseRuntime = path.join(appDir, "public/pose-runtime");
const rootMediapipe = path.join(appDir, "public/mediapipe");

const boxingPoseSrc = path.join(repoRoot, ".artifacts/jiku-boxing-standalone/dist/pose-runtime");
if (fs.existsSync(boxingPoseSrc)) {
  fs.rmSync(rootPoseRuntime, { recursive: true, force: true });
  fs.cpSync(boxingPoseSrc, rootPoseRuntime, { recursive: true });
  console.log("[runtime] pose-runtime -> public/pose-runtime/");
}

const tennisMpSrc = path.join(repoRoot, ".artifacts/ar-implementation/apps/tennis-current/public/mediapipe");
if (fs.existsSync(tennisMpSrc)) {
  fs.rmSync(rootMediapipe, { recursive: true, force: true });
  fs.cpSync(tennisMpSrc, rootMediapipe, { recursive: true });
  console.log("[runtime] tennis mediapipe (0.10.35) -> public/mediapipe/");
}

// 2. Copy pre-built Boxing dist/ with copy-time HTML + JS asset path rewrites (purge stale fitness bundle)
fs.rmSync(path.join(appDir, "public/sports/fitness"), { recursive: true, force: true });
const staticCopies = [
  {
    id: "boxing",
    src: path.join(repoRoot, ".artifacts/jiku-boxing-standalone/dist"),
    skipTopLevel: new Set(["pose-runtime", "mediapipe"]),
  },
];

function rewriteIndexHtml(htmlPath, sportId) {
  if (!fs.existsSync(htmlPath)) return;
  let html = fs.readFileSync(htmlPath, "utf8");
  const prefix = `/sports/${sportId}`;
  html = html
    .replaceAll('src="/assets/', `src="${prefix}/assets/`)
    .replaceAll('href="/assets/', `href="${prefix}/assets/`)
    .replaceAll("'/assets/", `'${prefix}/assets/`)
    .replaceAll('href="/favicon', `href="${prefix}/favicon`)
    .replaceAll('href="/manifest.webmanifest"', `href="${prefix}/manifest.webmanifest"`)
    .replaceAll('href="/apple-touch-icon', `href="${prefix}/apple-touch-icon`);
  // Disable standalone root /sw.js registration inside the unified iframe shell
  // so zero "SW registration failed" console warnings appear.
  if (sportId === "boxing") {
    html = html.replace(
      /\/\/ Service Worker registration[\s\S]*?<\/script>/,
      "// Standalone SW registration disabled inside unified Jiku Sports shell.\n  </script>",
    );
  }
  fs.writeFileSync(htmlPath, html, "utf8");
}

function rewriteJsAssets(assetsDir, sportId) {
  if (!fs.existsSync(assetsDir)) return 0;
  const prefix = `/sports/${sportId}/assets/`;
  const preloadReplacement = `function(o){return"/sports/${sportId}/"+o}`;
  let rewrittenFiles = 0;
  for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".js")) continue;
    const filePath = path.join(assetsDir, entry.name);
    const content = fs.readFileSync(filePath, "utf8");
    let updated = content;
    if (updated.includes('"/assets/')) {
      updated = updated.replaceAll('"/assets/', `"${prefix}`);
    }
    if (updated.includes('function(o){return"/"+o}')) {
      updated = updated.replaceAll('function(o){return"/"+o}', preloadReplacement);
    }
    if (updated !== content) {
      fs.writeFileSync(filePath, updated, "utf8");
      rewrittenFiles += 1;
    }
  }
  return rewrittenFiles;
}

for (const b of staticCopies) {
  const dest = path.join(appDir, "public/sports", b.id);
  if (!fs.existsSync(b.src)) {
    console.log(`[skip] ${b.id} (${b.src} not built)`);
    continue;
  }
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(b.src, dest, {
    recursive: true,
    filter: (srcPath) => {
      const rel = path.relative(b.src, srcPath);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      return !b.skipTopLevel.has(top);
    },
  });
  rewriteIndexHtml(path.join(dest, "index.html"), b.id);
  rewriteIndexHtml(path.join(dest, "gloves.html"), b.id);
  if (b.id === "boxing") {
    fs.rmSync(path.join(dest, "sw.js"), { force: true });
  }
  const count = rewriteJsAssets(path.join(dest, "assets"), b.id);
  console.log(`[bundled] ${b.id} -> public/sports/${b.id}/ (rewrote ${count} JS bundle(s))`);
}

// 3. Build Tennis with native Vite base path (/sports/tennis/)
const tennisDir = path.join(repoRoot, ".artifacts/ar-implementation/apps/tennis-current");
const tennisDest = path.join(appDir, "public/sports/tennis");
if (fs.existsSync(tennisDir)) {
  runCmd(
    "Jiku Tennis (base=/sports/tennis/)",
    "npx",
    ["vite", "build", "--base=/sports/tennis/", "--outDir", tennisDest, "--emptyOutDir"],
    tennisDir,
  );
  // Disable standalone root SW registration inside iframe (already cached at shell level)
  fs.rmSync(path.join(tennisDest, "sw.js"), { force: true });
  // Merge any missing mediapipe files (e.g. selfie segmenter) into shared root public/mediapipe/
  const merged = mergeMissingDir(path.join(tennisDir, "public/mediapipe"), rootMediapipe);
  fs.rmSync(path.join(tennisDest, "mediapipe"), { recursive: true, force: true });
  console.log(`[bundled] tennis -> public/sports/tennis/ (merged ${merged} missing mediapipe file(s))`);
}

// 4. Static-export Baseball with basePath /sports/baseball
const baseballDir = path.join(repoRoot, ".artifacts/ar-implementation/apps/baseball");
const baseballOut = path.join(baseballDir, "out");
const baseballDest = path.join(appDir, "public/sports/baseball");
if (fs.existsSync(baseballDir)) {
  runCmd(
    "Jiku Baseball (static export /sports/baseball)",
    "npx",
    ["next", "build"],
    baseballDir,
    { JIKU_STATIC_EXPORT: "1" },
  );
  fs.rmSync(baseballDest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(baseballDest), { recursive: true });
  fs.cpSync(baseballOut, baseballDest, {
    recursive: true,
    filter: (srcPath) => {
      const rel = path.relative(baseballOut, srcPath);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      return top !== "sw.js";
    },
  });
  fs.rmSync(baseballOut, { recursive: true, force: true });
  console.log(`[bundled] baseball -> public/sports/baseball/ (isolated mediapipe 1.0.1)`);
}
