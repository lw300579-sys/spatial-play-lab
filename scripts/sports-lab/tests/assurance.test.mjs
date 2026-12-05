import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import {syntheticSessions} from '../lib/synthetic.mjs';
import {trackingSummary,score} from '../lib/metrics.mjs';
import {perturb,VARIANTS} from '../lib/perturb.mjs';
import {cameraInputPlan} from '../lib/camera-input.mjs';
import {regressions} from '../lib/gate.mjs';
import {validateSession} from '../lib/schema.mjs';
import {MUTATIONS,mutationTransform} from '../browser/mutations.mjs';
import {gestureProbe} from '../lib/explore.mjs';
import {approvedTargets} from '../lib/live-approved.mjs';
register('../loader.mjs',import.meta.url);
const {replay}=await import('../lib/adapters.mjs');
const fixtures=syntheticSessions({cycles:1});
const fixture=sport=>structuredClone(fixtures.find(s=>s.id===`synthetic-${sport}-actions`));
test('input coverage rejects a visible head with missing tennis playing wrist',()=>{
  const s=fixture('tennis');for(const f of s.frames)f.landmarks[16].visibility=.1;
  assert.equal(trackingSummary(s).fraction,0);assert.equal(trackingSummary(s).longestOutageMs,s.durationMs);
});
test('tennis elbow occlusion and .35-confidence wrist remain usable',()=>{
  const s=fixture('tennis');for(const f of s.frames){f.landmarks[14].visibility=0;f.landmarks[16].visibility=.36;}
  assert.equal(trackingSummary(s).fraction,1);
});
test('boxing reports each hand and defense separately',()=>{
  const s=fixture('boxing');for(const f of s.frames)f.landmarks[15].visibility=0;
  const r=trackingSummary(s);assert.equal(r.fraction,0);assert.equal(r.channels['punch:left'],0);assert.equal(r.channels['punch:right'],1);assert.equal(r.channels.defense,1);
});
test('partial punch review does not require the other hand',()=>{
  const s=fixture('boxing');s.annotations.reviewedKinds=['punch:right'];for(const f of s.frames)f.landmarks[15].visibility=0;
  assert.equal(trackingSummary(s).fraction,1);
});
test('baseball body cache expires when both shoulders disappear',()=>{
  const s=fixture('baseball');s.frames=s.frames.slice(0,2);s.frames[1].atMs=s.frames[1].sampleAtMs=100;
  s.frames[1].landmarks[11].visibility=s.frames[1].landmarks[12].visibility=0;
  const r=trackingSummary(s);assert.equal(r.usableMs,280);assert.equal(r.longestOutageMs,s.durationMs-280);
});
test('unknown intervals are excluded from reviewed coverage',()=>{
  const s=fixture('tennis');s.annotations.reviewedWindows=[{startMs:500,endMs:1000}];
  for(const f of s.frames)if(f.atMs<400||f.atMs>1100)f.landmarks=null;
  const r=trackingSummary(s);assert.equal(r.durationMs,500);assert.equal(r.fraction,1);
});
test('render phase changes observation scheduling without changing source clocks',async()=>{
  const s=fixture('tennis');s.durationMs=300;s.frames=[{...s.frames[0],atMs:10,sampleAtMs:5}];
  const adapterFactory=async()=>({scope:'clock-test',update:()=>[]});
  const a=await replay(s,null,{adapterFactory,trace:true}),b=await replay(s,null,{adapterFactory,trace:true,renderPhaseMs:1000/120});
  assert.notEqual(a.timeline[0].renderAtMs,b.timeline[0].renderAtMs);
  assert(a.timeline.every(f=>f.arrivalAtMs===10&&f.sampleAtMs===5));
  assert(a.timeline.find(f=>f.renderAtMs>200).usable,'tennis observations last longer than the old blanket 180 ms cutoff');
  assert.equal(a.timeline.at(-1).usable,false);
});
test('invalid render schedules fail instead of hanging',async()=>{
  for(const opts of [{renderHz:0},{renderHz:Infinity},{renderPhaseMs:-1},{renderPhaseMs:20}])await assert.rejects(replay(fixture('baseball'),null,opts),/Invalid render schedule/);
});
test('world mirroring is an involution with consistent anatomy and metric origin',()=>{
  const s=fixture('baseball');for(const f of s.frames)f.worldLandmarks=f.landmarks.map(p=>({...p,x:p.x-.5}));
  const r=perturb(s,{mirror:true});assert.equal(r.frames[0].worldLandmarks[15].x,-s.frames[0].worldLandmarks[16].x);
  const twice=perturb(r,{mirror:true});for(const [i,p]of twice.frames[0].worldLandmarks.entries())assert(Math.abs(p.x-s.frames[0].worldLandmarks[i].x)<1e-12);
});
test('all timing transforms preserve valid arrival order and never invent future samples',()=>{
  for(const variant of VARIANTS)assert.doesNotThrow(()=>validateSession(perturb(fixture('boxing'),variant,42)),variant.id);
  const burst=perturb(fixture('boxing'),{deliveryBurstMs:120});assert(burst.frames.some((f,i)=>i>0&&f.atMs===burst.frames[i-1].atMs));
  const late=perturb(fixture('boxing'),{lateEvery:7,lateMs:150});assert(late.frames.some((f,i)=>i>0&&f.sampleAtMs<late.frames[i-1].sampleAtMs));
});
test('one delayed action fails even when aggregate p95 hides it',()=>{
  const s=fixture('baseball');s.annotations.events=Array.from({length:25},(_,i)=>({id:`e${i}`,kind:'swing',startMs:0,endMs:1000}));
  const before=score(s,Array.from({length:25},()=>({kind:'swing',atMs:100}))),after=structuredClone(before);
  after.matches[0].latencyMs=200;
  assert(regressions(before,after,{maxRecallRegression:0,maxExtraFalsePositives:0,maxLatencyRegressionMs:25}).some(s=>s.includes('individual event delayed')));
});
test('native camera replay keeps 60 Hz unless a labeled experiment requests reduction',()=>{
  const p={streams:[{codec_type:'video',width:1920,height:1080,avg_frame_rate:'60000/1001',r_frame_rate:'60000/1001'}]};
  const a=cameraInputPlan(p);assert.equal(a.output.fps,60000/1001);assert.equal(a.output.longEdge,null);assert(!a.filters.includes('448'));assert(a.limitation.includes('variable-frame-rate'));
  const b=cameraInputPlan(p,{fps:15,longEdge:640});assert.equal(b.output.fps,15);assert.equal(b.output.longEdge,640);
  assert.throws(()=>cameraInputPlan(p,{fps:0}));assert.throws(()=>cameraInputPlan(p,{longEdge:0}));
});
test('mutation cannot silently pass when its source anchor drifts',()=>{
  for(const m of MUTATIONS){assert.equal(mutationTransform(m,'unrelated','/src/other.ts'),null);assert.throws(()=>mutationTransform(m,'changed',m.file));assert.throws(()=>mutationTransform(m,m.anchor+m.anchor,m.file));assert.equal(mutationTransform(m,m.anchor,m.file),m.replacement);}
});
test('response probes alter stroke duration without shortening preparation',()=>{
  const s=fixture('baseball'),fast=gestureProbe(s,{strokeMs:100,amplitude:.5});
  assert.equal(fast.durationMs,s.durationMs-100);assert.equal(fast.annotations.events[0].startMs,600);
  const start=fast.frames.find(f=>f.sampleAtMs===600),end=fast.frames.find(f=>f.sampleAtMs===700);
  assert(Math.abs(start.landmarks[16].x-s.frames[0].landmarks[16].x)<1e-10);
  assert(Math.abs(end.landmarks[16].x-(s.frames[0].landmarks[16].x-.12))<1e-10);
  for(const sport of ['baseball','tennis','boxing'])for(const strokeMs of [100,150,200,300,450])assert.doesNotThrow(()=>validateSession(gestureProbe(fixture(sport),{strokeMs})));
});
test('approved target inventory includes both baseball projects and the second boxing alias',()=>{
  const config={apps:{baseball:{publicUrl:'https://baseball.example/'},tennis:{publicUrl:'https://tennis.example/'},boxing:{publicUrl:'https://boxing-other.example/'}}};
  const approval={deployments:[{app:'baseball',url:'https://baseball.example/'},{app:'baseball-phone',url:'https://baseball-phone.example/'},{app:'tennis',url:'https://tennis.example/'},{app:'boxing',url:'https://boxing.example/#dojo'}]};
  const targets=approvedTargets(approval,config);assert.equal(targets.length,5);assert.equal(targets.filter(t=>t.sport==='baseball').length,2);assert.equal(targets.filter(t=>t.sport==='boxing').length,2);assert(targets.every(t=>!t.url.includes('#')));
});
