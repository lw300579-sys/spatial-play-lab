import path from 'node:path';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {startPreview} from './preview.mjs';
import {command} from '../lib/process.mjs';
import {hash,hashFile,writeJSON,safeId,files,sourceManifest,exists} from '../lib/io.mjs';
import {cameraInputPlan} from '../lib/camera-input.mjs';
import {trackingSummary} from '../lib/metrics.mjs';
import {fingerprintHarness} from '../lib/snapshot.mjs';
import {fileURLToPath} from 'node:url';
import {validateSession} from '../lib/schema.mjs';
/** Feed recorded pixels through getUserMedia and the game's actual vision
 * pipeline. Unlike landmark replay, this exercises model + worker + rendering.
 * Browser frame times are desktop measurements, never phone performance claims. */
export async function replayCamera(config,{file,sport,out,seconds=15,kind='screen-recording-proxy',crop,mirror=false,channel,fps='native',longEdge}={}) {
  if(!config.apps[sport])throw new Error('Unknown sport');
  if(!['screen-recording-proxy','camera-video'].includes(kind))throw new Error('Invalid provenance kind');
  if(!Number.isFinite(seconds)||seconds<1||seconds>600)throw new Error('seconds must be 1–600');
  if(crop&&!/^\d+:\d+:\d+:\d+$/.test(crop))throw new Error('Invalid crop');
  if(await exists(path.join(out,'camera-pipeline.json')))throw new Error('Camera evidence already exists; choose a new output directory');
  const harnessSha256=await fingerprintHarness(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'));
  await mkdir(out,{recursive:true});const y4m=path.join(out,'camera-input.y4m');
  const probe=await command('ffprobe',['-v','error','-show_streams','-of','json',path.resolve(file)]);if(!probe.passed)throw Error('Cannot probe camera input');
  const plan=cameraInputPlan(JSON.parse(probe.stdout),{fps,longEdge,crop,mirror}),inputSha256=await hashFile(file);
  const conversion=await command('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',path.resolve(file),'-t',String(seconds+20),'-vf',plan.filters,'-an',y4m],{timeoutMs:180000,log:path.join(out,'conversion.log')});if(!conversion.passed)throw new Error('Camera input conversion failed');
  plan.originalSha256=inputSha256;plan.convertedSha256=await hashFile(y4m);await writeJSON(path.join(out,'input-plan.json'),plan);
  const server=await startPreview(sport,config.apps[sport].root,{cacheDir:path.join(out,'.cache'),production:true});let browser;
  const errors=[],visionAssets=[],assetTasks=[];let result;
  try{
    browser=await chromium.launch({headless:true,...(channel?{channel}:{}),args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',`--use-file-for-fake-video-capture=${y4m}`]});
    const context=await browser.newContext({viewport:{width:390,height:844},permissions:['camera'],recordVideo:{dir:path.join(out,'video'),size:{width:390,height:844}}});
    await context.addInitScript(source=>window.__sportsLabInput=source,{kind,sha256:inputSha256});
    const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
    page.on('response',r=>{if(/\.(task|wasm)(?:\?|$)|vision_bundle/.test(r.url()))assetTasks.push(r.body().then(b=>visionAssets.push({url:r.url(),sha256:hash(b)})).catch(()=>{}));});
    await page.goto(`${server.url}/?lab=1&debug=1${sport==='boxing'?'&boxingTrace=1#dojo':''}`,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__sportsLabRecorder,undefined,{timeout:15000});
    await page.evaluate(()=>window.__sportsLabRecorder.start());
    if(sport==='boxing') {
      await page.getByRole('button',{name:/Set up my camera/}).click();
      await page.getByRole('button',{name:/Start boxing/i}).click({timeout:45000});
      await page.getByRole('button',{name:'Start boxing round →'}).click({timeout:15000});
    }else{
      await page.getByRole('button',{name:sport==='baseball'?/Step up to bat/i:/Step onto court/i}).click();
      await page.getByRole('button',{name:'I’m ready →'}).click();
      // The regular setup control is exercised, not a hidden store mutation.
      const skip=page.getByRole('button',{name:'USE STANDARD SETUP'});
      await skip.waitFor({state:'visible',timeout:15000}).then(()=>skip.click()).catch(()=>{});
    }
    await page.waitForTimeout(seconds*1000);
    const session=await page.evaluate(()=>window.__sportsLabRecorder.stop());
    if(!session)throw new Error('The real camera pipeline produced no captured samples');
    session.id=safeId(`${sport}-pipeline-${Date.now()}`);session.source.description='Recorded pixels through browser getUserMedia, actual game vision pipeline and renderer. Desktop replay; not physical-device acceptance.';session.source.originalFile=path.resolve(file);session.source.transform={crop:crop||null,mirror};
    validateSession(session);await writeJSON(path.join(out,'pipeline.session.json'),session);
    if(sport==='boxing'){
      const trace=await page.evaluate(()=>window.boxingTrace?.export()??null);
      if(trace)await writeJSON(path.join(out,'boxing-trace.json'),trace);
    }
    await page.screenshot({path:path.join(out,'final.png')});
    result={schemaVersion:1,kind:'recorded-camera-browser',sport,acceptanceScope:'pipeline-smoke-only',inputPlan:plan,tracking:trackingSummary(session),sourceSha256:server.fingerprint.sha256,inputSha256:session.source.sha256,provenance:kind,frames:session.frames.length,trackedFrames:session.frames.filter(f=>f.landmarks).length,performance:session.performance,errors,passed:errors.length===0&&session.frames.some(f=>f.landmarks)};
    await Promise.allSettled(assetTasks);await context.close();
  }catch(e){result={kind:'recorded-camera-browser',sport,passed:false,error:String(e),errors};}
  finally{await browser?.close();await server.close();}
  result.sourceSha256=server.fingerprint.sha256;result.testBuildSha256=server.testBuildSha256;result.previewMode='instrumented-production';result.createdAt=new Date().toISOString();result.harnessSha256=harnessSha256;result.visionAssets=visionAssets;result.artifacts=[];
  result.sourceContextSha256=server.fingerprint.context.sha256;
  for(const f of await files(out))if(/(?:input-plan\.json|pipeline\.session\.json|boxing-trace\.json|final\.png|\.webm)$/.test(f))result.artifacts.push({path:path.relative(out,f),sha256:hash(await readFile(f))});
  const current=await sourceManifest(config.apps[sport].root);
  if(current.sha256!==server.fingerprint.sha256||current.context.sha256!==server.fingerprint.context.sha256){result.passed=false;result.error='Source/configuration changed during camera replay';}
  if(await fingerprintHarness(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'))!==harnessSha256){result.passed=false;result.error='Harness changed during camera replay';}
  await writeJSON(path.join(out,'camera-pipeline.json'),result);console.log(JSON.stringify(result));return result;
}
