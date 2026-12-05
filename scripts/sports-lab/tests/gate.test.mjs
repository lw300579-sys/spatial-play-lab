import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {evaluateGate,regressions,validatePolicy} from '../lib/gate.mjs';
const policy=JSON.parse(await readFile(new URL('../../../sports-lab/policy.json',import.meta.url),'utf8')); 
function ready(){
 const report={baselineId:'baseline',harnessSha256:'h',candidate:{},rows:[]},browser={artifactsVerified:true,createdAt:new Date().toISOString(),harnessSha256:'h',sourceHashes:{},cases:[]},device=[];
 for(const sport of policy.sports){
  report.candidate[sport]={source:{sha256:sport},dist:{sha256:sport+'dist'}};browser.sourceHashes[sport]=sport;
  for(const id of policy.requiredBrowserCases[sport])browser.cases.push({sport,id,status:'PASS'});
  for(let i=0;i<2;i++) {
   const matches=policy.requiredKinds[sport].flatMap(kind=>Array.from({length:10},(_,j)=>({expected:{id:`${kind}-${i}-${j}`,kind},observed:{kind,atMs:100},latencyMs:100})));
   report.rows.push({sport,sessionId:sport+i,sourceKind:'sensor-capture',sourceSha256:sport+i,scope:sport==='tennis'?'projected-gesture-recorded-camera':'gesture-intent',split:'holdout',variant:'original',required:true,trackingFraction:1,regressions:[],score:{status:'SCORED',matches,misses:[],extras:[],metrics:{expected:matches.length,tp:matches.length,fn:0,fp:0,detected:matches.length,negativeMs:60000,negativeFalsePositives:0,recall:1,precision:1,latencyP95Ms:100}}});
  }
  device.push({sport,kind:'physical-device',sourceSha256:sport,distSha256:sport+'dist',reviewer:'tester',recordedAt:new Date().toISOString(),environment:{device:'phone',os:'OS',browser:'browser'},artifacts:[{id:'video',path:'capture.mp4',sha256:'a'.repeat(64)}],artifactsVerified:true,durationMs:600000,frameP95Ms:30,cases:policy.requiredDeviceCases.map(id=>({id,status:'PASS',observed:'Observed on device',artifactId:'video',atMs:100}))});
 }
 const mutations={kind:'private-runtime-mutation-tests',baselineId:report.baselineId,harnessSha256:'h',createdAt:new Date().toISOString(),artifactsVerified:true,cases:policy.requiredMutationCases.map(id=>({id,status:'KILLED',control:{passed:true},mutant:{passed:false,applied:1,timedOut:false}}))};
 return {report,evidence:{build:{passed:true},browser,device,mutations,camera:policy.sports.map(sport=>({sport,sourceSha256:sport,passed:true,harnessSha256:'h',artifactsVerified:true,createdAt:new Date().toISOString()}))}};
}
test('fully bound, sufficient evidence can pass',()=>{const {report,evidence}=ready();assert.equal(evaluateGate(report,policy,evidence).decision,'PASS');});
test('missing known-bug sensitivity evidence blocks release',()=>{const {report,evidence}=ready();delete evidence.mutations;assert(evaluateGate(report,policy,evidence).blockers.some(b=>b.code==='MUTATION_BINDING'));});
for(const [name,mutate]of [['survived',c=>{c.status='SURVIVED';c.mutant.passed=true;}],['unapplied',c=>c.mutant.applied=0],['crashed control',c=>c.control.passed=false],['hung mutant',c=>c.mutant.timedOut=true]])test(`mutation ${name} never counts as sensitivity`,()=>{const {report,evidence}=ready();mutate(evidence.mutations.cases[0]);assert(evaluateGate(report,policy,evidence).failures.some(b=>b.code==='MUTATION_CASE'));});
test('absence of physical evidence blocks rather than passes',()=>{const {report,evidence}=ready();delete evidence.device;const r=evaluateGate(report,policy,evidence);assert.equal(r.decision,'BLOCKED');assert(r.blockers.some(b=>b.code==='DEVICE'));});
for(const kind of ['synthetic','screen-recording-proxy'])test(`${kind} cannot satisfy real holdout coverage`,()=>{const {report,evidence}=ready();report.rows.forEach(r=>r.sourceKind=kind);assert.equal(evaluateGate(report,policy,evidence).decision,'BLOCKED');});
test('same original recording cannot masquerade as multiple independent sessions',()=>{const {report,evidence}=ready();report.rows.forEach(r=>r.sourceSha256='same');assert(evaluateGate(report,policy,evidence).blockers.some(b=>b.code==='REAL_HOLDOUT'));});
test('missing action class blocks even when aggregate score is perfect',()=>{const {report,evidence}=ready();for(const r of report.rows.filter(r=>r.sport==='boxing'))r.score.matches=r.score.matches.filter(m=>m.expected.kind!=='defense:duck');assert(evaluateGate(report,policy,evidence).blockers.some(b=>b.code==='ACTION_COVERAGE'));});
for(const [name,mutate,code]of [
 ['stale browser',x=>x.evidence.browser.sourceHashes.baseball='old','BROWSER_BINDING'],
 ['different harness',x=>x.evidence.browser.harnessSha256='old','BROWSER_BINDING'],
 ['stale device',x=>x.evidence.device[0].sourceSha256='old','DEVICE_BINDING'],
 ['old recording',x=>x.evidence.device[0].recordedAt='2020-01-01','DEVICE_AGE'],
 ['future recording',x=>x.evidence.device[0].recordedAt='2099-01-01','DEVICE_AGE'],
 ['unverified recording',x=>x.evidence.device[0].artifactsVerified=false,'DEVICE_PROVENANCE'],
 ['no production build',x=>x.evidence.build.passed=false,'BUILD'],
 ['short thermal run',x=>x.evidence.device[0].durationMs=1000,'DEVICE_DURATION'],
])test(`${name} blocks release`,()=>{const x=ready();mutate(x);const r=evaluateGate(x.report,policy,x.evidence);assert.equal(r.decision,'BLOCKED');assert(r.blockers.some(b=>b.code===code));});
test('a failed device observation fails the release',()=>{const x=ready();x.evidence.device[0].cases[0].status='FAIL';assert.equal(evaluateGate(x.report,policy,x.evidence).decision,'FAIL');});
test('a browser regression fails even with perfect detector metrics',()=>{const x=ready();x.evidence.browser.cases[0].status='FAIL';assert.equal(evaluateGate(x.report,policy,x.evidence).decision,'FAIL');});
test('case-level regression cannot be averaged away',()=>{const x=ready();x.report.rows[0].regressions=['lost previously recognized swing'];assert.equal(evaluateGate(x.report,policy,x.evidence).decision,'FAIL');});
test('observational extreme stress is reported without claiming recognition guarantees',()=>{const x=ready();x.report.rows.push({...structuredClone(x.report.rows[0]),variant:'severe-occlusion',required:false,regressions:['lost swing']});assert.equal(evaluateGate(x.report,policy,x.evidence).decision,'PASS');});
test('replay crashes fail closed even in observational scenarios',()=>{const x=ready();x.report.rows[0].required=false;x.report.rows[0].error='crashed';assert.equal(evaluateGate(x.report,policy,x.evidence).decision,'FAIL');});
test('event identity catches offsetting a new miss with a different new success',()=>{const a={metrics:{recall:1,fp:0,latencyP95Ms:100},matches:[{expected:{id:'a'}}]},b={metrics:{recall:1,fp:0,latencyP95Ms:100},matches:[{expected:{id:'b'}}]};assert(regressions(a,b,policy).some(x=>x.includes('a')));});
for(const key of ['minRecall','maxLatencyRegressionMs','minDeviceSessionMs'])test(`invalid ${key} policy is rejected`,()=>{assert.throws(()=>validatePolicy({...policy,[key]:NaN}));});
test('nominal tennis camera cannot establish physical recognition accuracy',()=>{const x=ready();x.report.rows.filter(r=>r.sport==='tennis').forEach(r=>r.scope='projected-gesture-nominal-camera');assert(evaluateGate(x.report,policy,x.evidence).blockers.some(b=>b.code==='REAL_HOLDOUT'));});
test('partial-class negative review cannot satisfy all-action idle coverage',()=>{const x=ready();x.report.rows.filter(r=>r.sport==='boxing').forEach(r=>r.reviewedKinds=['defense:duck']);assert(evaluateGate(x.report,policy,x.evidence).blockers.some(b=>b.code==='NEGATIVE_COVERAGE'));});
test('lost tracking fails even when the few recognized actions are perfect',()=>{const x=ready();x.report.rows[0].trackingFraction=.1;assert(evaluateGate(x.report,policy,x.evidence).failures.some(b=>b.code==='TRACKING_COVERAGE'));});
test('camera artifacts and harness must match the current run',()=>{const x=ready();x.evidence.camera[0].harnessSha256='old';assert(evaluateGate(x.report,policy,x.evidence).blockers.some(b=>b.code==='CAMERA_PIPELINE'));});
test('device observations must reference an actual recording artifact',()=>{const x=ready();x.evidence.device[0].cases[0].artifactId='missing';assert(evaluateGate(x.report,policy,x.evidence).failures.some(b=>b.code==='DEVICE_CASE'));});
test('a reviewed real regression fixture cannot bless an existing missed action',()=>{const x=ready();x.report.rows[0].split='regression';x.report.rows[0].score.metrics.fn=1;assert(evaluateGate(x.report,policy,x.evidence).failures.some(b=>b.code==='CONTRACT'));});
