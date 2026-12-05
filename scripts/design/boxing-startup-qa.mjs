import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { chromium, devices } from 'playwright';
import { serveBuild } from './ar-candidate-qa.mjs';

const fixture = process.argv[2];
assert(fixture, 'Pass the local Y4M camera replay fixture.');
const rate = 520_000;
const browser = await chromium.launch({ channel: 'chrome', args: [
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${fixture}`,
] });

async function measure(directory) {
  const server = await serveBuild(resolve(directory), rate);
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium', permissions: ['camera'], serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    async function sample() {
      await page.waitForFunction(() => window.latestWristData?.seq >= 4 &&
        [0, 11, 12, 15, 16].every(index => window.latestLandmarksData?.[index]?.visibility > .35), undefined, { timeout: 47000 });
      return await page.evaluate(() => ({ elapsedMs: Math.round(performance.now()), delegate: window.poseLandmarker?.delegate }));
    }
    await page.goto(server.url + '/#dojo', { waitUntil: 'domcontentloaded' });
    const cold = await sample();
    await page.waitForFunction(async () => {
      const key = (await caches.keys()).find(name => name.startsWith('jiku-pose-'));
      return key && (await (await caches.open(key)).keys()).filter(request => request.url.endsWith('.br')).length === 2;
    }, undefined, { timeout: 10000 });
    const warmSamples = [];
    for (let visit = 0; visit < 5; visit++) {
      await page.reload({ waitUntil: 'domcontentloaded' });
      warmSamples.push(await sample());
    }
    const ordered = warmSamples.toSorted((a, b) => a.elapsedMs - b.elapsedMs);
    const warm = { ...ordered[2], p90Ms: ordered.at(-1).elapsedMs };
    assert.deepEqual(errors, []);
    assert.equal(cold.delegate, 'worker-cpu');
    assert.equal(warm.delegate, 'worker-cpu');
    assert.equal(server.transfers.length, 2);
    assert(server.transfers.every(transfer => transfer.sent === transfer.bytes));
    assert(warm.elapsedMs < 3000);
    return { cold, warm, warmSamples, transfers: server.transfers };
  } finally { await context.close(); server.close(); }
}

async function checkOfflineRecovery(directory) {
  const server = await serveBuild(resolve(directory));
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium', permissions: ['camera'] });
  try {
    const page = await context.newPage();
    const url = `${server.url}/#dojo`;
    const waitForPose = () => page.waitForFunction(() => window.latestWristData?.seq >= 4, undefined, { timeout: 16000 });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await waitForPose();
    await page.waitForFunction(async () => {
      const name = (await caches.keys()).find(key => key.startsWith('jiku-pose-'));
      return navigator.serviceWorker.controller && name && (await (await caches.open(name)).keys()).some(request => request.url.endsWith('pose_landmarker_lite.task.br'));
    }, undefined, { timeout: 16000 });
    await page.evaluate(async () => {
      const name = (await caches.keys()).find(key => key.startsWith('jiku-pose-'));
      const cache = await caches.open(name);
      const model = (await cache.keys()).find(request => request.url.endsWith('pose_landmarker_lite.task.br'));
      await cache.put(model, new Response(new Uint8Array(5777746), { headers: { 'Content-Encoding': 'br' } }));
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await waitForPose();
    await page.waitForFunction(async () => {
      const name = (await caches.keys()).find(key => key.startsWith('jiku-pose-'));
      const paths = (await (await caches.open(name)).keys()).map(request => request.url);
      return paths.some(path => path.endsWith('pose_landmarker_lite.task')) && !paths.some(path => path.endsWith('pose_landmarker_lite.task.br'));
    }, undefined, { timeout: 12000 });
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await waitForPose();
    assert.equal(await page.evaluate(() => window.poseLandmarker?.delegate), 'worker-cpu');
    return { sameLengthCorruptionRecovered: true, offlineWorkerBoot: true };
  } finally { await context.close(); server.close(); }
}

async function checkGloveworkSharing(directory) {
  const server = await serveBuild(resolve(directory), 2_000_000);
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium', permissions: ['camera'], serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(`${server.url}/gloves.html`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Try a guided exchange' }).click();
    await page.getByRole('complementary', { name: 'Guided exchange' }).waitFor({ timeout: 18000 });
    await page.waitForFunction(async () => {
      const name = (await caches.keys()).find(key => key.startsWith('jiku-pose-'));
      return name && (await (await caches.open(name)).keys()).filter(request => request.url.endsWith('.br')).length === 2;
    }, undefined, { timeout: 12000 });
    assert.equal(server.transfers.length, 2, 'Glovework should adopt its preflight worker');
    await page.goto(`${server.url}/#dojo`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.latestWristData?.seq >= 4, undefined, { timeout: 16000 });
    assert.equal(server.transfers.length, 2, 'Ring should reuse the same completed tracking assets');
    return { guidedExchangeStarts: true, sharedTrackingTransfers: server.transfers.length };
  } finally { await context.close(); server.close(); }
}

try {
  const baseline = await measure('.artifacts/jiku-dojo-r27/dist');
  const candidate = await measure('.artifacts/ar-implementation/apps/boxing/dist');
  const recovery = await checkOfflineRecovery('.artifacts/ar-implementation/apps/boxing/dist');
  const glovework = await checkGloveworkSharing('.artifacts/ar-implementation/apps/boxing/dist');
  console.log(JSON.stringify({ rate, baseline, candidate, recovery, glovework }, null, 2));
  assert(candidate.cold.elapsedMs <= baseline.cold.elapsedMs + 600, 'Cold-start delta exceeds single-run tolerance');
  assert(candidate.warm.elapsedMs <= baseline.warm.elapsedMs + 350, 'Warm-start delta exceeds single-run tolerance');
} finally { await browser.close(); }
