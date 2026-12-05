import http from 'node:http';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {writeJSON,hash} from '../lib/io.mjs';
import {validateSession} from '../lib/schema.mjs';
const out=process.argv[2];if(!out)throw Error('Output directory required');await mkdir(out,{recursive:true});
const source=await readFile(new URL('./recorder.js',import.meta.url),'utf8');
const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<html><body><canvas width="320" height="240"></canvas><video muted autoplay playsinline></video></body></html>');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;const errors=[];
try{
  browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
  const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.addScriptTag({content:`const LAB_META={sport:'tennis',sourceSha256:'${'a'.repeat(64)}'};window.__sportsLabInput={kind:'synthetic'};${source}\nwindow.__observe=observe;`});
  await page.evaluate(async()=>{
    const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');let i=0;
    setInterval(()=>{ctx.fillStyle=i++%2?'#ff6600':'#0088ff';ctx.fillRect(0,0,320,240);},33);
    const video=document.querySelector('video');video.srcObject=canvas.captureStream(30);await video.play();
    window.__pump=setInterval(()=>window.__observe(Array.from({length:33},()=>({x:.5,y:.5,z:0,visibility:1})),null,320,240,performance.now()),33);
  });
  assert.equal(await page.locator('#lab-camera').isChecked(),false);
  await page.evaluate(()=>window.__sportsLabRecorder.start());await page.waitForTimeout(250);
  const trackingOnly=validateSession(await page.evaluate(()=>window.__sportsLabRecorder.stop()));assert.equal(trackingOnly.cameraRecording,undefined);
  await page.locator('#lab-camera').check();assert.equal(await page.evaluate(()=>window.__sportsLabRecorder.start()),true);
  await page.waitForTimeout(1400);const session=validateSession(await page.evaluate(()=>window.__sportsLabRecorder.stop()));
  assert.equal(session.source.kind,'synthetic');assert(session.cameraRecording.bytes>0);assert.match(session.cameraRecording.sha256,/^[a-f0-9]{64}$/);assert(session.cameraRecording.frames.length>10);assert(session.frames.some(f=>f.lastPresentedVideoFrame));assert.equal(session.cameraRecording.error,null);
  assert.equal(await page.evaluate(()=>document.querySelector('video').srcObject.getVideoTracks()[0].readyState),'live','stopping capture must not stop the game camera');
  // Repeated capture must not revive an earlier video-frame callback chain.
  assert.equal(await page.evaluate(()=>window.__sportsLabRecorder.start()),true);await page.waitForTimeout(500);
  const second=await page.evaluate(()=>window.__sportsLabRecorder.stop());assert(second.cameraRecording.frames.length<24);assert.deepEqual(errors,[]);
  await writeJSON(out+'/recorder-smoke.json',{passed:true,kind:'synthetic-canvas-camera-recorder-test',recorderSha256:hash(source),trackingFrames:trackingOnly.frames.length,cameraBytes:session.cameraRecording.bytes,videoFrameCallbacks:session.cameraRecording.frames.length,secondFrameCallbacks:second.cameraRecording.frames.length,errors});
  console.log('Tracking-only, opt-in raw video, hash/timeline export, synthetic provenance and repeated capture: PASS');
}finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
