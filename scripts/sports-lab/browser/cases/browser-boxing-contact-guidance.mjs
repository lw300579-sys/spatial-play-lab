import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});let page;const results=[],errors=[];
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow')});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>{const t=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&t.presentedAt);return t&&window.boxingTrace?.export().events.findLast(e=>e.kind==='intent')?.right.armed},null,{timeout:30000});
 const id=await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved).id);
 const label=await page.evaluate(()=>{let found;window.__boxingView.scene.traverse(o=>{if(o.text==='LEFT')found={text:o.text,color:o.color}});return found});assert.equal(label?.text,'LEFT');results.push('the mitt spells out its required hand in the stable hand accent');
 // Let cold font/target shaders finish, then require a newly prepared packet.
 // Reusing the pre-compile armed sample would test a tracking reset instead.
 await page.waitForTimeout(650);
 await page.waitForFunction(()=>{const i=window.boxingTrace.export().events.findLast(e=>e.kind==='intent');return i?.right.armed&&performance.now()-i.at<100},null,{timeout:3000});
 await page.evaluate(()=>new Promise(resolve=>{const w=window.__pose[16],start=performance.now(),timer=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=.58-.15*t;w.y=.31+.075*t;if(t===1){clearInterval(timer);resolve()}},8)}));
 await page.waitForFunction(()=>document.querySelector('.boxing-cue')?.textContent.includes('Use your LEFT hand'),null,{timeout:1200});
 assert.equal(await page.evaluate(()=>window.boxingGameState.score),0);assert.ok(await page.evaluate(id=>window.boxingGameState.targets.some(t=>t.id===id&&t.active&&!t.resolved&&!t.hitTime),id));
 const prompts=await page.evaluate(()=>window.boxingTrace.export().events.filter(e=>e.kind==='contact-guidance'));assert.equal(prompts.length,1);assert.equal(prompts[0].side,'RIGHT');assert.equal(prompts[0].expectedSide,'LEFT');
 await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.boxingTrace.export().events.filter(e=>e.kind==='contact-guidance').length),1);results.push('a fresh opposite-hand overlap explains the requested hand once and leaves score, cue and tokens unconsumed');
 await page.evaluate(()=>{window.__pose[16].x=.58;window.__pose[16].y=.31});await page.waitForTimeout(400);
 await page.evaluate(()=>new Promise(resolve=>{const w=window.__pose[15],start=performance.now(),timer=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=.42-.09*t;w.y=.31+.075*t;if(t===1){clearInterval(timer);resolve()}},8)}));
 await page.waitForFunction(id=>window.boxingGameState.outcomes.some(e=>e.targetId===id&&e.kind==='hit'),id,{timeout:1200});
 await page.waitForFunction(()=>!document.querySelector('.boxing-cue')?.textContent.includes('Use your LEFT hand'),null,{timeout:600});results.push('the correct hand still scores the same mitt once and clears the prompt');assert.deepEqual(errors,[]);
}finally{if(page){await writeFile(out+'/boxing-contact-guidance-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export()).catch(String)));await page.screenshot({path:out+'/boxing-contact-guidance.png'}).catch(()=>{})}await writeFile(out+'/browser-boxing-contact-guidance.json',JSON.stringify({results,errors},null,2));await browser.close()}
console.log(JSON.stringify({results}));
