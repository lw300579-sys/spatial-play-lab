// Served only by the local lab preview. Nothing is sent to a server or recorded
// until the player presses Record. Exported sessions start UNREVIEWED.
let recording=false,start=0,frames=[],frameTimes=[],lastRender=0,truncated=false;
let lastPoseAt=-Infinity,lastPoseRate=0,lastSignal='Waiting for pose',lastSwingAt=-Infinity,lastSwingAge=Infinity,lastSignalPaint=0;
const maxFrames=36000,maxMs=20*60*1000;
let dimensions={width:640,height:480};
let cameraRecorder=null,cameraChunks=[],cameraBytes=0,cameraExport=null,cameraStopped=null,cameraStopResolve=null;
let cameraTimeline=null,videoFrames=[],lastPresentedVideoFrame=null,cameraError=null;
let cameraFinishing=false;
const maxCameraBytes=128*1024*1024;
const copy=value=>value==null?null:JSON.parse(JSON.stringify(value));
const panel=document.createElement('section');
panel.setAttribute('aria-label','Local test recording');
panel.style.cssText='position:fixed;z-index:2147483647;bottom:12px;left:12px;right:12px;background:#132333;color:white;border:1px solid #8acbd1;padding:12px;border-radius:10px;font:14px system-ui;box-shadow:0 4px 25px #0008';
panel.innerHTML='<strong>Sports lab · local only</strong> <span id="lab-status">Not recording</span><div id="lab-signal" style="font-size:12px;margin-top:5px;color:#fbbf24">Waiting for pose</div><div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button id="lab-record">Record tracking</button><button id="lab-export" disabled>Stop & export</button><label>Hand <select id="lab-hand"><option value="right">Right</option><option value="left">Left</option></select></label><label><input id="lab-camera" type="checkbox"> Include original camera video · local, no audio, 128 MB limit</label><button id="lab-close">Hide</button></div>';
function mount(){document.body.append(panel);}if(document.body)mount();else addEventListener('DOMContentLoaded',mount,{once:true});
const status=panel.querySelector('#lab-status');
const signal=panel.querySelector('#lab-signal');
function observe(lm,world,w,h,sampleAt){
  const now=performance.now();
  if(lm?.length){
    if(Number.isFinite(lastPoseAt)){const interval=now-lastPoseAt;if(interval>5&&interval<1000)lastPoseRate=lastPoseRate?lastPoseRate*.75+(1000/interval)*.25:1000/interval;}
    lastPoseAt=now;
    const visible=i=>lm[i]&&(lm[i].visibility??1)>=.35;
    const shoulders=Number(!!visible(11))+Number(!!visible(12));
    const wrist=visible(panel.querySelector('#lab-hand').value==='right'?16:15);
    lastSignal=`${shoulders}/2 shoulders · batting wrist ${wrist?'seen':'missing'} · ${Math.round(lastPoseRate||0)} pose fps`;
  }else lastSignal='Pose missing';
  if(!recording)return;const at=performance.now()-start;
  if(at>maxMs||frames.length>=maxFrames){finishCapture(true);return;}
  dimensions={width:w,height:h};
  frames.push({sequence:frames.length,atMs:at,sampleAtMs:Math.max(0,Math.min(at,sampleAt-start)),lastPresentedVideoFrame:copy(lastPresentedVideoFrame),landmarks:copy(lm),worldLandmarks:copy(world),video:{...dimensions},viewport:{width:innerWidth,height:innerHeight},camera:copy(window.__sportsLabCamera),state:{serveReady:window.__sportsLabServeReady===true}});
  status.textContent=`Recording ${(at/1000).toFixed(0)}s · ${frames.length} samples`;
}
function render(at){
  if(recording&&lastRender)frameTimes.push(at-lastRender);lastRender=at;
  const bat=window.__bat;
  if(bat?.swingAge<.12&&lastSwingAge>=.12)lastSwingAt=at;
  lastSwingAge=bat?.swingAge??Infinity;
  if(at-lastSignalPaint>160){
    const fresh=at-lastPoseAt<500;
    signal.textContent=at-lastSwingAt<900?'SWING RECOGNIZED · '+lastSignal:fresh?`${lastSignal} · ${bat?bat.ready?'bat ready':'bat paused':'calibrating'}`:'Pose updates stopped · keep shoulder and hand in view';
    signal.style.color=at-lastSwingAt<900?'#86efac':fresh&&bat?.ready?'#8acbd1':'#fbbf24';
    lastSignalPaint=at;
  }
  requestAnimationFrame(render);
}requestAnimationFrame(render);
function finishCapture(limit=false){recording=false;truncated=truncated||limit;if(cameraRecorder?.state==='recording'){cameraFinishing=true;cameraRecorder.stop();}if(limit)status.textContent='Capture limit reached · export now';}
function startRecording(){
  if(recording||cameraFinishing||cameraRecorder?.state==='recording')return false;
  frames=[];frameTimes=[];truncated=false;cameraChunks=[];cameraBytes=0;cameraExport=null;cameraTimeline=null;videoFrames=[];lastPresentedVideoFrame=null;cameraError=null;cameraStopped=null;cameraRecorder=null;
  start=performance.now();
  if(panel.querySelector('#lab-camera').checked){
    const video=[...document.querySelectorAll('video')].find(v=>v.srcObject?.getVideoTracks?.().length);
    if(!video||typeof MediaRecorder==='undefined'){status.textContent='Original camera stream is not ready or recording is unsupported';return false;}
    const mimeType=['video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mimeType){status.textContent='This browser has no supported camera recording format';return false;}
    try{
      cameraRecorder=new MediaRecorder(new MediaStream(video.srcObject.getVideoTracks()),{mimeType});
      cameraStopped=new Promise(resolve=>cameraStopResolve=resolve);
      cameraRecorder.onstart=()=>{cameraTimeline.startedAtMs=performance.now()-start;};
      cameraRecorder.ondataavailable=e=>{if(e.data.size){cameraChunks.push(e.data);cameraBytes+=e.data.size;if(cameraBytes>=maxCameraBytes)finishCapture(true);}};
      cameraRecorder.onerror=e=>{cameraError=e.error?.message||'Camera recorder error';finishCapture(true);cameraStopResolve();};
      cameraRecorder.onstop=()=>{cameraTimeline.stoppedAtMs=performance.now()-start;cameraExport=new Blob(cameraChunks,{type:cameraRecorder.mimeType});cameraFinishing=false;cameraStopResolve();};
      cameraTimeline={requestedAtMs:performance.now()-start,startedAtMs:null,stoppedAtMs:null,trackSettings:video.srcObject.getVideoTracks()[0].getSettings(),mimeType};
      cameraRecorder.start(1000);
      if(video.requestVideoFrameCallback){
        const generation=start;
        function presented(now,meta){
          if(!recording||generation!==start)return;
          const f={sequence:videoFrames.length,callbackAtMs:now-start,mediaTime:meta.mediaTime,presentedFrames:meta.presentedFrames,presentationAtMs:meta.presentationTime-start,expectedDisplayAtMs:meta.expectedDisplayTime-start,captureAtMs:Number.isFinite(meta.captureTime)?meta.captureTime-start:null};
          videoFrames.push(f);lastPresentedVideoFrame=f;video.requestVideoFrameCallback(presented);
        }video.requestVideoFrameCallback(presented);
      }
    }catch(e){cameraError=String(e);status.textContent='Camera recording could not start: '+cameraError;return false;}
  }
  recording=true;panel.querySelector('#lab-export').disabled=false;status.textContent='Recording';return true;
}
panel.querySelector('#lab-record').onclick=startRecording;
async function sessionData(){
  const stoppedAt=performance.now();finishCapture();if(cameraStopped)await cameraStopped;if(!frames.length){status.textContent='No tracked samples received';return;}
  const durationMs=Math.max(frames.at(-1).atMs,stoppedAt-start),encoded=new TextEncoder().encode(JSON.stringify(frames));
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoded)),v=>v.toString(16).padStart(2,'0')).join('');
  const ordered=[...frameTimes].sort((a,b)=>a-b);
  const session={schemaVersion:1,id:`capture-${LAB_META.sport}-${Date.now()}`,sport:LAB_META.sport,split:'diagnostic',source:{kind:new URLSearchParams(location.search).has('fakepose')?'synthetic':(window.__sportsLabInput?.kind||'sensor-capture'),sha256:window.__sportsLabInput?.sha256||digest,description:'Opt-in local capture. Test-driver provenance is preserved.',sourceSha256:LAB_META.sourceSha256,recordedAt:new Date().toISOString(),truncated},durationMs,handedness:panel.querySelector('#lab-hand').value,video:dimensions,viewport:{width:innerWidth,height:innerHeight},camera:frames.find(f=>f.camera)?.camera||undefined,environment:{userAgent:navigator.userAgent,devicePixelRatio},performance:{frameP95Ms:ordered[Math.max(0,Math.ceil(ordered.length*.95)-1)]??null,frames:frameTimes.length},frames,annotations:{status:'unreviewed',events:[],reviewedWindows:[],negativeWindows:[]}};
  if(cameraTimeline){
    const videoHash=cameraExport?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await cameraExport.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join(''):null;
    const filename=session.id+(cameraExport?.type.includes('mp4')?'.camera.mp4':'.camera.webm');
    session.cameraRecording={...cameraTimeline,filename,sha256:videoHash,bytes:cameraExport?.size??0,error:cameraError,frames:videoFrames,pairing:'last presented video callback only; not proven inference-frame identity',timing:'session monotonic milliseconds; mediaTime is seconds on the video media clock; physical exposure/display latency not measured'};
  }
  return session;
}
window.__sportsLabRecorder={start:startRecording,stop:sessionData,get samples(){return frames.length;}};
function download(blob,filename){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
panel.querySelector('#lab-export').onclick=async()=>{
  const session=await sessionData();if(!session)return;
  if(cameraExport)download(cameraExport,session.cameraRecording.filename);
  download(new Blob([JSON.stringify(session)],{type:'application/json'}),session.id+'.session.json');status.textContent='Exported locally · needs independent labels';
};
panel.querySelector('#lab-close').onclick=()=>{finishCapture();panel.remove();};
