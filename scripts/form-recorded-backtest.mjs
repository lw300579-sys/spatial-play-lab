import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function option(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

if (process.argv.includes('--help')) {
  console.log(
    'Usage: npm run test:form-recorded -- --video <file> [--start 0] [--duration 12] ' +
      '[--fps 10] [--width 640] [--out <directory>] [--form-root <directory>]',
  );
  process.exit(0);
}

const videoArg = option('--video');
if (!videoArg) throw new Error('missing required --video <recorded camera file>');

const video = path.resolve(videoArg);
const formRoot = path.resolve(option('--form-root', path.resolve(process.cwd(), '../pickleball-app')));
const suppliedOut = option('--out');
const outDir = suppliedOut
  ? path.resolve(suppliedOut)
  : fs.mkdtempSync(path.join(os.tmpdir(), 'form-recorded-backtest-'));
const config = path.resolve(process.cwd(), 'scripts/deep-backtests/form-vitest.config.mjs');
const fps = option('--fps', '10');
const duration = option('--duration', '12');
const width = option('--width', '640');
const start = option('--start', '0');

if (!fs.existsSync(video)) throw new Error(`recorded camera file does not exist: ${video}`);

const extract = spawnSync(
  process.execPath,
  [
    'scripts/replay/extract-frames.mjs',
    video,
    outDir,
    '--fps',
    fps,
    '--width',
    width,
    '--ss',
    start,
    '--duration',
    duration,
  ],
  { cwd: formRoot, encoding: 'utf8', stdio: 'inherit' },
);
if (extract.error) throw extract.error;
if (extract.status !== 0) process.exit(extract.status ?? 1);

const vitest = path.join(formRoot, 'node_modules/.bin/vitest');
const replay = spawnSync(
  vitest,
  ['run', '--config', config, '--reporter=verbose'],
  {
    cwd: formRoot,
    encoding: 'utf8',
    stdio: 'inherit',
    env: { ...process.env, REPLAY_FRAMES: outDir },
  },
);
if (replay.error) throw replay.error;

const reportPath = path.join(outDir, 'report.json');
if (fs.existsSync(reportPath)) {
  console.log('\nMachine-readable replay result:');
  console.log(fs.readFileSync(reportPath, 'utf8'));
}

if (!suppliedOut) {
  const tempRoot = path.resolve(os.tmpdir());
  const resolvedOut = path.resolve(outDir);
  if (resolvedOut.startsWith(`${tempRoot}${path.sep}form-recorded-backtest-`)) {
    fs.rmSync(resolvedOut, { recursive: true, force: true });
  }
}

process.exitCode = replay.status ?? 1;
