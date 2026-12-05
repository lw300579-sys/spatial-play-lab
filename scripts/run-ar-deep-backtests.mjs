import path from 'node:path';
import { spawnSync } from 'node:child_process';

const baseballRoot = path.resolve(process.cwd(), '../ARBaseballGame');
const vitest = path.join(baseballRoot, 'node_modules/.bin/vitest');
const result = spawnSync(
  vitest,
  ['run', '--config', 'scripts/deep-backtests/vitest.config.mjs', '--reporter=verbose'],
  { cwd: process.cwd(), encoding: 'utf8', stdio: 'inherit' },
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
