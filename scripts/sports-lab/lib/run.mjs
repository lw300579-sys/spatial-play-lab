import path from 'node:path';
import {readFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {files,readJSON,writeJSON,hash,sourceManifest,treeManifest,exists,safeId,within} from './io.mjs';
import {verifySnapshot,fingerprintHarness} from './snapshot.mjs';
import {validateSession,KINDS} from './schema.mjs';
import {syntheticSessions} from './synthetic.mjs';
import {replay} from './adapters.mjs';
import {VARIANTS,perturb,repeatSession} from './perturb.mjs';
import {score,trackingSummary} from './metrics.mjs';
import {evaluateGate,regressions,validatePolicy} from './gate.mjs';
import {writeReports} from './report.mjs';
import {command} from './process.mjs';
export const harnessRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function run(config,{id,seed=20261012,seeds=3,build=false,browserFile,deviceFile,cameraDirectory,mutationFile,soak=false}={}) {
  id=safeId(id||new Date().toISOString().replace(/[:.]/g,'-'));
  const out=path.join(config.runs,id);if(await exists(out))throw new Error('Run already exists; use a new run id.');await mkdir(out,{recursive:true});
  const baseline=await verifySnapshot(config.baseline),policy=validatePolicy(await readJSON(config.policy));
  const sessions=syntheticSessions({cycles:6});const corpus={};
  if(await exists(config.corpus))for(const file of await files(config.corpus))if(file.endsWith('.session.json')){const s=validateSession(await readJSON(file));sessions.push(s);corpus[path.relative(config.corpus,file)]=hash(await readFile(file));}
  if(new Set(sessions.map(s=>s.id)).size!==sessions.length)throw new Error('Duplicate session ids in corpus');
  // A single recording must not leak into both tuning and held-out sets.
  const splits=new Map();for(const s of sessions)if(s.source.sha256){const old=splits.get(s.source.sha256);if(old&&old!==s.split)throw new Error(`Same source appears in multiple splits: ${s.id}`);splits.set(s.source.sha256,s.split);}
  const candidate={};for(const [sport,{root}]of Object.entries(config.apps))candidate[sport]={root,source:await sourceManifest(root),dist:await exists(path.join(root,'dist'))?await treeManifest(path.join(root,'dist')):null};
  const report={schemaVersion:1,id,createdAt:new Date().toISOString(),seed,seeds,soak,baselineId:hash(baseline),baselinePath:config.baseline,candidate,corpus,corpusSha256:hash(corpus),policySha256:hash(policy),harnessSha256:await fingerprintHarness(harnessRoot),rows:[],evidence:{}};
  for(const s of sessions)for(const variant of [...VARIANTS,...(soak&&s.source.kind==='synthetic'&&(/-actions$|-idle$/.test(s.id))?[{id:'soak-600s',repeatMs:600000,required:true}]:[])])for(let n=0;n<((variant.jitter||variant.drop)?seeds:1);n++) {
    const v=variant.repeatMs?repeatSession(s,variant.repeatMs):perturb(s,variant,seed+n),tracking=trackingSummary(v),row={sport:s.sport,sessionId:s.id,sourceKind:s.source.kind,sourceSha256:s.source.sha256||null,split:s.split,tags:s.tags||[],handedness:v.handedness,reviewedKinds:s.annotations.reviewedKinds||KINDS[s.sport],trackingFraction:tracking.fraction,tracking,variant:variant.id,seed:seed+n,required:variant.required,regressions:[]};
    try {
      const inputHash=variant.id==='original'?hash(v):null;
      const options={renderHz:variant.renderHz||60,renderPhaseMs:variant.renderPhaseMs||0};
      const before=await replay(v,path.join(config.baseline,s.sport),options),after=await replay(v,config.apps[s.sport].root,options);
      row.scope=after.scope;row.baselineScore=score(v,before.events);row.score=score(v,after.events);row.regressions=regressions(row.baselineScore,row.score,policy);
      row.eventDigest=hash(after.events);if(inputHash&&hash(v)!==inputHash)throw new Error('Adapter mutated recorded input');
      // Determinism check on unperturbed input. No Math.random/time-dependent detector can silently enter the benchmark.
      if(variant.id==='original'){const repeated=await replay(v,config.apps[s.sport].root,options);if(hash(repeated.events)!==row.eventDigest)throw new Error('Non-deterministic replay');}
    }catch(error){row.error=String(error);}
    report.rows.push(row);
  }
  console.log(`Replayed ${report.rows.length} baseline/candidate pairs across ${sessions.length} sessions.`);
  if(build) {
    const results=[];
    for(const [sport,{root}]of Object.entries(config.apps)) {
      const result=await command('npm',['run','build'],{cwd:root,log:path.join(out,`build-${sport}.log`)});
      if(result.passed&&sport==='boxing'){const tests=await command('npm',['test'],{cwd:root,log:path.join(out,'test-boxing.log')});result.passed=tests.passed;}
      results.push({sport,passed:result.passed,exitCode:result.exitCode});console.log(`${sport} production build: ${result.passed?'PASS':'FAIL'}`);
      candidate[sport].dist=await exists(path.join(root,'dist'))?await treeManifest(path.join(root,'dist')):null;
    }
    report.evidence.build={passed:results.every(r=>r.passed),results};
  }
  report.externalEvidence=[];
  const bindArtifacts=async (e,file)=>{e.artifactsVerified=Array.isArray(e.artifacts)&&e.artifacts.length>0;for(const a of e.artifacts||[])try{const p=await within(path.dirname(file),a.path),digest=hash(await readFile(p));if(digest!==a.sha256)e.artifactsVerified=false;report.externalEvidence.push({path:p,sha256:digest});}catch{e.artifactsVerified=false;}return e;};
  if(browserFile){report.evidence.browser=await bindArtifacts(await readJSON(browserFile),browserFile);report.externalEvidence.push({path:path.resolve(browserFile),sha256:hash(await readFile(browserFile))});}
  if(mutationFile){report.evidence.mutations=await bindArtifacts(await readJSON(mutationFile),mutationFile);report.externalEvidence.push({path:path.resolve(mutationFile),sha256:hash(await readFile(mutationFile))});}
  if(cameraDirectory){report.evidence.camera=[];for(const file of await files(cameraDirectory))if(path.basename(file)==='camera-pipeline.json'){report.evidence.camera.push(await bindArtifacts(await readJSON(file),file));report.externalEvidence.push({path:path.resolve(file),sha256:hash(await readFile(file))});}}
  if(deviceFile) {
    report.externalEvidence.push({path:path.resolve(deviceFile),sha256:hash(await readFile(deviceFile))});
    const items=await readJSON(deviceFile);if(!Array.isArray(items))throw new Error('Device evidence must be an array');
    for(const item of items){item.artifactsVerified=Array.isArray(item.artifacts)&&item.artifacts.length>0;for(const artifact of item.artifacts||[]){const {within}=await import('./io.mjs');try{const file=await within(path.dirname(deviceFile),artifact.path);const digest=hash(await readFile(file));if(digest!==artifact.sha256)item.artifactsVerified=false;report.externalEvidence.push({path:file,sha256:digest});}catch{item.artifactsVerified=false;}}}
    report.evidence.device=items;
  }
  for(const [sport,{root}]of Object.entries(config.apps)){const current=await sourceManifest(root);if(current.sha256!==candidate[sport].source.sha256||current.context.sha256!==candidate[sport].source.context.sha256)throw new Error(`Source/configuration changed while testing ${sport}; discard this run.`);}
  if(await fingerprintHarness(harnessRoot)!==report.harnessSha256)throw Error('Test harness changed during run; discard this evidence');
  report.gate=evaluateGate(report,policy,report.evidence);
  await writeJSON(path.join(out,'report.json'),report);await writeReports(out,report);
  const template=policy.sports.map(sport=>({kind:'physical-device',sport,sourceSha256:candidate[sport].source.sha256,distSha256:candidate[sport].dist?.sha256||null,reviewer:null,recordedAt:null,environment:{device:null,os:null,browser:null,lighting:null},durationMs:null,frameP95Ms:null,artifacts:[],cases:policy.requiredDeviceCases.map(id=>({id,status:'PENDING',observed:null,artifactId:null,atMs:null}))}));
  await writeJSON(path.join(out,'evidence-template.json'),template);
  console.log(`${report.gate.decision}: ${report.gate.failures.length} failures, ${report.gate.blockers.length} evidence blockers.\nReport: ${path.join(out,'index.html')}`);
  return {out,report};
}
