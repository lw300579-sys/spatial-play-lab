import path from 'node:path';
import {readFile,copyFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {loadConfig,readJSON,writeJSON,exists,hash,safeId,sourceManifest} from './lib/io.mjs';
import {validateSession} from './lib/schema.mjs';
const home=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const help=`Sports lab — replay evidence and fail-closed publication

  doctor                       Check configured game roots and dependencies
  snapshot --out PATH          Freeze an immutable baseline (never overwrites)
  run [--build] [--soak]        Replay corpus + seeded stress matrix against baseline
      [--id ID] [--seeds 3] [--browser FILE] [--device FILE] [--camera DIRECTORY]
      [--mutations FILE]
  browser --out PATH           Run rendered/scoring integration checks
  mutations --out PATH         Prove private runtime tests catch known bad behavior
  explore --out PATH           Map amplitude, stroke duration, sensor rate and phase
  contracts --out PATH         Check depth, occlusion and playing-hand input contracts
  verify-approved-live --out PATH   Read-only hash check of ALL approved public aliases
  import-video --file VIDEO --sport SPORT [--id ID] [--fps 15]
      [--kind camera-video|screen-recording-proxy] [--crop W:H:X:Y] [--mirror]
      [--start SECONDS] [--end SECONDS]
  replay-camera --file VIDEO --sport SPORT --out PATH [--seconds 15]
      [--fps native|NUMBER] [--long-edge PIXELS] [--kind camera-video|screen-recording-proxy]
                               Feed video through the actual game camera pipeline
  import-session --file JSON [--replace]   Validate and archive annotation revisions
  review [--port PORT]          Local video/skeleton annotation workbench
  capture --sport SPORT [--port PORT] [--host 127.0.0.1]
                               Run the game with an opt-in local tracking recorder
  prepare --report FILE --out PATH        Stage ONLY if the complete gate passes
  publish --seal FILE [--app SPORT]       Verify seal, then publish that exact output
  verify-live --seal FILE                 Hash-check published files

Global: --config PATH (default sports-lab/config.json)
Browser: SPORTS_BROWSER_CHANNEL=chrome (or installed Playwright Chromium by default)
No command silently marks missing labels/device evidence as passed. run exits 2
for BLOCKED, 1 for FAIL/invalid input, 0 only for PASS. No run command publishes.
`;
function parse(argv){const [command='help',...rest]=argv,opts={};for(let i=0;i<rest.length;i++){if(!rest[i].startsWith('--'))throw Error(`Unexpected argument ${rest[i]}`);const key=rest[i].slice(2);opts[key]=rest[i+1]&&!rest[i+1].startsWith('--')?rest[++i]:true;}return {command,opts};}
export async function main(argv) {
  const {command,opts}=parse(argv);if(['help','--help','-h'].includes(command)){console.log(help);return;}
  const required=k=>{if(typeof opts[k]!=='string')throw Error(`--${k} is required`);return opts[k];};
  const config=await loadConfig(opts.config||path.join(home,'sports-lab/config.json'));
  const numeric=(key,fallback)=>{const n=opts[key]===undefined?fallback:Number(opts[key]);if(!Number.isFinite(n))throw Error(`Invalid --${key}`);return n;};
  if(command==='doctor') {
    for(const [sport,app]of Object.entries(config.apps)){const source=await sourceManifest(app.root);console.log(`${sport}: ${app.root}\n  ${source.sha256} · ${Object.keys(source.files).length} files · installed dependency lock ${source.dependencies?'present':'MISSING'}`);}
    console.log(`Corpus: ${config.corpus}\nBaseline: ${config.baseline}`);return;
  }
  if(command==='snapshot'){const {snapshot}=await import('./lib/snapshot.mjs');const out=path.resolve(opts.out||config.baseline);await snapshot(config,out);console.log(`Frozen baseline: ${out}`);return;}
  if(command==='run') {
    const {run}=await import('./lib/run.mjs');const seeds=numeric('seeds',3);if(!Number.isInteger(seeds)||seeds<1||seeds>100)throw Error('seeds must be 1–100');
    const result=await run(config,{id:opts.id,seeds,seed:numeric('seed',20261012),build:!!opts.build,soak:!!opts.soak,browserFile:opts.browser,deviceFile:opts.device,cameraDirectory:opts.camera,mutationFile:opts.mutations});process.exitCode=result.report.gate.decision==='PASS'?0:result.report.gate.decision==='BLOCKED'?2:1;return;
  }
  if(command==='import-session') {
    const file=path.resolve(required('file')),session=validateSession(await readJSON(file));await mkdir(config.corpus,{recursive:true});const destination=path.join(config.corpus,`${session.id}.session.json`);
    if(await exists(destination)){if(!opts.replace)throw Error('Session exists; use --replace to archive the old revision.');const old=await readFile(destination);await writeJSON(path.join(config.corpus,'.history',`${session.id}-${hash(old)}.json`),JSON.parse(old));}
    await writeJSON(destination,session);console.log(`Imported ${session.id}: ${session.annotations.status}, ${session.source.kind}, ${session.split}`);return;
  }
  if(command==='import-video'){const {importVideo}=await import('./lib/video.mjs');await importVideo(config,{file:required('file'),sport:required('sport'),id:opts.id,kind:opts.kind,fps:numeric('fps',15),crop:opts.crop,mirror:!!opts.mirror,start:numeric('start',0),end:opts.end===undefined?undefined:numeric('end'),channel:process.env.SPORTS_BROWSER_CHANNEL});return;}
  if(command==='replay-camera'){const {replayCamera}=await import('./browser/camera-video.mjs');const result=await replayCamera(config,{file:required('file'),sport:required('sport'),out:path.resolve(required('out')),seconds:numeric('seconds',15),kind:opts.kind,crop:opts.crop,mirror:!!opts.mirror,fps:opts.fps??'native',longEdge:opts['long-edge']===undefined?undefined:numeric('long-edge'),channel:process.env.SPORTS_BROWSER_CHANNEL});if(!result.passed)process.exitCode=1;return;}
  if(command==='review'){const {review}=await import('./lib/review.mjs');const server=await review(config,{port:numeric('port',0)});process.on('SIGINT',()=>server.close());return;}
  if(command==='capture') {
    const sport=required('sport');if(!config.apps[sport])throw Error('Unknown sport');
    const {startPreview}=await import('./browser/preview.mjs');const server=await startPreview(sport,config.apps[sport].root,{port:numeric('port',0),host:opts.host||'127.0.0.1',cacheDir:path.join(config.runs,'.cache',sport),production:true});
    console.log(`Open ${server.url}/?lab=1&debug=1${sport==='boxing'?'#dojo':''}\nRecording is off until Record tracking is pressed. Camera needs a secure context on a phone; use an existing trusted HTTPS development endpoint. No uploads are performed.`);process.on('SIGINT',()=>server.close());return;
  }
  if(command==='browser'){const {browserSuite}=await import('./browser/suite.mjs');const result=await browserSuite(config,path.resolve(required('out')));process.exitCode=result.cases.every(c=>c.status==='PASS')?0:1;return;}
  if(command==='mutations'){const {mutationSuite}=await import('./browser/mutation-suite.mjs');const result=await mutationSuite(config,path.resolve(required('out')));process.exitCode=result.passed?0:1;return;}
  if(command==='explore'){const {explore}=await import('./lib/explore.mjs');await explore(config,path.resolve(required('out')));return;}
  if(command==='contracts'){const {runtimeContracts}=await import('./lib/contracts.mjs');const r=await runtimeContracts(config,path.resolve(required('out')));process.exitCode=r.passed?0:1;return;}
  if(command==='verify-approved-live'){const {verifyApprovedLive}=await import('./lib/live-approved.mjs');const r=await verifyApprovedLive(config,path.resolve(required('out')));process.exitCode=r.passed?0:1;return;}
  if(['prepare','publish','verify-live'].includes(command)) {
    const release=await import('./lib/release.mjs');
    if(command==='prepare'){const seal=await release.prepareRelease(config,{reportFile:path.resolve(required('report')),destination:path.resolve(required('out'))});console.log(`Sealed ${Object.keys(seal.apps).length} builds. Nothing published.`);}
    if(command==='publish')await release.publish(config,{sealFile:path.resolve(required('seal')),app:opts.app});
    if(command==='verify-live'){const results=await release.verifyLive(config,path.resolve(required('seal')));console.log(`${results.filter(r=>r.passed).length}/${results.length} live files match`);if(results.some(r=>!r.passed))process.exitCode=1;}return;
  }
  throw Error(`Unknown command ${command}\n${help}`);
}
