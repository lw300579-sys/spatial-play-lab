/** Diagnostic reinference replay. Never treat screen-overlay-derived poses as
 * original phone tracking or treat unlabelled events as accuracy ground truth. */
import {readFile,writeFile} from 'node:fs/promises';import path from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';import {hash,sourceManifest} from './lib/io.mjs';
const [sessionFile,beforeRoot,afterRoot,output]=process.argv.slice(2);if(!output)throw Error('Use SESSION BEFORE_ROOT AFTER_ROOT OUTPUT');
const session=JSON.parse(await readFile(sessionFile,'utf8')),aspect=session.video.width/session.video.height;
const reports={};for(const [name,root]of [['before',beforeRoot],['after',afterRoot]]){
 const {PunchIntent}=await import(pathToFileURL(path.resolve(root,'src/boxing/punchIntent.mjs')));const {DefenseTracker}=await import(pathToFileURL(path.resolve(root,'src/boxing/defense.mjs')));
 const modes={};for(const consume of [false,true]){
  const detectors={left:new PunchIntent('left'),right:new PunchIntent('right')},defense=new DefenseTracker(),events=[],frames=[];
  for(const f of session.frames){const states={};for(const side of ['left','right']){const d=detectors[side],previous=d.lastPunchAt,state=d.update(f.landmarks,f.sampleAtMs,aspect);states[side]={...state,armed:d.armed,guardMs:d.guardMs,reason:d.reason,origin:d.origin,features:d.features,peakDeparture:d.peakDeparture,peakDepth:d.peakDepth};if(state.isPunching&&d.lastPunchAt!==previous){events.push({kind:'punch',side,atMs:f.atMs});if(consume)d.consume()}}
   const dodge=defense.update(f.landmarks,f.sampleAtMs,aspect);if(dodge)events.push({kind:'defense',direction:dodge,atMs:f.atMs});frames.push({atMs:f.atMs,left:states.left,right:states.right,defense:{anchorMode:defense.anchorMode,progress:defense.progress,neutral:defense.neutral,event:dodge}});
  }
  modes[consume?'consume-on-recognition':'leave-unconsumed']={events,windows:[{name:'repeated jab near 13.56 s',start:12400,end:14000},{name:'duck attempt',start:15800,end:16700},{name:'missed crosses',start:21500,end:25900},{name:'short movement near 26.98 s',start:26500,end:27400},{name:'late glove drift',start:27500,end:29765}].map(w=>({...w,events:events.filter(e=>e.atMs>=w.start&&e.atMs<=w.end),frames:frames.filter(f=>f.atMs>=w.start&&f.atMs<=w.end)}))};
 }
 reports[name]={source:await sourceManifest(root),modes};
}
for(const mode of Object.keys(reports.before.modes))assert.deepEqual(reports.before.modes[mode].events,reports.after.modes[mode].events,'recognition changed on identical re-inferred poses');
const summary={kind:'screen-recording-proxy-actual-module-diagnostic',inputFile:path.resolve(sessionFile),inputSha256:hash(await readFile(sessionFile)),source:session.source,aspect,frames:session.frames.length,tracking:session.frames.filter(f=>f.landmarks).length,recognitionIdentical:true,limitations:['30 fps resampling: each requested instant is a proxy interval, not the exact original decoded PTS','Screen overlays, mirroring, recompression, CPU delegate and new model inference differ from original phone tracking','Cue state and score cannot be recovered from re-inferred poses; this is not a scored controller replay','Consume-on-recognition is a diagnostic policy, not a reconstruction of actual contacts'],reports};
await writeFile(output,JSON.stringify(summary));console.log(JSON.stringify({frames:summary.frames,tracking:summary.tracking,recognitionIdentical:true,events:Object.fromEntries(Object.entries(reports.after.modes).map(([k,v])=>[k,v.events])),windows:reports.after.modes['consume-on-recognition'].windows.map(({name,events})=>({name,events}))},null,2));
