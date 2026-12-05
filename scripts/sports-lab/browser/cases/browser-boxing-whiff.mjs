import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');const browser=await chromium.launch({headless:true,channel:process.env.SPORTS_BROWSER_CHANNEL||'chrome'});let page;const results=[];
try{
 page=await browser.newPage({viewport:{width:390,height:844}});await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow')});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__pose,{},{timeout:60000});
 await page.evaluate(()=>{window.__pose[15].y=window.__pose[16].y=.18});await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved));await page.waitForTimeout(250);
 const gesture=(x0,y0,x1,y1,duration=180)=>page.evaluate(({x0,y0,x1,y1,duration})=>new Promise(resolve=>{const start=performance.now(),w=window.__pose[15],id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/duration);w.x=x0+(x1-x0)*t;w.y=y0+(y1-y0)*t;if(t>=1){clearInterval(id);resolve()}},8)}),{x0,y0,x1,y1,duration});
 await gesture(.42,.18,.33,.10);await page.waitForTimeout(80);
 assert.equal(await page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length),0);
 assert.ok(await page.evaluate(()=>window.boxingTrace.export().events.some(e=>e.kind==='contact'&&e.left.decision==='outside-ring'&&e.left.intent.isPunching)));results.push('a recognized off-ring punch scores zero and leaves the target active');
 await gesture(.33,.10,.42,.18);await page.waitForTimeout(260);
 await gesture(.42,.18,.33,.385,220);await page.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===1,{},{timeout:2000});
 await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length),1);results.push('after whiff and recovery, a fresh sweep into the same ring scores once without a re-entry latch');
}finally{if(page)await writeFile(out+'/boxing-whiff-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export())));await writeFile(out+'/browser-boxing-whiff.json',JSON.stringify({results},null,2));await browser.close()}
console.log(JSON.stringify({results}));
