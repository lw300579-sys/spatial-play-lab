import {percentile} from './io.mjs';
import {mergedDuration} from './schema.mjs';
import {INPUT_FRESH_MS,inputChannels,usableJoint} from './input.mjs';
const inside=(t,windows)=>windows.some(w=>t>=w.startMs&&t<=w.endMs);
export function wilson(success,total,z=1.96) {
  if(!total)return null;const p=success/total,denom=1+z*z/total,center=(p+z*z/(2*total))/denom;
  const margin=z*Math.sqrt(p*(1-p)/total+z*z/(4*total*total))/denom;
  return [Math.max(0,center-margin),Math.min(1,center+margin)];
}
/** Maximum-cardinality one-to-one matching: duplicates cannot inflate recall. */
export function score(session,predictions) {
  for(const p of predictions)if(!Number.isFinite(p.atMs)||typeof p.kind!=='string')throw new Error('Invalid prediction');
  const a=session.annotations;
  if(a.status!=='reviewed')return {status:'UNREVIEWED',observedEvents:predictions.length,metrics:null,matches:[],misses:[],extras:[]};
  const expected=a.events;
  const observed=predictions.filter(p=>inside(p.atMs,a.reviewedWindows)&&(!a.reviewedKinds||a.reviewedKinds.includes(p.kind)));
  const edges=expected.map(e=>observed.map((p,i)=>({p,i})).filter(({p})=>p.kind===e.kind&&p.atMs>=e.startMs&&p.atMs<=e.endMs).sort((a,b)=>a.p.atMs-b.p.atMs).map(x=>x.i));
  const owner=new Map();
  function assign(e,seen) {for(const p of edges[e]){if(seen.has(p))continue;seen.add(p);if(!owner.has(p)||assign(owner.get(p),seen)){owner.set(p,e);return true;}}return false;}
  // Earliest deadline first gives sensible delays when equally valid assignments exist.
  expected.map((e,i)=>({e,i})).sort((a,b)=>a.e.endMs-b.e.endMs).forEach(({i})=>assign(i,new Set()));
  const matches=[...owner].map(([p,e])=>({expected:expected[e],observed:observed[p],latencyMs:observed[p].atMs-expected[e].startMs}));
  const matchedIds=new Set(matches.map(m=>m.expected.id));
  const misses=expected.filter(e=>!matchedIds.has(e.id));
  const extras=observed.filter((_,i)=>!owner.has(i));
  const negativeExtras=extras.filter(p=>inside(p.atMs,a.negativeWindows));
  const negativeMs=mergedDuration(a.negativeWindows);
  return {status:'SCORED',metrics:{expected:expected.length,detected:observed.length,tp:matches.length,fn:misses.length,fp:extras.length,
    recall:expected.length?matches.length/expected.length:null,precision:observed.length?matches.length/observed.length:null,
    recall95CI:wilson(matches.length,expected.length),negativeMs,negativeFalsePositives:negativeExtras.length,
    falsePositivesPerMinute:negativeMs?negativeExtras.length/(negativeMs/60000):null,
    latencyP50Ms:percentile(matches.map(m=>m.latencyMs),.5),latencyP95Ms:percentile(matches.map(m=>m.latencyMs),.95)},matches,misses,extras};
}
export function aggregate(rows) {
  const scored=rows.filter(r=>r.score?.status==='SCORED');
  const sums={expected:0,tp:0,fn:0,fp:0,detected:0,negativeMs:0,negativeFalsePositives:0};
  for(const row of scored)for(const key of Object.keys(sums))sums[key]+=row.score.metrics[key];
  return {...sums,recall:sums.expected?sums.tp/sums.expected:null,precision:sums.detected?sums.tp/sums.detected:null,
    recall95CI:wilson(sums.tp,sums.expected),latencyP95Ms:percentile(scored.flatMap(r=>r.score.matches.map(m=>m.latencyMs)),.95)};
}

export function trackingSummary(session) {
  const windows=session.annotations.reviewedWindows.length?session.annotations.reviewedWindows:[{startMs:0,endMs:session.durationMs}];
  const spans=[],channels={};let bodyAt=-Infinity;
  const reviewed=session.annotations.reviewedKinds;
  const relevant=kind=>!reviewed||reviewed.some(k=>kind==='defense'?k.startsWith('defense:'):k===kind);
  for(let i=0;i<session.frames.length;i++){
    const f=session.frames[i],lm=f.landmarks;
    const available=inputChannels(session.sport,lm,session.handedness==='right',f.atMs-bodyAt<350);
    if(session.sport==='baseball'&&available.swing&&[11,12].some(j=>usableJoint(lm?.[j])))bodyAt=f.atMs;
    const bodyExpires=session.sport==='baseball'&&![11,12].some(j=>usableJoint(lm?.[j]))?bodyAt+350:Infinity;
    const end=Math.min(session.durationMs,session.frames[i+1]?.atMs??session.durationMs,f.atMs+INPUT_FRESH_MS[session.sport],bodyExpires);
    const selected=Object.entries(available).filter(([k])=>relevant(k));
    for(const [key]of selected)channels[key]??=[];
    for(const w of windows){
      const startMs=Math.max(f.atMs,w.startMs),endMs=Math.min(end,w.endMs);if(endMs<=startMs)continue;
      const span={startMs,endMs};
      if(selected.length&&selected.every(([,good])=>good))spans.push(span);
      for(const [key,good]of selected)if(good)channels[key].push(span);
    }
  }
  const durationMs=mergedDuration(windows),usableMs=mergedDuration(spans);
  let longestOutageMs=0;
  for(const w of windows){let cursor=w.startMs;for(const s of spans){if(s.endMs<=cursor||s.startMs>=w.endMs)continue;longestOutageMs=Math.max(longestOutageMs,s.startMs-cursor);cursor=Math.max(cursor,s.endMs);}longestOutageMs=Math.max(longestOutageMs,w.endMs-cursor);}
  return {definition:'sport-input-availability-v2',scope:session.annotations.status==='reviewed'?'reviewed-time':'unreviewed-diagnostic',durationMs,usableMs,fraction:usableMs/Math.max(1,durationMs),longestOutageMs,channels:Object.fromEntries(Object.entries(channels).map(([k,v])=>[k,mergedDuration(v)/Math.max(1,durationMs)]))};
}
export const trackingCoverage=session=>trackingSummary(session).fraction;
