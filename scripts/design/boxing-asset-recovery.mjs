import assert from 'node:assert/strict';
import { createContext, runInContext } from 'node:vm';
import { createRequire } from 'node:module';
import { createHash, webcrypto } from 'node:crypto';
import { resolve } from 'node:path';

const root = resolve('.artifacts/ar-implementation/apps/boxing');
const require = createRequire(`${root}/package.json`);
const { build } = require('esbuild');
const sha256 = createHash('sha256').update(Buffer.from([0, 1])).digest('hex');
const { outputFiles: [bundle] } = await build({
  absWorkingDir: root, entryPoints: ['src/services/poseModel.ts'], bundle: true, write: false, format: 'cjs',
  define: { 'import.meta.env': JSON.stringify({ PROD: true, VITE_POSE_ASSET_ID: 'fixture', VITE_POSE_ASSET_SIZES: { 'model.task': 2, 'runtime.wasm': 2 }, VITE_POSE_ASSET_HASHES: { 'model.task': sha256, 'runtime.wasm': sha256 } }) },
});
const base = '/pose-runtime/fixture/';
const packed = bytes => new Response(new Uint8Array(bytes), { headers: { 'Content-Encoding': 'br' } });
const valid = () => packed([0, 1]);

for (const scenario of ['warm', 'missing', 'corrupt-packed', 'bad-hash', 'corrupt-raw', 'abort']) {
  const requests = [];
  const removed = [];
  const saved = [];
  const values = new Map([[`${base}runtime.wasm.br`, valid]]);
  if (scenario === 'warm' || scenario === 'abort') values.set(`${base}model.task.br`, valid);
  if (scenario === 'corrupt-packed' || scenario === 'corrupt-raw') values.set(`${base}model.task.br`, () => packed([0]));
  if (scenario === 'bad-hash') values.set(`${base}model.task.br`, () => packed([1, 0]));
  if (scenario === 'corrupt-raw') values.set(`${base}model.task`, () => new Response(new Uint8Array([0])));
  const cache = {
    match: async path => values.get(path)?.(),
    delete: async path => { removed.push(path); return values.delete(path); },
    put: async (path, response) => { saved.push(path); await response.arrayBuffer(); },
  };
  const fetch = async (path, options) => {
    requests.push([path, options.cache]);
    if (path.endsWith('.br')) return new Response(null, { status: 404 });
    if (scenario === 'corrupt-raw') assert.equal(options.cache, 'reload');
    return new Response(new Uint8Array([0, 1]));
  };
  const scope = { module: { exports: {} }, fetch, caches: { open: async () => cache }, location: { origin: 'https://test.invalid' }, crypto: webcrypto, AbortController, URL, Response, Blob, Uint8Array, ReadableStream, performance };
  runInContext(bundle.text, createContext(scope));
  const phases = [];
  const cancel = new AbortController();
  if (scenario === 'abort') cancel.abort();
  const tracking = scope.module.exports.withPoseAssets(Promise.resolve({ wasmBinaryPath: `${base}runtime.wasm` }), `${base}model.task`, async (_files, model) => {
    const bytes = model instanceof Uint8Array ? model : (await model.read()).value;
    assert.deepEqual([...bytes], [0, 1]);
    return true;
  }, progress => phases.push(progress), cancel.signal);
  if (scenario === 'abort') {
    await assert.rejects(tracking, { name: 'AbortError' });
    assert.deepEqual(requests, []);
  } else {
    assert.equal(await tracking, true);
    assert.equal(phases.at(-1).assetCache, scenario === 'warm' ? 'cache' : 'mixed');
    assert.equal(requests.length, scenario === 'missing' ? 2 : scenario === 'warm' ? 0 : 1);
    assert.equal(removed.length, scenario === 'corrupt-raw' ? 2 : ['corrupt-packed', 'bad-hash'].includes(scenario) ? 1 : 0);
    assert(!saved.some(path => path.endsWith('.br')));
  }
  console.log(`PASS ${scenario}`);
}
