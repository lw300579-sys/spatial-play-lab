import path from 'node:path';
import {readFile,mkdir,copyFile} from 'node:fs/promises';
import {readJSON,writeJSON,hash,files,sourceManifest,treeManifest,exists} from './io.mjs';
import {verifySnapshot,fingerprintHarness} from './snapshot.mjs';
import {harnessRoot} from './run.mjs';
import {evaluateGate} from './gate.mjs';
import {command} from './process.mjs';
export async function verifyReleaseInputs(config,reportFile) {
  const report=await readJSON(reportFile),policy=await readJSON(config.policy);
  if(report.schemaVersion!==1)throw new Error('Unsupported report version');
  if(hash(policy)!==report.policySha256)throw new Error('Policy changed after testing');
  if(await fingerprintHarness(harnessRoot)!==report.harnessSha256)throw new Error('Test harness changed after testing');
  if(hash(await verifySnapshot(config.baseline))!==report.baselineId)throw new Error('Baseline changed after testing');
  const corpus={};if(await exists(config.corpus))for(const file of await files(config.corpus))if(file.endsWith('.session.json'))corpus[path.relative(config.corpus,file)]=hash(await readFile(file));
  if(hash(corpus)!==report.corpusSha256)throw new Error('Corpus or annotations changed after testing');
  for(const [sport,{root}]of Object.entries(config.apps)) {
    if((await sourceManifest(root)).sha256!==report.candidate[sport]?.source.sha256)throw new Error(`${sport} source/dependencies changed after testing`);
    if(report.candidate[sport]?.source.context&&(await sourceManifest(root)).context.sha256!==report.candidate[sport].source.context.sha256)throw Error(`${sport} root build configuration changed after testing`);
    if((await treeManifest(path.join(root,'dist'))).sha256!==report.candidate[sport]?.dist?.sha256)throw new Error(`${sport} production build changed after testing`);
  }
  for(const evidence of report.externalEvidence||[])if(hash(await readFile(evidence.path))!==evidence.sha256)throw new Error('External evidence changed after testing');
  const gate=evaluateGate(report,policy,report.evidence);
  if(gate.decision!=='PASS')throw new Error(`Release ${gate.decision}: ${gate.failures.length} failures, ${gate.blockers.length} missing evidence items. See ${reportFile}`);
  return report;
}
export async function prepareRelease(config,{reportFile,destination}) {
  const report=await verifyReleaseInputs(config,reportFile);
  if(await exists(destination))throw new Error('Release directory already exists; refusing to overwrite it.');
  await mkdir(destination,{recursive:true});const apps={};
  for(const [sport,{root}]of Object.entries(config.apps)) {
    const project=await readJSON(path.join(root,'.vercel/project.json'));
    const folder=path.join(destination,sport),staticDir=path.join(folder,'.vercel/output/static');await mkdir(staticDir,{recursive:true});
    const manifest=report.candidate[sport].dist;
    for(const relative of Object.keys(manifest.files)) {
      if(/(?:^|\/)(?:replay|verification|recording)[^/]*\.(?:html|json|mp4|mov|webm)$/i.test(relative)||/\.(?:session\.json|mov)$/i.test(relative))throw new Error(`Private/test artifact in production build: ${relative}`);
      const target=path.join(staticDir,relative);await mkdir(path.dirname(target),{recursive:true});await copyFile(path.join(root,'dist',relative),target);
    }
    if((await treeManifest(staticDir)).sha256!==manifest.sha256)throw new Error(`Build changed during staging: ${sport}`);
    await writeJSON(path.join(folder,'.vercel/project.json'),project);
    const cfg=await readJSON(path.join(root,'vercel.json'));
    const routes=(cfg.headers||[]).map(h=>({src:h.source,headers:Object.fromEntries(h.headers.map(v=>[v.key,v.value])),continue:true}));
    routes.push({src:'/(?:|index.html|sw.js)',headers:{'Cache-Control':'public, max-age=0, must-revalidate'},continue:true},{handle:'filesystem'},{src:'/[^.]*',dest:'/index.html'});
    await writeJSON(path.join(folder,'.vercel/output/config.json'),{version:3,routes});
    apps[sport]={projectId:project.projectId,orgId:project.orgId,publicUrl:config.apps[sport].publicUrl,stagingSha256:(await treeManifest(path.join(folder,'.vercel'))).sha256,dist:manifest};
  }
  const seal={schemaVersion:1,createdAt:new Date().toISOString(),reportFile:path.resolve(reportFile),reportSha256:hash(await readFile(reportFile)),apps};
  await writeJSON(path.join(destination,'seal.json'),seal);return seal;
}
export async function verifySeal(config,sealFile) {
  const seal=await readJSON(sealFile);if(seal.schemaVersion!==1||!seal.apps||Object.keys(seal.apps).sort().join(',')!==Object.keys(config.apps).sort().join(','))throw new Error('Invalid seal: exactly the configured apps are required');
  if(hash(await readFile(seal.reportFile))!==seal.reportSha256)throw new Error('Run report changed after sealing');
  const report=await verifyReleaseInputs(config,seal.reportFile);
  for(const [sport,entry]of Object.entries(seal.apps)) {
    if(hash(entry.dist)!==hash(report.candidate[sport].dist)||entry.publicUrl!==config.apps[sport].publicUrl)throw new Error(`Sealed build/URL does not match tested candidate: ${sport}`);
    if((await treeManifest(path.join(path.dirname(sealFile),sport,'.vercel/output/static'))).sha256!==entry.dist.sha256)throw new Error(`Staged build differs from tested build: ${sport}`);
    const stagedProject=await readJSON(path.join(path.dirname(sealFile),sport,'.vercel/project.json'));
    if(stagedProject.projectId!==entry.projectId||stagedProject.orgId!==entry.orgId)throw new Error(`Staged target mismatch: ${sport}`);
    if((await treeManifest(path.join(path.dirname(sealFile),sport,'.vercel'))).sha256!==entry.stagingSha256)throw new Error(`Staged output changed: ${sport}`);
    const project=await readJSON(path.join(config.apps[sport].root,'.vercel/project.json'));
    if(project.projectId!==entry.projectId||project.orgId!==entry.orgId)throw new Error(`Vercel target changed: ${sport}`);
  }
  return seal;
}
export async function publish(config,{sealFile,app}) {
  const seal=await verifySeal(config,sealFile);const names=app?[app]:Object.keys(seal.apps);if(names.some(n=>!seal.apps[n]))throw new Error('Unknown sealed app');
  const cli=process.env.SPORTS_VERCEL_CLI;const executable=cli?process.execPath:'vercel',prefix=cli?[cli]:[];
  for(const sport of names) {
    // Recheck immediately before each external mutation; no stale PASS shortcut.
    await verifySeal(config,sealFile);
    const cwd=path.join(path.dirname(sealFile),sport);
    const result=await command(executable,[...prefix,'deploy','--prebuilt','--prod','--yes','--json'],{cwd,timeoutMs:600000,log:path.join(path.dirname(sealFile),`${sport}-deployment.log`)});
    if(!result.passed)throw new Error(`${sport} deployment failed; inspect deployment log before retrying`);
    await writeJSON(path.join(path.dirname(sealFile),`${sport}-deployment.json`),JSON.parse(result.stdout));
  }
}
export async function verifyLive(config,sealFile) {
  const seal=await verifySeal(config,sealFile),results=[];
  for(const [sport,entry]of Object.entries(seal.apps))for(const [file,expected]of Object.entries(entry.dist.files)) {
    let error;for(let attempt=0;attempt<3;attempt++)try {const response=await fetch(`${entry.publicUrl}/${file==='index.html'?'':file}`,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`HTTP ${response.status}`);if(hash(Buffer.from(await response.arrayBuffer()))!==expected)throw Error('SHA-256 mismatch');error=null;break;}catch(e){error=String(e);}
    results.push({sport,file,passed:!error,error});
  }
  await writeJSON(path.join(path.dirname(sealFile),'live-verification.json'),results);return results;
}
