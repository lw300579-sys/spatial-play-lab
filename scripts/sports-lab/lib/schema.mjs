import {safeId} from './io.mjs';
export const KINDS={baseball:['swing'],tennis:['swing','serve'],boxing:['punch:left','punch:right','defense:slip_left','defense:slip_right','defense:duck']};
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const check=(ok,message)=>{if(!ok)throw new Error(message);};
export function validateSession(s) {
  check(s?.schemaVersion===1,'session.schemaVersion must be 1');safeId(s.id);
  check(Object.hasOwn(KINDS,s.sport),'Unknown sport');
  check(['regression','holdout','diagnostic'].includes(s.split),'Invalid corpus split');
  check(['synthetic','sensor-capture','camera-video','screen-recording-proxy'].includes(s.source?.kind),'Invalid provenance kind');
  check(typeof s.source.description==='string'&&s.source.description.length>0,'Source description required');
  check(s.source.kind==='synthetic'||/^[a-f0-9]{64}$/.test(s.source.sha256||''),'Measured input needs source SHA-256');
  check(finite(s.durationMs)&&s.durationMs>0&&s.durationMs<=3600000,'Invalid duration');
  check(['left','right'].includes(s.handedness),'Handedness required');
  for(const key of ['video','viewport'])for(const dim of ['width','height'])check(finite(s[key]?.[dim])&&s[key][dim]>0,`${key}.${dim} required`);
  check(Array.isArray(s.frames)&&s.frames.length>0&&s.frames.length<=500000,'Missing or oversized frame array');
  let last=-1;
  for(const f of s.frames) {
    check(finite(f.atMs)&&f.atMs>=last&&f.atMs>=0&&f.atMs<=s.durationMs,'Frames must be chronological and within duration');last=f.atMs;
    check(finite(f.sampleAtMs)&&f.sampleAtMs>=0&&f.sampleAtMs<=f.atMs+.001,'Invalid sample timestamp');
    for(const name of ['landmarks','worldLandmarks'])if(f[name]!==null&&f[name]!==undefined) {
      check(Array.isArray(f[name])&&f[name].length===33,`${name} needs 33 landmarks or null`);
      for(const p of f[name]){check(p&&finite(p.x)&&finite(p.y),'Non-finite landmark');for(const k of ['z','visibility','presence'])if(p[k]!==undefined)check(finite(p[k]),`Non-finite ${k}`);}
    }
    for(const dims of [f.video,f.viewport].filter(Boolean))check(finite(dims.width)&&dims.width>0&&finite(dims.height)&&dims.height>0,'Invalid per-frame dimensions');
    check(f.landmarks===null||Array.isArray(f.landmarks),'landmarks required, use null for loss');
  }
  for(const c of [s.camera,...s.frames.map(f=>f.camera)].filter(Boolean)) {
    check(Array.isArray(c.position)&&c.position.length===3&&c.position.every(finite),'Invalid camera position');
    check(Array.isArray(c.quaternion)&&c.quaternion.length===4&&c.quaternion.every(finite)&&Math.abs(Math.hypot(...c.quaternion)-1)<.02,'Invalid camera quaternion');
    check(finite(c.fov)&&c.fov>0&&c.fov<180,'Invalid camera FOV');
  }
  const a=s.annotations;check(a&&['unreviewed','reviewed'].includes(a.status),'Annotation status required');
  for(const name of ['events','reviewedWindows','negativeWindows'])check(Array.isArray(a[name]),`annotations.${name} required`);
  const window=w=>check(finite(w.startMs)&&finite(w.endMs)&&w.startMs>=0&&w.endMs>w.startMs&&w.endMs<=s.durationMs,'Invalid annotation window');
  for(const w of [...a.reviewedWindows,...a.negativeWindows,...a.events])window(w);
  if(a.reviewedKinds!==undefined)check(Array.isArray(a.reviewedKinds)&&a.reviewedKinds.length>0&&a.reviewedKinds.every(k=>KINDS[s.sport].includes(k)),'Invalid reviewed event kinds');
  const ids=new Set();for(const event of a.events) {
    safeId(event.id);check(!ids.has(event.id),'Duplicate event id');ids.add(event.id);check(KINDS[s.sport].includes(event.kind)&&(!a.reviewedKinds||a.reviewedKinds.includes(event.kind)),'Unexpected event kind');
    check(a.reviewedWindows.some(w=>event.startMs>=w.startMs&&event.endMs<=w.endMs),'Event lies outside reviewed coverage');
  }
  for(const w of a.negativeWindows) {
    check(a.reviewedWindows.some(c=>w.startMs>=c.startMs&&w.endMs<=c.endMs),'Negative window outside reviewed coverage');
    check(!a.events.some(e=>e.startMs<w.endMs&&e.endMs>w.startMs),'Positive and negative annotations overlap');
  }
  if(a.status==='reviewed') {
    check(typeof a.reviewer==='string'&&a.reviewer.trim().length>0,'Reviewer required');
    check(Number.isFinite(Date.parse(a.reviewedAt)),'Review date required');
    check(a.reviewedWindows.length>0,'Reviewed status needs reviewed coverage');
  }
  if(s.split==='holdout')check(s.source.kind!=='synthetic','Synthetic data cannot count as holdout');
  return s;
}
export function mergedDuration(windows) {
  let total=0,end=-Infinity;
  for(const w of [...windows].sort((a,b)=>a.startMs-b.startMs)){total+=Math.max(0,w.endMs-Math.max(end,w.startMs));end=Math.max(end,w.endMs);}return total;
}
