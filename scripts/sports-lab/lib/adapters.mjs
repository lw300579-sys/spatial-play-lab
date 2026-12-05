import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {INPUT_FRESH_MS} from './input.mjs';
const load=(root,file)=>import(pathToFileURL(path.join(root,file)).href);
/** The adapters measure gesture intent, not successful ball/mitt contact.
 * End-to-end scoring is verified separately by the browser suite. */
export async function createAdapter(sport,root,session) {
  const right=session.handedness==='right';
  const aspect=session.video.width/session.video.height;
  if(sport==='baseball') {
    const {BattingIntent,readGrip}=await load(root,'src/game/battingIntent.ts');
    const detector=new BattingIntent();let lastBody=null;
    return {scope:'gesture-intent',update(f){
      const aspect=f.video?f.video.width/f.video.height:session.video.width/session.video.height;
      const fallback=lastBody&&f.atMs-lastBody.at<350?lastBody.pose:null;
      const pose=readGrip(f.landmarks,right,aspect,fallback,f.worldLandmarks);
      if(pose?.bodyTracked&&f.arrivalAtMs!==lastBody?.at)lastBody={pose,at:f.arrivalAtMs??f.atMs};
      const result=detector.update(pose,f.sampleAtMs,aspect,right);
      return result?[{kind:'swing',atMs:f.atMs,power:result.power}]:[];
    }};
  }
  if(sport==='boxing') {
    const {PunchIntent}=await load(root,'src/boxing/punchIntent.mjs');
    const {DefenseTracker}=await load(root,'src/boxing/defense.mjs');
    let lastPromptSample=-1;
    const left=new PunchIntent('left'),rightHand=new PunchIntent('right'),defense=new DefenseTracker();
    return {scope:'gesture-intent',update(f){
      const events=[],aspect=f.video?f.video.width/f.video.height:session.video.width/session.video.height;
      if(f.state?.defensePromptStarted&&f.sampleAtMs!==lastPromptSample){defense.reset();lastPromptSample=f.sampleAtMs;}
      for(const [side,d] of [['left',left],['right',rightHand]])if(d.update(f.landmarks,f.sampleAtMs,aspect).isPunching){events.push({kind:`punch:${side}`,atMs:f.atMs});d.consume();}
      const dodge=defense.update(f.landmarks,f.sampleAtMs,aspect);if(dodge)events.push({kind:`defense:${dodge.toLowerCase()}`,atMs:f.atMs});return events;
    }};
  }
  if(sport==='tennis') {
    const [{SwingTracker},{ServeIntent},coords,{CAMERA,STRIKE},{usableTennisJoint}]=await Promise.all([
      load(root,'src/utils/SwingTracker.ts'),load(root,'src/game/serveIntent.ts'),load(root,'src/utils/CoordinateSystem.ts'),load(root,'src/game/config.ts'),load(root,'src/game/tennisTracking.ts')]);
    const require=createRequire(path.join(root,'package.json'));
    const {PerspectiveCamera,Vector2,Vector3}=require('three');
    const camera=new PerspectiveCamera(CAMERA.fov,session.viewport.width/session.viewport.height,.1,100);
    camera.position.fromArray(CAMERA.position);camera.lookAt(...CAMERA.lookAt);camera.updateMatrixWorld();
    const tracker=new SwingTracker(),serve=new ServeIntent(),ndc=new Vector2(),w=new Vector3(),e=new Vector3(),s=new Vector3();
    let lastAt=0,lastSample=-1,wasSwinging=false,lossMs=0,cachedElbow=null,serveStamp=-1;const servePrevious=new Vector3();let serveSpeed=0;
    let video=session.video,viewport=session.viewport;
    const project=(lm,out)=>{coords.landmarkToNDC(lm,{videoWidth:video.width,videoHeight:video.height},viewport,ndc);return coords.unprojectToPlaneZ(ndc.x,ndc.y,camera,STRIKE.PLAYER_Z,out);};
    return {scope:session.camera?'projected-gesture-recorded-camera':'projected-gesture-nominal-camera',update(f){
      const dt=Math.max(0,(f.atMs-lastAt)/1000);lastAt=f.atMs;
      const lm=f.landmarks,wi=right?16:15,ei=right?14:13,si=right?12:11;
      if(!lm||!usableTennisJoint(lm[wi])||!usableTennisJoint(lm[si])){
        lossMs+=Math.min(dt,.1)*1000;serve.reset();
        if(lossMs>280){tracker.reset();wasSwinging=false;lastSample=-1;}
        return [];
      }
      lossMs=0;
      if(usableTennisJoint(lm[ei])&&cachedElbow?.at!==f.arrivalAtMs)cachedElbow={point:{...lm[ei]},shoulder:{...lm[si]},at:f.arrivalAtMs??f.atMs};
      const elbow=usableTennisJoint(lm[ei])?lm[ei]:cachedElbow&&f.atMs-cachedElbow.at<500?
        {...cachedElbow.point,x:cachedElbow.point.x+lm[si].x-cachedElbow.shoulder.x,y:cachedElbow.point.y+lm[si].y-cachedElbow.shoulder.y}:lm[si];
      video=f.video||session.video;viewport=f.viewport||session.viewport;camera.aspect=viewport.width/viewport.height;camera.updateProjectionMatrix();
      const poseCamera=f.camera||session.camera;
      if(poseCamera){camera.position.fromArray(poseCamera.position);camera.quaternion.fromArray(poseCamera.quaternion);camera.fov=poseCamera.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();}
      const fresh=f.sampleAtMs>lastSample;
      const sampleDt=lastSample<0?1/30:(f.sampleAtMs-lastSample)/1000;
      const result=tracker.update(project(lm[wi],w),project(elbow,e),project(lm[si],s),dt,fresh,sampleDt,right,session.playerProfile);
      if(fresh){const relative=w.clone().sub(s);serveSpeed=serveStamp>=0&&sampleDt<.35?relative.distanceTo(servePrevious)/Math.max(.008,sampleDt):0;servePrevious.copy(relative);serveStamp=f.sampleAtMs;}
      const events=[];
      if(result.isSwinging&&!wasSwinging)events.push({kind:'swing',atMs:f.atMs,type:result.type});
      if(serve.update(f.state?.serveReady===true,true,f.sampleAtMs,result.isSwinging,serveSpeed,(lm[si].y-lm[wi].y)/Math.max(.08,usableTennisJoint(lm[0])?lm[si].y-lm[0].y:.16)))events.push({kind:'serve',atMs:f.atMs});
      wasSwinging=result.isSwinging;if(fresh)lastSample=f.sampleAtMs;return events;
    }};
  }
  throw new Error(`No adapter for ${sport}`);
}
export async function replay(session,root,{renderHz=60,renderPhaseMs=0,trace=false,adapterFactory=createAdapter}={}) {
  if(!Number.isFinite(renderHz)||renderHz<=0||renderHz>1000||!Number.isFinite(renderPhaseMs)||renderPhaseMs<0||renderPhaseMs>=1000/renderHz)throw Error('Invalid render schedule');
  const adapter=await adapterFactory(session.sport,root,session);const events=[],timeline=[];
  let i=0,latest=null;
  // Render and sensor clocks remain distinct; duplicate render frames do not
  // invent fresh camera samples. Loss intervals are explicit null frames.
  for(let tick=0; ;tick++){
    const at=renderPhaseMs+tick*1000/renderHz;if(at>session.durationMs+.001)break;
    while(i<session.frames.length&&session.frames[i].atMs<=at+.001)latest=session.frames[i++];
    if(!latest)continue;
    const f={...latest,atMs:at,arrivalAtMs:latest.atMs};
    if(at-latest.atMs>=INPUT_FRESH_MS[session.sport]){f.landmarks=null;f.worldLandmarks=null;}
    if(trace)timeline.push({renderAtMs:at,arrivalAtMs:latest.atMs,sampleAtMs:f.sampleAtMs,usable:!!f.landmarks});
    events.push(...adapter.update(f));
  }
  return {scope:adapter.scope,events,...(trace?{timeline}:{})};
}
