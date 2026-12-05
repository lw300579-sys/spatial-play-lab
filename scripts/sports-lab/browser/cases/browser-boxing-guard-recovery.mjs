import assert from'node:assert/strict';import{chromium}from'playwright';import{writeFile}from'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})}),results=[],errors=[];let page;
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow')});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 // Warm the real first-mitt/impact shaders before the measured round. A long
 // first compile otherwise resets tracking and accidentally clears the bug.
 await page.waitForFunction(()=>{const t=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&t.presentedAt),i=window.boxingTrace?.export().events.findLast(e=>e.kind==='intent');return t&&i?.sampleAt>t.presentedAt&&i.left.armed&&performance.now()-i.at<100},null,{timeout:30000});
 await page.evaluate(()=>new Promise(resolve=>{const start=performance.now(),timer=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180),w=window.__pose[15];w.x=.42-.09*t;w.y=.31+.075*t;window.__pose[13].y=.55-.10*t;if(t===1){clearInterval(timer);resolve()}},8)}));
 await page.waitForFunction(()=>window.boxingGameState.outcomes.some(e=>e.kind==='hit'),null,{timeout:2000});await page.waitForTimeout(800);
 await page.evaluate(()=>{window.__pose[15].x=.42;window.__pose[16].x=.58;window.__pose[15].y=window.__pose[16].y=.22;window.__pose[13].y=window.__pose[14].y=.48;window.resetGameSystems(['boxing']);window.boxingTrace.clear()});
 await page.waitForFunction(()=>window.boxingTrace?.export().events.findLast(e=>e.kind==='intent')?.left.armed,null,{timeout:30000});
 // Lower the initially learned high guard while the opening cue is preparing.
 // This can mint an unusable pre-cue token. No target/token is edited by the test.
 await page.evaluate(()=>new Promise(resolve=>{const start=performance.now(),timer=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);window.__pose[15].y=window.__pose[16].y=.22+.13*t;window.__pose[13].y=window.__pose[14].y=.48+.12*t;if(t===1){clearInterval(timer);resolve()}},8)}));
 await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved&&t.presentedAt),null,{timeout:6000});
 await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>window.boxingGameState.outcomes.filter(e=>e.kind==='hit').length),0,'settling into a lower guard must not clear the new mitt');
 await page.waitForFunction(()=>window.boxingTrace.export().events.findLast(e=>e.kind==='intent')?.left.armed,null,{timeout:800});results.push('a lower folded guard recovers the opening hand without returning to its original high calibration');
 for(const side of['LEFT','RIGHT']){
  await page.waitForFunction(side=>{const t=window.boxingGameState.targets.find(t=>t.active&&!t.resolved&&t.presentedAt&&t.side===side);const i=window.boxingTrace.export().events.findLast(e=>e.kind==='intent');return t&&i?.sampleAt>t.presentedAt&&i[side==='LEFT'?'left':'right'].armed},side,{timeout:2000});
  const id=await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved).id);
  await page.evaluate(side=>new Promise(resolve=>{const left=side==='LEFT',w=window.__pose[left?15:16],e=window.__pose[left?13:14],start=performance.now(),timer=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=(left?.42:.58)+(left?-1:1)*.09*t;w.y=.35+.025*t;e.y=.60-.10*t;if(t===1){clearInterval(timer);resolve()}},8)}),side);
  await page.waitForFunction(id=>window.boxingGameState.outcomes.some(e=>e.targetId===id&&e.kind==='hit'),id,{timeout:700});
  await page.waitForTimeout(250);assert.equal(await page.evaluate(id=>window.boxingGameState.outcomes.filter(e=>e.targetId===id&&e.kind==='hit').length,id),1);results.push(side+' first punch from the changed guard scores once');
 }
 assert.deepEqual(errors,[]);
}finally{if(page){await writeFile(out+'/boxing-guard-recovery-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export()).catch(String)));await page.screenshot({path:out+'/boxing-guard-recovery.png'}).catch(()=>{})}await writeFile(out+'/browser-boxing-guard-recovery.json',JSON.stringify({results,errors},null,2));await browser.close()}
console.log(JSON.stringify({results}));
