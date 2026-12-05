import http from 'node:http';
import path from 'node:path';
import {createReadStream} from 'node:fs';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {hash,writeJSON,safeId,exists} from './io.mjs';
import {command} from './process.mjs';
import {validateSession} from './schema.mjs';
export async function importVideo(config,{file,sport,id,kind='screen-recording-proxy',fps=15,crop,mirror=false,start=0,end,channel}={}) {
  if(!config.apps[sport])throw new Error('Choose baseball, tennis or boxing');
  if(!['screen-recording-proxy','camera-video'].includes(kind))throw new Error('Invalid video source kind');
  if(!Number.isFinite(fps)||fps<1||fps>60)throw new Error('fps must be 1–60');
  if(crop&&!/^\d+:\d+:\d+:\d+$/.test(crop))throw new Error('Crop must be width:height:x:y');
  id=safeId(id||`${sport}-${Date.now()}`);file=path.resolve(file);
  if(await exists(path.join(config.corpus,`${id}.session.json`)))throw new Error('Session already exists; use a new id for a new inference run.');
  const probe=await command('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file]);if(!probe.passed)throw new Error(probe.output);
  const meta=JSON.parse(probe.output),stream=meta.streams.find(s=>s.codec_type==='video');if(!stream)throw new Error('No video stream');
  const stop=end===undefined?Number(meta.format.duration):end;
  if(!(start>=0&&stop>start&&stop-start<=600))throw new Error('Use a valid video segment up to ten minutes');
  const work=path.join(config.corpus,'media',id);await mkdir(work,{recursive:true});
  const input=path.join(work,'input.mp4');
  const filters=[crop?`crop=${crop}`:null,mirror?'hflip':null,'scale=448:-2',`fps=${fps}`].filter(Boolean).join(',');
  const conversion=await command('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(start),'-i',file,'-t',String(stop-start),'-vf',filters,'-an','-c:v','libx264','-preset','fast','-crf','22',input],{timeoutMs:300000});if(!conversion.passed)throw new Error(conversion.output);
  const root=config.apps[sport].root;
  const ownModel=path.join(root,'public/mediapipe/models/pose_landmarker_lite.task');
  const model=await exists(ownModel)?ownModel:path.join(config.apps.boxing.root,'public/mediapipe/models/pose_landmarker_lite.task');
  const wasm=path.join(root,'node_modules/@mediapipe/tasks-vision/wasm');
  const bundle=path.join(root,'node_modules/@mediapipe/tasks-vision/vision_bundle.mjs');
  const sourceSha256=hash(await readFile(file)),modelSha256=hash(await readFile(model));
  const server=http.createServer(async(req,res)=>{
    try{
      const route=new URL(req.url,'http://localhost').pathname;
      if(route==='/'){res.setHeader('Content-Type','text/html');res.end(`<video id="v" src="/input.mp4" muted playsinline preload="auto"></video><script type="module">
import {FilesetResolver,PoseLandmarker} from '/vision.mjs';
window.extract=async()=>{const model=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('/wasm'),{baseOptions:{modelAssetPath:'/model.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1});const video=document.querySelector('video');if(video.readyState<2)await new Promise((r,j)=>{video.onloadeddata=r;video.onerror=j});const frames=[];for(let t=.001;t<video.duration;t+=1/${fps}){await new Promise((r,j)=>{video.onseeked=r;video.onerror=j;video.currentTime=t});const result=model.detectForVideo(video,t*1000);frames.push({atMs:t*1000,sampleAtMs:t*1000,landmarks:result.landmarks[0]||null,worldLandmarks:result.worldLandmarks[0]||null});window.progress=t;}model.close();return {frames,width:video.videoWidth,height:video.videoHeight,durationMs:video.duration*1000};};</script>`);return;}
      let target;
      if(route==='/input.mp4')target=input;else if(route==='/vision.mjs')target=bundle;else if(route==='/model.task')target=model;else if(/^\/wasm\/vision_wasm_[\w.]+$/.test(route))target=path.join(wasm,path.basename(route));else{res.writeHead(404);res.end();return;}
      const info=await stat(target);res.setHeader('Content-Type',target.endsWith('.wasm')?'application/wasm':/\.[cm]?js$/.test(target)?'text/javascript':target.endsWith('.mp4')?'video/mp4':'application/octet-stream');res.setHeader('Accept-Ranges','bytes');res.setHeader('Cache-Control','no-store');
      const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);let a=0,b=info.size-1;
      if(range){a=Number(range[1]);b=range[2]?Math.min(Number(range[2]),b):b;if(a>b||a>=info.size){res.writeHead(416);res.end();return;}res.statusCode=206;res.setHeader('Content-Range',`bytes ${a}-${b}/${info.size}`);}
      res.setHeader('Content-Length',b-a+1);createReadStream(target,{start:a,end:b}).pipe(res);
    }catch(e){res.writeHead(500);res.end(String(e));}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
  try {
    browser=await chromium.launch({headless:true,...(channel?{channel}:{})});const page=await browser.newPage();page.setDefaultTimeout(600000);
    await page.goto(`http://127.0.0.1:${server.address().port}`);await page.waitForFunction(()=>window.extract);
    const data=await page.evaluate(()=>window.extract());
    const session=validateSession({schemaVersion:1,id,sport,split:'diagnostic',source:{kind,sha256:sourceSha256,description:'Locally re-inferred video. Labels remain unreviewed; screen overlays/cropping can alter pose estimates.',originalFile:file,mediaPath:path.relative(config.corpus,input),modelSha256,visionBundleSha256:hash(await readFile(bundle)),transform:{crop:crop||null,mirror,startSeconds:start,endSeconds:stop,fps}},durationMs:data.durationMs,video:{width:data.width,height:data.height},viewport:{width:stream.width,height:stream.height},handedness:'right',frames:data.frames,annotations:{status:'unreviewed',events:[],reviewedWindows:[],negativeWindows:[]}});
    const output=path.join(config.corpus,`${id}.session.json`);await writeJSON(output,session);console.log(`Imported ${data.frames.length} frames as ${kind}: ${output}`);return output;
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
}
