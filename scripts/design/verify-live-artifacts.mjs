import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const apps={tennis:'https://artennisgame.vercel.app',baseball:'https://ar-baseball.vercel.app',jiku:'https://posture-app-nms-projects-e9ba3578.vercel.app'};
const results=[];
for(const [app,base] of Object.entries(apps)) {
 const manifest=JSON.parse(await readFile(`.artifacts/design/vercel-release/${app}/tested-build-hashes.json`,'utf8'));
 for(const [file,expected] of Object.entries(manifest)) {
  let failure;
  for(let attempt=0;attempt<3;attempt++) {
   try {
    const response=await fetch(`${base}/${file==='index.html'?'':file}`,{signal:AbortSignal.timeout(30000)});
    assert.equal(response.status,200,`${app}/${file} status`);
    const bytes=Buffer.from(await response.arrayBuffer());
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert.equal(hash,expected,`${app}/${file} content differs from tested build`);
    if(file.endsWith('.js'))assert.match(response.headers.get('content-type')||'',/javascript/);
    if(file.endsWith('.wasm'))assert.match(response.headers.get('content-type')||'',/wasm/);
    results.push({app,file,passed:true,sha256:hash});failure=null;break;
   }catch(error){failure=String(error);}
  }
  if(failure)results.push({app,file,passed:false,error:failure});
 }
 console.log(app,results.filter(r=>r.app===app&&r.passed).length+'/'+Object.keys(manifest).length,'live files match tested build');
}
await writeFile('.artifacts/design/vercel-release/live-artifact-verification.json',JSON.stringify(results,null,2));
if(results.some(r=>!r.passed))process.exitCode=1;
