import assert from'node:assert/strict';import{chromium}from'playwright';import{writeFile}from'node:fs/promises';
const intervalMs=Number(process.env.BOXING_INPUT_MS||33);
const imageOnly=process.env.BOXING_IMAGE_ONLY==='1';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})}),results=[],errors=[];let page;
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow');window.__cueAudit=[];addEventListener('DOMContentLoaded',()=>{let previous='';new MutationObserver(()=>{const text=document.querySelector('.boxing-cue')?.textContent;if(!text||text===previous)return;previous=text;const t=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&!t.hitTime);window.__cueAudit.push({at:performance.now(),text,target:t?{id:t.id,presentedAt:t.presentedAt}:null})}).observe(document.body,{subtree:true,childList:true,characterData:true})})});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 // The real guide unlocks and warms audio on a trusted tap before a round.
 // Mirror that activation; a first-ever AudioContext startup is not mitt logic.
 await page.evaluate(()=>{const b=document.createElement('button');b.textContent='Prepare audio';b.style.cssText='position:fixed;z-index:9999;top:0;left:0';b.onclick=()=>b.remove();document.body.append(b)});
 await page.getByRole('button',{name:'Prepare audio',exact:true}).click();

 await page.waitForFunction(()=>{const t=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&t.presentedAt);const i=window.boxingTrace?.export().events.findLast(e=>e.kind==='intent');return t&&i?.sampleAt>t.presentedAt&&i.left.armed&&performance.now()-i.at<100},null,{timeout:30000});
 const audit=await page.evaluate(()=>window.__cueAudit);assert.ok(audit.some(a=>a.text.includes('NEXT MITT')));assert.ok(audit.filter(a=>a.text.includes('JAB · LEFT')).every(a=>a.target?.presentedAt));results.push('no punch-now instruction before the first mitt participates in rendering');
 // Publish immutable camera packets. Mutating the next fixture pose must not
 // change an already delivered frame before its next camera tick.
 await page.evaluate(intervalMs=>{window.__loss=true;window.latestLandmarksData=window.__pose.map(q=>({...q}));window.__delivered={};window.__mark=null;window.__feed=setInterval(()=>{const p=window.__pose.map(q=>({...q})),at=performance.now(),seq=(window.latestWristData?.seq||0)+1;window.latestWristData={l:{...p[15]},r:{...p[16]},t:at/1000,arrivedAt:at,aspect:390/844,seq};window.latestLandmarksData=p;if(window.__mark&&!window.__delivered[window.__mark])window.__delivered[window.__mark]={seq,at};window.boxingTrace.record('pose',{seq,sampleAt:at,arrivedAt:at,source:'response-browser-driver',landmarks:p})},intervalMs)},intervalMs);
 for(const side of['LEFT','RIGHT']){
  await page.waitForFunction(side=>{const t=window.boxingGameState.targets.find(t=>t.active&&!t.resolved&&t.presentedAt&&t.side===side);const i=window.boxingTrace.export().events.findLast(e=>e.kind==='intent');return t&&i?.sampleAt>t.presentedAt&&i[side==='LEFT'?'left':'right'].armed},side,{timeout:6000});
  const targetId=await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved).id);
  await page.evaluate(({side,imageOnly})=>{const left=side==='LEFT',w=window.__pose[left?15:16],e=window.__pose[left?13:14];w.x+=(left?-1:1)*.012;w.y+=.018;w.z=imageOnly?0:-.48;e.y-=.08;e.z=imageOnly?0:-.15;window.__mark=side},{side,imageOnly});
  await page.waitForFunction(id=>window.boxingGameState.outcomes.some(e=>e.targetId===id&&e.kind==='hit'),targetId,{timeout:2000});
  const sample=await page.evaluate(({side,id})=>{const es=window.boxingTrace.export().events,score=es.find(e=>e.kind==='score'&&e.targetId===id),intent=es.find(e=>e.kind==='intent'&&e.seq===score.seq),visual=es.find(e=>e.kind==='target-visual-hit'&&e.targetId===id);return {first:window.__delivered[side],score,intent:intent[side==='LEFT'?'left':'right'],visual}}, {side,id:targetId});
  assert.equal(sample.score.seq,sample.first.seq,'first delivered peak should score');assert.equal(sample.intent.features[imageOnly?'fastImage':'fastAxial'],true);assert.ok(sample.visual,'mitt should react without waiting for a React prop');assert.equal(sample.visual.seq,sample.score.seq);assert.ok(sample.visual.at-sample.score.at<35);results.push({case:side+' axial peak',imageOnly,seq:sample.score.seq,visualDelayMs:sample.visual.at-sample.score.at,propHitTime:sample.visual.propHitTime});
  await page.waitForFunction(({side,token})=>window.boxingTrace.export().events.some(e=>e.kind==='gloves'&&e[side==='LEFT'?'left':'right'].committedSample?.startsWith(token+':')),{side,token:sample.intent.tokenId},{timeout:500});
  const glove=await page.evaluate(({side,token})=>{const es=window.boxingTrace.export().events,key=side==='LEFT'?'left':'right',v=es.find(e=>e.kind==='gloves'&&e[key].committedSample?.startsWith(token+':')),pose=es.find(e=>e.kind==='pose'&&e.seq===v.seq),stage=es.findLast(e=>e.kind==='frame').inputStage,w=pose.landmarks[side==='LEFT'?15:16];return {seq:v.seq,position:v[key].position,expected:[(.5-w.x)*stage.width,(.5-w.y)*stage.height+.08]}},{side,token:sample.intent.tokenId});
  assert.ok(Math.abs(glove.position[0]-glove.expected[0])<1e-6);assert.ok(Math.abs(glove.position[1]-glove.expected[1])<1e-6);results.push({case:side+' committed glove follows the measured peak',intervalMs,seq:glove.seq});
  await page.waitForTimeout(180);assert.equal(await page.evaluate(id=>window.boxingGameState.outcomes.filter(e=>e.targetId===id&&e.kind==='hit').length,targetId),1);
 }
 await page.evaluate(()=>{for(const[i,x,y]of[[13,.35,.55],[14,.65,.55],[15,.42,.31],[16,.58,.31]])Object.assign(window.__pose[i],{x,y,z:0});window.__mark=null});
 await page.waitForFunction(()=>window.boxingTrace.export().events.some(e=>e.kind==='phase-change'&&e.to==='READ'),null,{timeout:4000});
 // The first delivered post-cue pose is already slipped: no artificial neutral
 // frames are inserted after the telegraph to make calibration easier.
 await page.evaluate(()=>{window.__pose[0].x+=.08;window.__pose[11].x+=.07;window.__pose[12].x+=.07});
 await page.waitForFunction(()=>window.boxingGameState.stats.dodges===1,null,{timeout:1500});await page.waitForTimeout(400);assert.equal(await page.evaluate(()=>window.boxingGameState.stats.dodges),1);results.push('an immediate post-cue slip is recognized once, including when its first delivered pose is already moving');
 assert.deepEqual(errors,[]);
}finally{
 if(page){await writeFile(out+'/boxing-response-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export()).catch(String)));await writeFile(out+'/boxing-response-cues.json',JSON.stringify(await page.evaluate(()=>window.__cueAudit).catch(String)));await page.screenshot({path:out+'/boxing-response.png'}).catch(()=>{})}
 await writeFile(out+'/browser-boxing-response.json',JSON.stringify({results,errors},null,2));await browser.close();
}
console.log(JSON.stringify({results}));
