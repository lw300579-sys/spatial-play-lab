import {readFile, writeFile, mkdir, readdir, lstat, realpath} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
export async function hashFile(file) {const digest=createHash('sha256');for await(const chunk of createReadStream(file))digest.update(chunk);return digest.digest('hex');}
export const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : stable(value)).digest('hex');
export function stable(value) {
  if (Array.isArray(value)) return '['+value.map(stable).join(',')+']';
  if (value && typeof value === 'object') return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
export const readJSON = async file => JSON.parse(await readFile(file,'utf8'));
export async function writeJSON(file,value) { await mkdir(path.dirname(file),{recursive:true}); await writeFile(file,JSON.stringify(value,null,2)+'\n'); }
export async function files(root) {
  const result=[];
  async function walk(dir) {
    for (const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))) {
      const file=path.join(dir,entry.name);
      if(entry.isSymbolicLink()) throw new Error(`Symlink not allowed in evidence/build tree: ${file}`);
      if(entry.isDirectory()) await walk(file); else if(entry.isFile()) result.push(file);
    }
  }
  await walk(root); return result;
}
export async function treeManifest(root) {
  const manifest={};for(const file of await files(root))manifest[path.relative(root,file).split(path.sep).join('/')]=hash(await readFile(file));
  return {sha256:hash(manifest),files:manifest};
}
export async function exists(file) {try{return await lstat(file);}catch(e){if(e.code==='ENOENT')return false;throw e;}}
export async function sourceManifest(root) {
  const manifest={};
  for(const folder of ['src','tests','public','scripts']) if(await exists(path.join(root,folder))) {
    for(const file of await files(path.join(root,folder))) manifest[path.relative(root,file).split(path.sep).join('/')]=hash(await readFile(file));
  }
  for(const entry of await readdir(root)) if(/^(package(?:-lock)?\.json|(?:vite|vitest|tsconfig).*\.(?:json|[cm]?[jt]s)|vercel\.json|index\.html)$/.test(entry)) {
    manifest[entry]=hash(await readFile(path.join(root,entry)));
  }
  if(!manifest['package.json']||!Object.keys(manifest).some(k=>k.startsWith('src/'))) throw new Error(`Not a game source root: ${root}`);
  const installed=path.join(root,'node_modules/.package-lock.json');
  const dependencies=await exists(installed)?hash(await readFile(installed)):null;
  const context={};
  for(const entry of await readdir(root))if(/^(?:(?:postcss|tailwind|eslint)\.config\.[cm]?[jt]s|\.gitignore|\.browserslistrc|PRIVACY\.md)$/.test(entry))context[entry]=hash(await readFile(path.join(root,entry)));
  // Preserve legacy approved source identities. Build-affecting root configs
  // are separately versioned/bound rather than rewriting a frozen checkpoint.
  return {sha256:hash({manifest,dependencies}),files:manifest,dependencies,context:{sha256:hash(context),files:context,scope:'declared root configs and test documents; not a complete Tailwind scan/environment closure'}};
}
export async function loadConfig(file='sports-lab/config.json') {
  const config=await readJSON(file);if(config.schemaVersion!==1)throw new Error('Unsupported config version');
  if(!config.apps || Object.keys(config.apps).sort().join(',')!=='baseball,boxing,tennis')throw new Error('Config must include exactly baseball, boxing and tennis');
  const base=path.dirname(path.resolve(file));
  for(const app of Object.values(config.apps)) app.root=path.resolve(base,app.root);
  for(const key of ['corpus','baseline','runs','policy'])config[key]=path.resolve(base,config[key]);
  config.configFile=path.resolve(file);return config;
}
export function safeId(id) {if(typeof id!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,100}$/.test(id)||id==='..')throw new Error(`Invalid identifier: ${id}`);return id;}
export async function within(root,relative) {
  const resolved=await realpath(path.resolve(root,relative));const base=await realpath(root);
  if(resolved!==base&&!resolved.startsWith(base+path.sep))throw new Error('Path escapes evidence directory');return resolved;
}
export const percentile=(values,p)=>values.length?[...values].sort((a,b)=>a-b)[Math.max(0,Math.ceil(values.length*p)-1)]:null;
