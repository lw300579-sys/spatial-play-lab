import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { serveBuild, serveNext } from './ar-candidate-qa.mjs';

const root = resolve('.artifacts/ar-implementation');
const evidence = resolve(root, 'evidence');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

function run(entry, args, options) {
  return new Promise((accept, reject) => {
    const child = spawn(process.execPath, [entry, ...args], { ...options, stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', code => code === 0 ? accept() : reject(new Error(`${entry} exited ${code}`)));
  });
}

if (process.argv[2] === 'baseball') {
  const server = await serveNext('baseball');
  const cwd = resolve(root, 'apps/baseball');
  try {
    await run('scripts/visual-backtest.mjs', [], { cwd, env: { ...process.env, PORT: new URL(server.url).port,
      OUT_DIR: resolve(evidence, 'baseball-visual'), PUPPETEER_EXECUTABLE_PATH: chrome } });
  } finally { server.close(); }
} else {
  assert(process.argv[2] === 'boxing', 'Select baseball or boxing.');
  const historical = process.argv[3];
  assert(historical, 'Pass the historical r27 ring-check.mjs script.');
  for (const [version, dist] of [['r23', '.artifacts/sports-lab/baselines/boxing-phone-approved-r23-2026-11-30/source/dist'], ['candidate', resolve(root, 'apps/boxing/dist')]]) {
    const output = resolve(evidence, `boxing-motion-${version}`);
    await mkdir(output, { recursive: true });
    const harness = (await readFile(historical, 'utf8')).replace(/const dir = .*;/, `const dir = ${JSON.stringify(output)};`);
    const entry = resolve(output, 'ring-check.mjs');
    await writeFile(entry, harness);
    const server = await serveBuild(resolve(dist));
    try { await run(entry, ['motion'], { env: { ...process.env, BOXING_TEST_ORIGIN: server.url } }); }
    finally { server.close(); }
  }
}
