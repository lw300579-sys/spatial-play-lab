import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdir,readFile} from 'node:fs/promises';
import {MUTATIONS} from './mutations.mjs';
import {startPreview} from './preview.mjs';
import {command} from '../lib/process.mjs';
import {sourceManifest,writeJSON,exists,hash,files} from '../lib/io.mjs';
import {fingerprintHarness,verifySnapshot} from '../lib/snapshot.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
export async function mutationSuite(config,out) {
  if(await exists(out))throw Error('Mutation output already exists; choose a new directory');
  await mkdir(out,{recursive:true});
  const baseline=await verifySnapshot(config.baseline);
  const result={schemaVersion:1,kind:'private-runtime-mutation-tests',createdAt:new Date().toISOString(),baselineId:hash(baseline),harnessSha256:await fingerprintHarness(path.resolve(directory,'..')),cases:[]};
  for(const m of MUTATIONS){
    const root=path.join(config.baseline,m.sport),before=await sourceManifest(root),row={id:m.id,sport:m.sport,scope:'real-controller-with-synthetic-input',sourceSha256:before.sha256};
    for(const mutated of [false,true]){
      const dest=path.join(out,m.id,mutated?'mutant':'control');await mkdir(path.join(dest,'video'),{recursive:true});let server;
      try{
        server=await startPreview(m.sport,root,{cacheDir:path.join(dest,'.cache'),mutation:mutated?m:undefined});
        const run=await command(process.execPath,[path.join(directory,'cases',m.test)],{env:{...m.env,SPORTS_LAB_OUTPUT:dest,[`${m.sport.toUpperCase()}_URL`]:server.url},log:path.join(dest,'run.log'),timeoutMs:120000});
        // An assertion failure alone is insufficient: require a clean control,
        // applied transform, and the expected behavioral assertion/timeout site.
        row[mutated?'mutant':'control']={passed:run.passed,timedOut:!!run.timedOut,exitCode:run.exitCode,applied:server.mutationState.applied,tail:run.output.slice(-3500)};
      } catch(e){row.error=String(e);}finally{await server?.close();}
    }
    const expected={
      'baseball-delayed-takeaway':/source-to-visible-response: .*exceeds/,
      'baseball-dropped-world-depth':/source-to-visible-response: .*exceeds/,
      'tennis-lateral-autoserve':/lateral-preparation-never-serves/,
      'tennis-opponent-autoserve':/opponent-waits-for-readiness/,
      'boxing-no-forward-recognition':/short-forward-jab-scores: no scored jab/,
    }[m.id];
    row.status=row.error||!row.control?.passed||!row.mutant?.applied||row.mutant.timedOut?'ERROR':row.mutant.passed?'SURVIVED':expected.test(row.mutant.tail)?'KILLED':'ERROR';
    if((await sourceManifest(root)).sha256!==before.sha256)throw Error('Frozen source changed during mutation test');
    result.cases.push(row);console.log(`${m.id}: ${row.status}`);
  }
  result.passed=result.cases.every(c=>c.status==='KILLED');
  if(await fingerprintHarness(path.resolve(directory,'..'))!==result.harnessSha256)throw Error('Harness changed during mutation tests; rerun with a stable harness');
  result.artifacts=[];for(const file of await files(out))if(/(?:\.log|browser-[^/]+\.json)$/.test(file))result.artifacts.push({path:path.relative(out,file),sha256:hash(await readFile(file))});
  await writeJSON(path.join(out,'mutations.json'),result);return result;
}
