export function random(seed) {let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export const VARIANTS=[
  {id:'original',required:true},
  {id:'sensor-15hz',sampleHz:15,required:true},
  ...[1,2,3].map(n=>({id:`sensor-15hz-phase-${n}`,sampleHz:15,samplePhaseMs:n*1000/60,required:false})),
  {id:'sensor-10hz',sampleHz:10,required:false},
  {id:'render-30hz',renderHz:30,required:true},
  {id:'render-120hz',renderHz:120,required:true},
  {id:'render-60hz-half-phase',renderHz:60,renderPhaseMs:1000/120,required:true},
  {id:'jitter-small',jitter:.0015,required:true},
  {id:'delay-80ms',delayMs:80,required:false},
  {id:'bursty-delivery',deliveryBurstMs:120,required:false},
  {id:'late-old-result',lateEvery:7,lateMs:150,required:false},
  {id:'drop-10pct',drop:.1,required:false},
  {id:'wrist-blur',occlusion:true,required:false},
  {id:'body-translation',bodyShift:.025,required:true},
  {id:'mirrored',mirror:true,required:true},
  {id:'duplicate-samples',duplicates:true,required:true},
  {id:'landscape',landscape:true,required:false},
  {id:'distance-farther',scale:.8,required:false},
];
export function perturb(input,variant,seed=1) {
  const s=structuredClone(input),rng=random(seed);s.variant={...variant,seed};
  let next=variant.samplePhaseMs??0;
  s.frames=s.frames.filter(f=>{if(!variant.sampleHz)return true;if(f.sampleAtMs<next-.001)return false;while(next<=f.sampleAtMs+.001)next+=1000/variant.sampleHz;return true;});
  s.frames=s.frames.map(f=>{
    if(variant.delayMs){f.atMs+=variant.delayMs;}
    if(variant.deliveryBurstMs)f.atMs=Math.ceil(f.atMs/variant.deliveryBurstMs)*variant.deliveryBurstMs;
    if(rng()<(variant.drop||0))f.landmarks=null;
    if(f.landmarks) {
      for(const p of f.landmarks){
        if(variant.jitter){p.x+=(rng()-.5)*2*variant.jitter;p.y+=(rng()-.5)*2*variant.jitter;}
        if(variant.bodyShift)p.x+=Math.sin(f.sampleAtMs/600)*variant.bodyShift;
        if(variant.scale){p.x=.5+(p.x-.5)*variant.scale;p.y=.5+(p.y-.5)*variant.scale;}
        if(variant.mirror)p.x=1-p.x;
      }
      if(variant.mirror)for(const [a,b] of [[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]])[f.landmarks[a],f.landmarks[b]]=[f.landmarks[b],f.landmarks[a]];
      if(variant.occlusion&&f.sampleAtMs%1700>850&&f.sampleAtMs%1700<950)f.landmarks[15].visibility=f.landmarks[16].visibility=.1;
    }
    // World coordinates are metric and centered on the hips: reflect x around
    // zero, never 0.5. Apply the identical anatomical relabeling to both spaces.
    if(variant.mirror&&f.worldLandmarks){for(const p of f.worldLandmarks)p.x=-p.x;for(const [a,b]of [[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]])[f.worldLandmarks[a],f.worldLandmarks[b]]=[f.worldLandmarks[b],f.worldLandmarks[a]];}
    return f;
  });
  if(variant.lateEvery){s.frames.forEach((f,i)=>{if(i%variant.lateEvery===0)f.atMs+=variant.lateMs;});s.frames.sort((a,b)=>a.atMs-b.atMs);}
  if(variant.duplicates)s.frames=s.frames.flatMap(f=>[f,{...structuredClone(f),atMs:Math.min(s.durationMs,f.atMs+1)}]);
  if(variant.landscape){s.viewport={width:input.viewport.height,height:input.viewport.width};for(const f of s.frames)if(f.viewport)f.viewport={width:f.viewport.height,height:f.viewport.width};}
  if(variant.delayMs)s.durationMs+=variant.delayMs;
  s.durationMs=Math.max(s.durationMs,s.frames.at(-1)?.atMs??0);
  if(variant.mirror){s.handedness=s.handedness==='right'?'left':'right';if(s.annotations.reviewedKinds)s.annotations.reviewedKinds=s.annotations.reviewedKinds.map(k=>k.replace(/left|right/g,x=>x==='left'?'right':'left'));for(const e of s.annotations.events)e.kind=e.kind.replace(/left|right/g,x=>x==='left'?'right':'left');}
  return s;
}

/** Long-session timing/state test. Reuse immutable poses rather than allocating
 * millions of identical joints. Neither adapter is allowed to mutate input. */
export function repeatSession(input,durationMs) {
  const s={...input,durationMs,frames:[],annotations:{...input.annotations,events:[],negativeWindows:[],reviewedWindows:[{startMs:0,endMs:durationMs}]}};
  for(let offset=0,n=0;offset<durationMs;offset+=input.durationMs,n++) {
    for(const f of input.frames)if(f.atMs+offset<durationMs)s.frames.push({...f,atMs:f.atMs+offset,sampleAtMs:f.sampleAtMs+offset});
    for(const e of input.annotations.events)if(e.endMs+offset<=durationMs)s.annotations.events.push({...e,id:`repeat-${n}-${e.id}`,startMs:e.startMs+offset,endMs:e.endMs+offset});
    for(const w of input.annotations.negativeWindows)if(w.endMs+offset<=durationMs)s.annotations.negativeWindows.push({startMs:w.startMs+offset,endMs:w.endMs+offset});
  }
  return s;
}
