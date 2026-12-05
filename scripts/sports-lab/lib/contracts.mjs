import path from 'node:path';
import {mkdir} from 'node:fs/promises';
import {syntheticSessions} from './synthetic.mjs';
import {replay} from './adapters.mjs';
import {score} from './metrics.mjs';
import {sourceManifest,writeJSON,exists,hash} from './io.mjs';
import {verifySnapshot,fingerprintHarness} from './snapshot.mjs';
export function runtimeContractFixtures() {
  const base=syntheticSessions({cycles:2}),get=sport=>structuredClone(base.find(s=>s.id===`synthetic-${sport}-actions`));
  const elbow=get('tennis');elbow.id='contract-tennis-optional-elbow';
  for(const f of elbow.frames){f.landmarks[14].visibility=0;f.landmarks[11].visibility=0;}
  const confidence=get('tennis');confidence.id='contract-tennis-confidence-035';
  for(const f of confidence.frames)for(const i of [12,16])f.landmarks[i].visibility=.36;
  const wrist=get('tennis');wrist.id='contract-tennis-invisible-playing-hand';
  for(const f of wrist.frames)f.landmarks[16].visibility=.1;
  wrist.annotations.events=[];wrist.annotations.negativeWindows=[{startMs:0,endMs:wrist.durationMs}];
  const shoulder=get('baseball');shoulder.id='contract-baseball-one-shoulder';
  for(const f of shoulder.frames)if(f.atMs>350){f.landmarks[11].visibility=0;for(const i of [12,15,16])f.landmarks[i].x+=.025;}
  const depth=get('baseball');depth.id='contract-baseball-world-depth';
  for(const f of depth.frames){const local=f.sampleAtMs%2000,amount=local>1000?Math.max(0,1-(local-1000)/250):Math.max(0,Math.min(1,(local-600)/200));
    f.landmarks[15].x=.62;f.landmarks[16].x=.632;
    f.worldLandmarks=f.landmarks.map(p=>({...p,z:0}));f.worldLandmarks[15].z=f.worldLandmarks[16].z=-.30*amount;
  }
  return [elbow,confidence,wrist,shoulder,depth];
}
export async function runtimeContracts(config,out) {
  if(await exists(out))throw Error('Contract output exists; choose a new directory');await mkdir(out,{recursive:true});
  const baseline=await verifySnapshot(config.baseline),harnessRoot=path.resolve(import.meta.dirname,'..'),sources={};
  for(const [sport,app]of Object.entries(config.apps))sources[sport]=(await sourceManifest(app.root)).sha256;
  const report={kind:'adapter-runtime-input-contracts',createdAt:new Date().toISOString(),baselineId:hash(baseline),harnessSha256:await fingerprintHarness(harnessRoot),sources,cases:[],scope:'actual imported detector modules with runtime-compatible input semantics; full controller parity is not established'};
  for(const s of runtimeContractFixtures()){
    const row={id:s.id,sport:s.sport};
    for(const [label,root]of [['baseline',path.join(config.baseline,s.sport)],['candidate',config.apps[s.sport].root]]){
      const r=await replay(s,root);row[label]=score(s,r.events).metrics;
    }
    row.passed=[row.baseline,row.candidate].every(m=>m.fn===0&&m.fp===0);report.cases.push(row);console.log(`${s.id}: ${row.passed?'PASS':'FAIL'}`);
  }
  for(const [sport,app]of Object.entries(config.apps))if((await sourceManifest(app.root)).sha256!==sources[sport])throw Error('Source changed during runtime input contracts');
  if(await fingerprintHarness(harnessRoot)!==report.harnessSha256)throw Error('Harness changed during runtime input contracts');
  report.passed=report.cases.every(c=>c.passed);await writeJSON(path.join(out,'contracts.json'),report);return report;
}
