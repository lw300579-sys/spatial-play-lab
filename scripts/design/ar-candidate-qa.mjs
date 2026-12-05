import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('../../.artifacts/ar-implementation/', import.meta.url));
const screenshots = resolve(root, 'evidence', 'screenshots');
const content = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.png': 'image/png', '.json': 'application/json' };

export async function serveBuild(directory, rate = 0) {
  const transfers = [];
  const pending = new Set();
  const ticker = rate > 0 ? setInterval(() => {
    const quota = Math.floor(rate / 20 / Math.max(1, pending.size));
    for (const { response, bytes, transfer } of pending) {
      if (response.writableNeedDrain) continue;
      const end = Math.min(bytes.length, transfer.sent + quota);
      response.write(bytes.subarray(transfer.sent, end));
      transfer.sent = end;
      if (end === bytes.length) response.end();
    }
  }, 50) : null;
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const filename = resolve(directory, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!filename.startsWith(directory + sep)) { response.writeHead(403).end(); return; }
    try {
      const bytes = await readFile(filename);
      const packed = extname(filename) === '.br';
      const type = content[extname(packed ? filename.slice(0, -3) : filename)] || 'application/octet-stream';
      response.writeHead(200, {
        'Content-Type': type,
        'Permissions-Policy': 'camera=(self)',
        'Cache-Control': /\.(?:html|json)$/.test(pathname) ? 'no-cache' : 'public, max-age=31536000, immutable',
        ...(packed ? { 'Content-Encoding': 'br' } : {}),
      });
      if (rate && packed && pathname.startsWith('/pose-runtime/')) {
        const transfer = { pathname, bytes: bytes.length, sent: 0 };
        const current = { response, bytes, transfer };
        transfers.push(transfer);
        pending.add(current);
        response.once('close', () => pending.delete(current));
        response.flushHeaders();
      } else response.end(bytes);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((accept, reject) => server.once('error', reject).listen(0, '127.0.0.1', accept));
  return { url: `http://127.0.0.1:${server.address().port}`, transfers, close() { if (ticker) clearInterval(ticker); server.close(); } };
}

const surfaces = [
  ['boxing', '/#dojo', 'Fight Setup', 'Use Tap Mode'],
  ['boxing', '/gloves.html', 'Glove practice', 'Try a guided exchange'],
  ['boxing', '/', 'Find your rhythm', /Set up .*boxing/i],
  ['baseball', '/', 'Play Ball', /^Play Ball/i],
  ['tennis', '/', /your next rival/i, 'Play Rook'],
  ['tennis-current', '/', /step onto court/i, /^play rook/i],
  ['slicer', '/', 'SLICE', /^play (zen|classic|rush)$/i],
  ['form', '/', 'Record a session', 'Start three-swing intro'],
  ['orbitap', '/', 'ORBITAP', 'Start a run in Orbitap'],
  ['asl', '/lesson?id=basics-1', /Sign hello/i, 'Watch Demo'],
];

export async function serveNext(app) {
  const cwd = resolve(root, 'apps', app);
  const port = app === 'asl' ? '5507' : '5508';
  const url = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port], { cwd, stdio: 'ignore' });
  try {
    for (let tries = 0; tries < 60; tries++) {
      if (child.exitCode !== null) throw new Error(`${app} Next server exited before readiness`);
      const response = await fetch(url).catch(() => null);
      if (response?.ok) return { url, close: () => child.kill() };
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error(`${app} Next server did not start`);
  } catch (error) { child.kill(); throw error; }
}

async function audit() {
  await mkdir(screenshots, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const failures = [];
  try {
    for (const [app, path, heading, action] of surfaces) {
      if (process.argv.length > 2 && !process.argv.includes(app)) continue;
      const dist = resolve(root, 'apps', app, 'dist');
      const usesNext = app === 'asl' || app === 'baseball';
      if (!usesNext) await stat(dist);
      const server = usesNext ? await serveNext(app) : await serveBuild(dist);
      try {
        for (const width of [390, 1280]) {
          const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
          await context.addInitScript(() => {
            if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => new Promise(() => {});
          });
          try {
            const page = await context.newPage();
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            const response = await page.goto(server.url + path, { waitUntil: 'domcontentloaded' });
            assert(response?.ok());
            if (app === 'form') {
              const skip = page.getByRole('button', { name: 'Skip intro' });
              await Promise.race([skip.waitFor(), page.getByRole('heading', { name: heading }).waitFor()]);
              if (await skip.isVisible()) await skip.click();
            }
            await page.getByRole('heading', { name: heading }).first().waitFor({ timeout: 12000 });
            const primary = page.getByRole('button', { name: action }).first();
            await primary.waitFor({ timeout: 12000 });
            const bounds = await primary.boundingBox();
            assert(bounds?.height >= 44, `${app} ${width} primary target is ${bounds?.height}px`);
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${app} ${width} overflows`);
            const slug = [app, path.replace(/[^a-z]/g, '') || 'home', width].join('-');
            await page.screenshot({ path: resolve(screenshots, `${slug}.png`) });
            if (app === 'boxing' && path === '/#dojo') {
              await primary.click();
              assert(await page.getByRole('button', { name: 'Enter Ring' }).isEnabled());
              await page.getByRole('button', { name: 'Match options', exact: false }).click();
              await page.getByRole('button', { name: 'Done' }).click();
              assert(await page.getByRole('button', { name: 'Match options', exact: false }).evaluate(button => button === document.activeElement));
            }
            if (app === 'asl') {
              assert(await page.getByRole('button', { name: 'Camera getting ready' }).isDisabled());
              await primary.click();
              await page.getByRole('button', { name: 'Close sign demo' }).waitFor({ timeout: 5000 });
            }
            if (app === 'baseball') {
              await page.getByRole('button', { name: 'Batting Cage' }).waitFor({ timeout: 5000 });
              await page.getByRole('button', { name: 'Left-handed batter' }).click();
              assert.equal(await page.getByRole('button', { name: 'Left-handed batter' }).getAttribute('aria-pressed'), 'true');
            }
            if (app.startsWith('tennis')) {
              const guide = page.getByText('How to serve', { exact: true });
              await guide.focus();
              await guide.press('Enter');
              await page.getByText('Swing down through the ball near the peak.', { exact: true }).waitFor();
            }
            if (app === 'form') {
              await page.getByText('Recording tools', { exact: true }).click();
              await page.getByRole('button', { name: /dual-phone/i }).waitFor();
            }
            if (app === 'slicer') {
              await page.getByRole('button', { name: /play without camera/i }).click();
              await primary.click();
              const quit = page.getByRole('button', { name: 'Quit to menu' });
              await quit.waitFor({ timeout: 10000 });
              await quit.click();
              await page.getByRole('button', { name: /click for camera/i }).click();
              await page.goto(`${server.url}/?fakehand=1`, { waitUntil: 'domcontentloaded' });
              await primary.click();
              await quit.waitFor({ timeout: 10000 });
              await quit.click();
            }
            assert.deepEqual(errors, [], `${app} ${width} page errors`);
            console.log(`PASS ${app} ${path} ${width}px`);
          } catch (error) {
            failures.push(`${app} ${path} ${width}px`);
            console.error(`FAIL ${failures.at(-1)} ${error.message}`);
          } finally { await context.close(); }
        }
      } finally { server.close(); }
    }
  } finally { await browser.close(); }
  assert.deepEqual(failures, [], 'One or more candidate interfaces failed QA');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await audit();
}
