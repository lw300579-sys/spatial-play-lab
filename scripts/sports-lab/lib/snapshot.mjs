import {mkdir,copyFile,symlink,readFile} from 'node:fs/promises';
import path from 'node:path';
import {sourceManifest,exists,writeJSON,readJSON,hash} from './io.mjs';
export async function snapshot(config,destination) {
  if(await exists(destination))throw new Error('Baseline already exists; create a new named snapshot instead of overwriting evidence.');
  await mkdir(destination,{recursive:true});const apps={};
  for(const [sport,{root}] of Object.entries(config.apps)) {
    const manifest=await sourceManifest(root),target=path.join(destination,sport);await mkdir(target,{recursive:true});
    for(const relative of Object.keys({...manifest.files,...manifest.context.files})){const dest=path.join(target,relative);await mkdir(path.dirname(dest),{recursive:true});await copyFile(path.join(root,relative),dest);}
    await symlink(path.join(root,'node_modules'),path.join(target,'node_modules'),'dir');
    const copied=await sourceManifest(target);if(copied.sha256!==manifest.sha256)throw new Error(`Source changed during snapshot: ${sport}`);
    apps[sport]={originalRoot:root,root:sport,...manifest};
  }
  const metadata={schemaVersion:1,createdAt:new Date().toISOString(),apps};await writeJSON(path.join(destination,'snapshot.json'),metadata);return metadata;
}
export async function verifySnapshot(directory) {
  const metadata=await readJSON(path.join(directory,'snapshot.json'));
  for(const [sport,app]of Object.entries(metadata.apps)){const current=await sourceManifest(path.join(directory,app.root));if(current.sha256!==app.sha256||app.context&&current.context.sha256!==app.context.sha256)throw new Error(`Baseline source or installed dependencies changed: ${sport}`);}
  return metadata;
}
export async function fingerprintHarness(directory) {
  const {treeManifest}=await import('./io.mjs');return (await treeManifest(directory)).sha256;
}
