import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFile,mkdir} from 'node:fs/promises';
import {sourceManifest,treeManifest} from '../lib/io.mjs';
import {mutationTransform} from './mutations.mjs';
const directory=path.dirname(fileURLToPath(import.meta.url));
export async function startPreview(sport,root,{port=0,host='127.0.0.1',cacheDir,production=false,mutation}={}) {
  if(mutation&&(mutation.sport!==sport||production))throw Error('Mutations are restricted to matching private development previews');
  const mutationState={id:mutation?.id??null,applied:0};
  const {createServer,build,preview}=await import(pathToFileURL(path.join(root,'node_modules/vite/dist/node/index.js')).href);
  const react=(await import(pathToFileURL(path.join(root,'node_modules/@vitejs/plugin-react/dist/index.js')).href)).default;
  const fingerprint=await sourceManifest(root);
  const virtualBoxing=path.join(root,'__sports_lab/boxing.tsx');
  const virtualRecorder=path.join(root,'__sports_lab/recorder.js');
  async function recorderSource(){
    const source=await readFile(path.join(directory,'recorder.js'),'utf8');
    const hookup=sport==='boxing'?`let pose=window.latestLandmarksData;Object.defineProperty(window,'latestLandmarksData',{configurable:true,get(){return pose},set(v){pose=v;observe(v,null,document.querySelector('video')?.videoWidth||640,document.querySelector('video')?.videoHeight||480,v&&window.latestWristData?window.latestWristData.t*1000:performance.now())}});`:`import {landmarkBuffer as buffer} from '/src/game/landmarkBuffer.ts'; const original=buffer.set.bind(buffer);buffer.set=(lm,world,w,h,sampleAt)=>{original(lm,world,w,h,sampleAt);observe(lm,world,w||buffer.videoWidth,h||buffer.videoHeight,buffer.sampleAt??buffer.lastUpdate);};const clear=buffer.clear.bind(buffer);buffer.clear=()=>{clear();observe(null,null,buffer.videoWidth,buffer.videoHeight,performance.now());};`;
    return `const LAB_META=${JSON.stringify({sport,sourceSha256:fingerprint.sha256})};\n${source}\n${hookup}`;
  }
  const plugin={name:'sports-lab-instrumentation',enforce:'pre',
    resolveId(id){if(id==='/__sports_lab/boxing.tsx')return virtualBoxing;if(id==='/__sports_lab/recorder.js')return virtualRecorder;},
    async load(id){if(id===virtualRecorder)return recorderSource();if(id===virtualBoxing)return await readFile(path.join(directory,'boxing-harness.tsx'),'utf8');},
    transformIndexHtml:{order:'pre',handler(html,context){return (production||context.originalUrl?.includes('lab=1'))?html.replace('</head>','<script type="module" src="/__sports_lab/recorder.js"></script></head>'):html;}},
    transform(code,id){
      if(mutation){const changed=mutationTransform(mutation,code,id);if(changed!==null){mutationState.applied++;return changed;}}
      if(sport==='boxing'&&id.endsWith('/BoxingGamification.tsx')&&!code.includes("import { boxingTrace"))return code.replace(/const hitR = !rightHandUsed && armedR && (?:\(distR < HIT_RADIUS\)|distR < HIT_RADIUS);/,`const hitR = !rightHandUsed && armedR && (distR < HIT_RADIUS);
        if(window.__enableBoxingTrace){const frames=window.__sportsLabBoxingFrames||(window.__sportsLabBoxingFrames=[]);frames.push({at:performance.now(),seq:wristSeq,targetId:t.id,side:t.side,spawnTime:t.spawnTime,hitL,hitR,distL,distR,radius:HIT_RADIUS,left:{...punchStateL,mintedAt:punchTrackers.current.left.lastPunchAt},right:{...punchStateR,mintedAt:punchTrackers.current.right.lastPunchAt},visible:{left:leftHandRef.current?.position.toArray(),right:rightHandRef.current?.position.toArray()},collision:{left:leftHandPos.toArray(),right:rightHandPos.toArray()}});if(frames.length>2000)frames.shift();}`);
      // Test-server-only observation. It neither replaces inputs nor changes game state.
      if(sport==='tennis'&&id.endsWith('/BallPhysics.tsx'))return code.replace('const ball = ballStateRef.current;', `const ball = ballStateRef.current;
        window.__sportsLabBall = () => {
          const mesh = ballMeshRef.current, halo = haloRef.current;
          if (!mesh) return null;
          const projected = mesh.position.clone().project(state.camera);
          let visible = true; for (let node = mesh; node; node = node.parent) visible = visible && node.visible;
          return { visible, haloVisible: !!halo?.visible, status: ball.status,
            x: (projected.x + 1) * state.size.width / 2, y: (1 - projected.y) * state.size.height / 2,
            inFrame: Math.abs(projected.x) < .95 && Math.abs(projected.y) < .95 && Math.abs(projected.z) < 1 };
        };`);
      if(id.endsWith('/RacketController.tsx')&&code.includes('const group = racketGroupRef.current;'))return code.replace('const serveReady = live', 'window.__sportsLabServeIntent = serveIntent; const serveReady = live').replace('const group = racketGroupRef.current;', 'const group = racketGroupRef.current; window.__sportsLabCamera = { position: camera.position.toArray(), quaternion: camera.quaternion.toArray(), fov: camera.fov }; window.__sportsLabServeReady = ballStateRef.current.status === \'serve_ready\' && ballStateRef.current.servingSide === \'player\';');
      return null;
    },
    configureServer(server){server.middlewares.use(async(req,res,next)=>{
      const url=new URL(req.url,'http://localhost');
      if(url.pathname==='/__sports_lab/recorder.js') {
        res.setHeader('Content-Type','text/javascript');res.setHeader('Cache-Control','no-store');res.end(await recorderSource());return;
      }
      if(url.pathname==='/__sports_lab/boxing.html'&&sport==='boxing'){
        res.setHeader('Content-Type','text/html');res.end(await server.transformIndexHtml(url.pathname,'<html><head></head><body style="margin:0"><div id="root"></div><script type="module" src="/__sports_lab/boxing.tsx"></script></body></html>'));return;
      }
      next();
    });}
  };
  await mkdir(cacheDir,{recursive:true});
  if(production){
    const outDir=cacheDir+'-build';
    const options={root,configFile:path.join(root,'vite.config.ts'),cacheDir,plugins:[plugin],logLevel:'warn',build:{outDir,emptyOutDir:true}};
    await build(options);
    const built=await treeManifest(outDir);
    const server=await preview({...options,preview:{host,port,strictPort:port!==0}});
    return {url:`http://127.0.0.1:${server.httpServer.address().port}`,close:()=>server.close?server.close():new Promise(resolve=>{server.httpServer.closeAllConnections();server.httpServer.close(resolve);}),fingerprint,testBuildSha256:built.sha256};
  }
  const server=await createServer({root,configFile:false,cacheDir,plugins:[react({exclude:[/node_modules/,/\/\.cache(?:\/|-)/]}),plugin],resolve:{alias:{'@':path.join(root,'src')}},server:{host,port,strictPort:port!==0,fs:{allow:[root,path.dirname(root),directory]}}});
  await server.listen();const address=server.httpServer.address();return {url:`http://${host==='0.0.0.0'?'127.0.0.1':host}:${address.port}`,close:()=>server.close(),fingerprint,mutationState};
}
