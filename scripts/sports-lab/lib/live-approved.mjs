import path from 'node:path';
import {mkdir} from 'node:fs/promises';
import {readJSON,writeJSON,treeManifest,exists,hash} from './io.mjs';
import {verifySnapshot} from './snapshot.mjs';
export function approvedTargets(approval,config) {
  const targets=new Map();
  for(const d of approval.deployments){const sport=d.app==='baseball-phone'?'baseball':d.app;if(!config.apps[sport])throw Error(`Unknown approved app ${d.app}`);const u=new URL(d.url);if(u.protocol!=='https:')throw Error('Approved targets require HTTPS');u.hash='';targets.set(u.href,{sport,url:u.href,expectedDistSha256:d.distSha256});}
  for(const [sport,app]of Object.entries(config.apps)){const u=new URL(app.publicUrl);u.hash='';const reference=approval.deployments.find(d=>d.app===sport);if(!reference)throw Error(`Missing approval for ${sport}`);if(!targets.has(u.href))targets.set(u.href,{sport,url:u.href,expectedDistSha256:reference.distSha256});}
  return [...targets.values()];
}
export async function verifyApprovedLive(config,out) {
  if(await exists(out))throw Error('Live verification output exists');await mkdir(out,{recursive:true});
  await verifySnapshot(config.baseline);
  const approval=await readJSON(path.join(path.dirname(config.configFile),'approved-baseline.json'));
  const targets=approvedTargets(approval,config),manifests={};
  for(const t of targets){const m=manifests[t.sport]??=await treeManifest(path.join(config.baseline,t.sport,'dist'));if(m.sha256!==t.expectedDistSha256)throw Error(`Frozen ${t.sport} build differs from approved production identity`);}
  const results=[];
  // Four reads at once; retain each failure. Hash actual responses, including
  // HTML. Do not infer alias synchronization from a successful deployment call.
  const jobs=targets.flatMap(t=>Object.entries(manifests[t.sport].files).map(([file,expected])=>({...t,file,expected})));
  let next=0;
  await Promise.all(Array.from({length:4},async()=>{while(next<jobs.length){const j=jobs[next++],url=new URL(j.file==='index.html'?'':j.file,j.url).href;let result;
    try{const r=await fetch(url,{signal:AbortSignal.timeout(30000),cache:'no-store'}),actual=hash(Buffer.from(await r.arrayBuffer()));result={...j,requestedUrl:url,status:r.status,actual,passed:r.ok&&actual===j.expected};}catch(e){result={...j,passed:false,error:String(e)};}results.push(result);
  }}));
  results.sort((a,b)=>a.url.localeCompare(b.url)||a.file.localeCompare(b.file));
  const report={kind:'approved-production-file-verification',createdAt:new Date().toISOString(),targets,total:results.length,matched:results.filter(r=>r.passed).length,passed:results.every(r=>r.passed),results};
  await writeJSON(path.join(out,'live-approved.json'),report);console.log(`${report.matched}/${report.total} public files match the frozen approval across ${targets.length} aliases`);return report;
}
