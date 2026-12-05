import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdir,readFile} from 'node:fs/promises';
import {startPreview} from './preview.mjs';
import {command} from '../lib/process.mjs';
import {writeJSON,sourceManifest,treeManifest,exists,files,hash} from '../lib/io.mjs';
import {fingerprintHarness} from '../lib/snapshot.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
const definitions=[
 ['browser-continuity.mjs','baseball',['bat-continuity','bat-tracking-loss']],
 ['browser-baseball-response.mjs','baseball',['bat-visible-response']],
 ['browser-contact.mjs','baseball',['pitch-contact']],
 ['browser-baseball-cue.mjs','baseball',['pitch-cue']],
 ['browser-tennis.mjs','tennis',['serve-intent']],
 ['browser-ball-visibility.mjs','tennis',['ball-visibility']],
 ['browser-tennis-tracking.mjs','tennis',['rally-tracking-pause']],
 ['browser-recovery.mjs','tennis',['racket-recovery']],
 ['browser-boxing.mjs','boxing',['shadow-exchange','trainer-punch']],
 ['browser-forward.mjs','boxing',['forward-punch']],
 ['browser-combo.mjs','boxing',['flowing-combination']],
];
export async function browserSuite(config,out) {
  if(await exists(path.join(out,'browser.json')))throw new Error('Browser evidence already exists; choose a new output directory');
  await mkdir(path.join(out,'video'),{recursive:true});const servers={},cases=[],sourceHashes={},sourceContexts={};
  const harnessSha256=await fingerprintHarness(path.resolve(directory,'..'));
  try{
    for(const [sport,{root}]of Object.entries(config.apps)){servers[sport]=await startPreview(sport,root,{cacheDir:path.join(out,'.cache',sport)});sourceHashes[sport]=servers[sport].fingerprint.sha256;sourceContexts[sport]=servers[sport].fingerprint.context.sha256;}
    const env={SPORTS_LAB_OUTPUT:out,BASEBALL_URL:servers.baseball.url,TENNIS_URL:servers.tennis.url,BOXING_URL:servers.boxing.url};
    for(const [file,sport,ids]of definitions){
      const log=path.join(out,file+'.log'),result=await command(process.execPath,[path.join(directory,'cases',file)],{env,timeoutMs:180000,log});
      for(const id of ids)cases.push({sport,id,status:result.passed?'PASS':'FAIL',durationMs:result.durationMs,log:path.basename(log),error:result.passed?null:(result.timedOut?'Browser case exceeded its 180-second deadline.\n':'')+result.output.slice(-4000)});
      console.log(`${sport}/${ids.join(', ')}: ${result.passed?'PASS':'FAIL'}`);
    }
    for(const [sport,{root}]of Object.entries(config.apps)){const current=await sourceManifest(root);if(current.sha256!==sourceHashes[sport]||current.context.sha256!==sourceContexts[sport])throw Error(`Source/configuration changed during browser suite: ${sport}`);}
  }finally{for(const server of Object.values(servers))await server.close();}
  const report={schemaVersion:1,kind:'desktop-browser-integration',createdAt:new Date().toISOString(),harnessSha256,sourceHashes,sourceContexts,cases};
  if(await fingerprintHarness(path.resolve(directory,'..'))!==harnessSha256)throw Error('Harness changed during browser suite; rerun with a stable harness');
  report.artifacts=[];for(const file of await files(out))if(/\.(log|png|webm|mp4)$/.test(file))report.artifacts.push({path:path.relative(out,file),sha256:hash(await readFile(file))});
  await writeJSON(path.join(out,'browser.json'),report);return report;
}
