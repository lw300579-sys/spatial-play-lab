import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSession,mergedDuration} from '../lib/schema.mjs';
import {score,wilson} from '../lib/metrics.mjs';
import {syntheticSessions} from '../lib/synthetic.mjs';
import {perturb,VARIANTS} from '../lib/perturb.mjs';
import {hash,stable,safeId} from '../lib/io.mjs';
const fixture=()=>structuredClone(syntheticSessions({cycles:1})[0]);
test('all engineered fixtures satisfy the session contract',()=>{for(const s of syntheticSessions())assert.equal(validateSession(s),s);});
for(const [name,mutate]of [
 ['NaN landmark',s=>s.frames[0].landmarks[0].x=NaN],
 ['missing landmarks',s=>delete s.frames[0].landmarks],
 ['wrong landmark count',s=>s.frames[0].landmarks.pop()],
 ['backwards time',s=>s.frames[2].atMs=-1],
 ['future camera timestamp',s=>s.frames[0].sampleAtMs=100],
 ['negative duration',s=>s.durationMs=-1],
 ['duplicate event ids',s=>s.annotations.events.push({...s.annotations.events[0]})],
 ['outside reviewed coverage',s=>s.annotations.reviewedWindows=[]],
 ['positive-negative overlap',s=>s.annotations.negativeWindows=[{startMs:600,endMs:800}]],
 ['anonymous review',s=>s.annotations.reviewer=''],
 ['synthetic holdout',s=>s.split='holdout'],
 ['path traversal id',s=>s.id='../escape'],
 ['unknown sport',s=>s.sport='unknown'],
 ['missing dimensions',s=>s.video.width=0],
 ['invalid source kind',s=>s.source.kind='real-trust-me'],
])test(`rejects ${name}`,()=>{const s=fixture();mutate(s);assert.throws(()=>validateSession(s));});
test('duplicate render timestamps are legal; source samples remain identified',()=>{const s=fixture();s.frames[2].sampleAtMs=s.frames[1].sampleAtMs;assert.doesNotThrow(()=>validateSession(s));});
test('one movement matches once; repeated scores count as extras',()=>{const s=fixture(),r=score(s,[{kind:'swing',atMs:700},{kind:'swing',atMs:710}]);assert.equal(r.metrics.tp,1);assert.equal(r.metrics.fp,1);assert.equal(r.metrics.recall,1);assert.equal(r.metrics.precision,.5);});
test('missed movement cannot be erased by zero predictions',()=>{const r=score(fixture(),[]);assert.equal(r.metrics.recall,0);assert.equal(r.metrics.precision,null);assert.equal(r.metrics.fn,1);});
test('unreviewed input never produces an accuracy score',()=>{const s=fixture();s.annotations.status='unreviewed';assert.equal(score(s,[]).metrics,null);});
test('unreviewed time outside coverage does not count as a negative',()=>{const s=fixture();s.annotations.reviewedWindows=[{startMs:550,endMs:1050}];s.annotations.negativeWindows=[];assert.equal(score(s,[{kind:'swing',atMs:100},{kind:'swing',atMs:700}]).metrics.fp,0);});
test('negative-only session does not invent 100% recall',()=>{const s=fixture();s.annotations.events=[];s.annotations.negativeWindows=[{startMs:0,endMs:s.durationMs}];const r=score(s,[]);assert.equal(r.metrics.recall,null);assert.equal(r.metrics.falsePositivesPerMinute,0);});
test('negative false positives are normalized by reviewed time',()=>{const s=fixture();s.annotations.events=[];s.annotations.negativeWindows=[{startMs:0,endMs:1000}];const r=score(s,[{kind:'swing',atMs:200}]);assert.equal(r.metrics.falsePositivesPerMinute,60);});
test('maximum matching handles overlapping windows without a greedy miss',()=>{const s=fixture();s.annotations.events=[{id:'wide',kind:'swing',startMs:600,endMs:950},{id:'narrow',kind:'swing',startMs:600,endMs:710}];const r=score(s,[{kind:'swing',atMs:700},{kind:'swing',atMs:900}]);assert.equal(r.metrics.tp,2);});
test('wrong hand never satisfies a labeled punch',()=>{const s=structuredClone(syntheticSessions({cycles:1}).find(s=>s.id==='synthetic-boxing-actions'));assert.equal(score(s,[{kind:'punch:right',atMs:700}]).metrics.tp,0);});
test('merged coverage does not double-count overlapping idle windows',()=>assert.equal(mergedDuration([{startMs:0,endMs:100},{startMs:50,endMs:200}]),200));
test('confidence interval makes a small perfect sample visibly uncertain',()=>{const ci=wilson(2,2);assert(ci[0]<.5);assert.equal(wilson(0,0),null);});
test('stress transforms are deterministic and never mutate original data',()=>{const s=fixture(),before=hash(s);for(const v of VARIANTS){assert.deepEqual(perturb(s,v,123),perturb(s,v,123));}assert.equal(hash(s),before);});
test('delay changes arrival time, not capture time or labels',()=>{const s=fixture(),r=perturb(s,{delayMs:80});assert.equal(r.frames[0].atMs,80);assert.equal(r.frames[0].sampleAtMs,0);assert.deepEqual(r.annotations,s.annotations);});
test('mirroring swaps anatomy, hand and expected side together',()=>{const s=syntheticSessions({cycles:1}).find(s=>s.id==='synthetic-boxing-actions'),r=perturb(s,{mirror:true});assert.equal(r.handedness,'left');assert.equal(r.annotations.events[0].kind,'punch:right');assert.equal(r.frames[0].landmarks[15].x,1-s.frames[0].landmarks[16].x);});
test('hashes are stable across object insertion order',()=>assert.equal(hash({b:2,a:1}),hash({a:1,b:2})));
test('partial review ignores other action classes without treating them as negatives',()=>{const s=syntheticSessions({cycles:1}).find(s=>s.id==='synthetic-boxing-actions');s.annotations.reviewedKinds=['punch:left'];s.annotations.events=s.annotations.events.filter(e=>e.kind==='punch:left');validateSession(s);const r=score(s,[{kind:'punch:left',atMs:700},{kind:'punch:right',atMs:710}]);assert.equal(r.metrics.tp,1);assert.equal(r.metrics.fp,0);});
test('labels for unreviewed classes are rejected',()=>{const s=fixture();s.annotations.reviewedKinds=['serve'];assert.throws(()=>validateSession(s));});
test('sparse tracked frames do not count long missing intervals as tracked',async()=>{const {trackingCoverage}=await import('../lib/metrics.mjs');const s=fixture();s.frames=[s.frames[0]];assert(trackingCoverage(s)<=200/s.durationMs);});
