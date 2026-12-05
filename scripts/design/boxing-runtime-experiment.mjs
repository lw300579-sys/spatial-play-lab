import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';

const dist = resolve(process.argv[2] ?? '.artifacts/jiku-dojo-r27/dist');
const versioned = join(dist, 'pose-runtime', readdirSync(join(dist, 'pose-runtime'))[0]);
const read = name => readFileSync(join(versioned, name));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const model = read('models/pose_landmarker_lite.task.br');

function sizeAt(bytes, offset) {
  let size = 0;
  for (let shift = 0; shift < 35; shift += 7) {
    const value = bytes[offset++];
    size |= (value & 127) << shift;
    if (value < 128) return [size, offset];
  }
  throw new Error('Unexpected WebAssembly section size');
}

function stripMetadata(bytes) {
  assert.equal(bytes.subarray(0, 8).toString('hex'), '0061736d01000000');
  const sections = [bytes.subarray(0, 8)];
  for (let offset = 8; offset < bytes.length;) {
    const [size, start] = sizeAt(bytes, offset + 1);
    const end = start + size;
    assert(end > offset && end <= bytes.length);
    if (bytes[offset] !== 0) sections.push(bytes.subarray(offset, end));
    offset = end;
  }
  return Buffer.concat(sections);
}

const variants = [];
for (const file of ['vision_wasm_internal.wasm', 'vision_wasm_nosimd_internal.wasm']) {
  const current = read(`wasm/${file}.br`);
  const bytes = brotliDecompressSync(current);
  assert(bytes.equals(read(`wasm/${file}`)));
  const stripped = stripMetadata(bytes);
  const before = await WebAssembly.compile(bytes);
  const after = await WebAssembly.compile(stripped);
  assert.deepEqual(WebAssembly.Module.imports(after), WebAssembly.Module.imports(before));
  assert.deepEqual(WebAssembly.Module.exports(after), WebAssembly.Module.exports(before));
  const packed = brotliCompressSync(stripped, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
  variants.push({ file, compressedBytes: current.length, strippedCompressedBytes: packed.length,
    savingsBytes: current.length - packed.length, modelAndRuntimeSecondsAt4_2Mbps: ((model.length + packed.length) * 8) / 4_200_000 });
}
console.log(JSON.stringify({ modelSha256: digest(brotliDecompressSync(model)), compressedModelBytes: model.length, variants }, null, 2));
