import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import {mkdtemp,mkdir,writeFile,symlink,rm,readFile} from 'node:fs/promises';
import {sourceManifest,treeManifest,writeJSON,hash,within,loadConfig} from '../lib/io.mjs';
import {snapshot,verifySnapshot,fingerprintHarness} from '../lib/snapshot.mjs';
import {verifyReleaseInputs,verifySeal,prepareRelease} from '../lib/release.mjs';
import {harnessRoot} from '../lib/run.mjs';
import {command} from '../lib/process.mjs';
async function fixture(t){
 const dir=await mkdtemp(path.join(os.tmpdir(),'sports-lab-test-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const config={apps:{},baseline:path.join(dir,'baseline'),corpus:path.join(dir,'corpus'),policy:path.join(dir,'policy.json')};await mkdir(config.corpus);
 for(const sport of ['baseball','tennis','boxing']){const root=path.join(dir,sport);config.apps[sport]={root,publicUrl:'https://example.invalid'};for(const sub of ['src','dist','node_modules','.vercel'])await mkdir(path.join(root,sub),{recursive:true});await writeJSON(path.join(root,'package.json'),{type:'module'});await writeJSON(path.join(root,'node_modules/.package-lock.json'),{version:1});await writeFile(path.join(root,'src/a.js'),'export const value=1;');await writeFile(path.join(root,'dist/index.html'),'<h1>test</h1>');await writeJSON(path.join(root,'.vercel/project.json'),{projectId:sport,orgId:'test'});await writeJSON(path.join(root,'vercel.json'),{headers:[]});}
 const policy=JSON.parse(await readFile(new URL('../../../sports-lab/policy.json',import.meta.url),'utf8'));await writeJSON(config.policy,policy);
 const baseline=await snapshot(config,config.baseline),candidate={};for(const [sport,{root}]of Object.entries(config.apps))candidate[sport]={source:await sourceManifest(root),dist:await treeManifest(path.join(root,'dist'))};
 const report={schemaVersion:1,id:'test-only',candidate,baselineId:hash(baseline),policySha256:hash(policy),harnessSha256:await fingerprintHarness(harnessRoot),corpusSha256:hash({}),rows:[],gate:{decision:'PASS'},evidence:{}};
 const reportFile=path.join(dir,'report.json');await writeJSON(reportFile,report);return {dir,config,report,reportFile};
}
test('baseline snapshots cannot overwrite prior evidence',async t=>{const f=await fixture(t);await assert.rejects(()=>snapshot(f.config,f.config.baseline),/already exists/);});
test('baseline mutation is detected',async t=>{const f=await fixture(t);await writeFile(path.join(f.config.baseline,'boxing/src/a.js'),'changed');await assert.rejects(()=>verifySnapshot(f.config.baseline),/changed/);});
test('installed dependency changes invalidate frozen baseline',async t=>{const f=await fixture(t);await writeJSON(path.join(f.config.apps.tennis.root,'node_modules/.package-lock.json'),{version:2});await assert.rejects(()=>verifySnapshot(f.config.baseline),/dependencies changed/);});
test('handwritten PASS cannot bypass missing evidence',async t=>{const f=await fixture(t);await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/Release BLOCKED/);});
test('source edits after testing are rejected',async t=>{const f=await fixture(t);await writeFile(path.join(f.config.apps.baseball.root,'src/a.js'),'changed');await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/source\/dependencies changed/);});
test('asset edits after testing are rejected',async t=>{const f=await fixture(t);await writeFile(path.join(f.config.apps.tennis.root,'dist/index.html'),'changed');await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/build changed/);});
test('new recordings after testing invalidate the corpus binding',async t=>{const f=await fixture(t);await writeJSON(path.join(f.config.corpus,'new.session.json'),{});await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/Corpus or annotations changed/);});
test('a policy edit cannot reuse old test evidence',async t=>{const f=await fixture(t);await writeJSON(f.config.policy,{schemaVersion:1});await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/Policy changed/);});
test('blocked release never creates a staging directory',async t=>{const f=await fixture(t),out=path.join(f.dir,'release');await assert.rejects(()=>prepareRelease(f.config,{reportFile:f.reportFile,destination:out}),/BLOCKED/);const {exists}=await import('../lib/io.mjs');assert.equal(await exists(out),false);});
test('symlinked build assets cannot escape into publication',async t=>{const f=await fixture(t);await symlink(path.join(f.dir,'report.json'),path.join(f.config.apps.baseball.root,'dist/private.json'));await assert.rejects(()=>treeManifest(path.join(f.config.apps.baseball.root,'dist')),/Symlink/);});
test('annotation media routes reject traversal outside the corpus',async t=>{const f=await fixture(t);await assert.rejects(()=>within(f.config.corpus,'../report.json'),/escapes/);});
test('command watchdog terminates a hung child',async()=>{const r=await command(process.execPath,['-e','setInterval(()=>{},1000)'],{timeoutMs:100});assert.equal(r.passed,false);assert.equal(r.timedOut,true);});
test('JSON stdout remains parseable when tools log progress to stderr',async()=>{const r=await command(process.execPath,['-e','console.error("progress");console.log(JSON.stringify({ok:true}))']);assert.deepEqual(JSON.parse(r.stdout),{ok:true});assert.match(r.stderr,/progress/);});
async function passingFixture(t){
 const f=await fixture(t),p=JSON.parse(await readFile(f.config.policy,'utf8')),r=f.report;
 const browser={artifactsVerified:true,createdAt:new Date().toISOString(),harnessSha256:r.harnessSha256,sourceHashes:{},sourceContexts:{},cases:[]},device=[],camera=[];
 for(const sport of p.sports){const sourceSha256=r.candidate[sport].source.sha256;
  browser.sourceHashes[sport]=sourceSha256;browser.sourceContexts[sport]=r.candidate[sport].source.context.sha256;browser.cases.push(...p.requiredBrowserCases[sport].map(id=>({sport,id,status:'PASS'})));
  camera.push({sport,sourceSha256,sourceContextSha256:r.candidate[sport].source.context.sha256,harnessSha256:r.harnessSha256,createdAt:new Date().toISOString(),artifactsVerified:true,passed:true});
  device.push({sport,kind:'physical-device',sourceSha256,distSha256:r.candidate[sport].dist.sha256,reviewer:'TEST FIXTURE ONLY',recordedAt:new Date().toISOString(),environment:{device:'simulated',os:'simulated',browser:'simulated'},artifacts:[{id:'fixture'}],artifactsVerified:true,durationMs:600000,frameP95Ms:30,cases:p.requiredDeviceCases.map(id=>({id,status:'PASS',observed:'TEST FIXTURE ONLY',artifactId:'fixture',atMs:100}))});
  for(let i=0;i<2;i++){const matches=p.requiredKinds[sport].flatMap(kind=>Array.from({length:10},(_,n)=>({expected:{id:`${kind}-${i}-${n}`,kind},observed:{kind,atMs:100},latencyMs:100})));r.rows.push({sport,sessionId:sport+i,sourceKind:'sensor-capture',sourceSha256:sport+i,split:'holdout',variant:'original',scope:sport==='tennis'?'projected-gesture-recorded-camera':'gesture-intent',trackingFraction:1,required:true,regressions:[],score:{status:'SCORED',matches,misses:[],extras:[],metrics:{expected:matches.length,tp:matches.length,fn:0,fp:0,detected:matches.length,negativeMs:60000,negativeFalsePositives:0,recall:1,precision:1,latencyP95Ms:100}}});}
 }
 const mutations={kind:'private-runtime-mutation-tests',baselineId:r.baselineId,harnessSha256:r.harnessSha256,createdAt:new Date().toISOString(),artifactsVerified:true,cases:p.requiredMutationCases.map(id=>({id,status:'KILLED',control:{passed:true},mutant:{passed:false,applied:1,timedOut:false}}))};
 r.evidence={browser,camera,device,mutations,build:{passed:true}};await writeJSON(f.reportFile,r);
 const destination=path.join(f.dir,'sealed');await prepareRelease(f.config,{reportFile:f.reportFile,destination});return {...f,destination,sealFile:path.join(destination,'seal.json')};
}
test('complete simulated evidence stages and verifies the exact three tested builds',async t=>{const f=await passingFixture(t),seal=await verifySeal(f.config,f.sealFile);assert.equal(Object.keys(seal.apps).length,3);});
test('sealed build mutation is rejected even with a recomputed staging hash',async t=>{const f=await passingFixture(t);await writeFile(path.join(f.destination,'baseball/.vercel/output/static/index.html'),'tampered');const seal=JSON.parse(await readFile(f.sealFile));seal.apps.baseball.stagingSha256=(await treeManifest(path.join(f.destination,'baseball/.vercel'))).sha256;await writeJSON(f.sealFile,seal);await assert.rejects(()=>verifySeal(f.config,f.sealFile),/differs from tested/);});
test('removing an app from a seal cannot bypass its checks',async t=>{const f=await passingFixture(t),seal=JSON.parse(await readFile(f.sealFile));delete seal.apps.boxing;await writeJSON(f.sealFile,seal);await assert.rejects(()=>verifySeal(f.config,f.sealFile),/exactly the configured/);});
test('changing the Vercel project after sealing is rejected',async t=>{const f=await passingFixture(t);await writeJSON(path.join(f.config.apps.tennis.root,'.vercel/project.json'),{projectId:'other',orgId:'test'});await assert.rejects(()=>verifySeal(f.config,f.sealFile),/target changed/);});
test('changing bound recording bytes after testing rejects publication',async t=>{const f=await passingFixture(t),p=path.join(f.dir,'recording.webm');await writeFile(p,'before');f.report.externalEvidence=[{path:p,sha256:hash('before')}];await writeJSON(f.reportFile,f.report);await writeFile(p,'after');await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/External evidence changed/);});
test('a root PostCSS config change cannot reuse source-only evidence',async t=>{const f=await passingFixture(t);await writeFile(path.join(f.config.apps.boxing.root,'postcss.config.js'),'export default {plugins:{}}');await assert.rejects(()=>verifyReleaseInputs(f.config,f.reportFile),/root build configuration changed/);});
