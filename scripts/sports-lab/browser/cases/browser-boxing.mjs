const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
const results=[];
try {
 for(const style of ['shadow','trainer']) {
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];
 page.on('pageerror',e=>{errors.push(String(e));console.log('PAGE ERROR',String(e));});
 await page.addInitScript(style=>localStorage.setItem('jiku:boxing-style',style),style);
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved),{},{timeout:60000}).catch(async e=>{console.log('INITIAL STATE',await page.evaluate(()=>({game:window.boxingGameState,wrist:window.latestWristData,pose:window.__pose})));throw e});
 const wait=ms=>page.waitForTimeout(ms);
 // Monocular depth noise while both fists remain still must never score.
 await page.evaluate(()=>{window.__noise=setInterval(()=>{window.__pose[15].z=Math.sin(performance.now())*.8;window.__pose[16].z=Math.cos(performance.now())*.8;},33)});
 await wait(6500);
 assert.equal(await page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length),0);
 results.push(`${style}: held guard plus depth noise scores zero over 6.5 seconds`);
 await page.evaluate(()=>{clearInterval(window.__noise);window.__pose[15].z=window.__pose[16].z=0;});
 await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.pos.z> -1.5&&t.side==='LEFT'),{},{timeout:18000});
 await wait(250);
 await page.evaluate(()=>new Promise(resolve=>{
  const p=window.__pose[15],start=performance.now();
  const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/200);p.x=.42-.09*t;p.y=.31+.075*t;if(t===1){clearInterval(id);resolve();}},16);
 }));
 await page.waitForFunction(()=>window.boxingGameState.outcomes.some(t=>t.kind==='hit'),{},{timeout:2000});
 const hits=await page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length);
 assert.equal(hits,1);await wait(1000);
 assert.equal(await page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length),1);
 results.push(`${style}: deliberate jab scores once; holding extension cannot score again`);
 if(style==='shadow') {
  await page.evaluate(()=>{window.__pose[15].x=.42;window.__pose[15].y=.31;});
  await page.getByText('CROSS · RIGHT',{exact:true}).waitFor({timeout:3500});
  await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.side==='RIGHT'));
  await page.evaluate(()=>{window.__loss=true;});await wait(550);
  const snap=await page.evaluate(()=>({age:window.boxingGameState.targets.find(t=>t.active&&!t.resolved)?.age,score:window.boxingGameState.score}));
  await wait(500);assert.deepEqual(await page.evaluate(()=>({age:window.boxingGameState.targets.find(t=>t.active&&!t.resolved)?.age,score:window.boxingGameState.score})),snap);
  results.push('shadow: tracking loss pauses the cue and score');
  await page.evaluate(()=>{window.__loss=false});await wait(600);
  await page.screenshot({path:outputRoot+'/boxing-cue.png'});
  const cross = async () => page.evaluate(()=>new Promise(resolve=>{
   const p=window.__pose[16],start=performance.now();
   const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/200);p.x=.58+.09*t;p.y=.31+.075*t;if(t===1){clearInterval(id);resolve();}},16);
  }));
  await cross();await page.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===2,{},{timeout:2000});
  await page.evaluate(()=>{window.__pose[16].x=.58;window.__pose[16].y=.31;});
  await page.getByText('↔ SLIP TO EITHER SIDE',{exact:true}).waitFor({timeout:3500});
  await wait(250);await page.evaluate(()=>{window.__pose[0].x=.61;});
  await page.getByText('COUNTER · CROSS · RIGHT',{exact:true}).waitFor({timeout:2500});
  assert.equal(await page.evaluate(()=>window.boxingGameState.stats.dodges),1);
  await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.side==='RIGHT'));
  await cross();await page.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===3,{},{timeout:2000});
  await page.evaluate(()=>{window.__pose[16].x=.58;window.__pose[16].y=.31;window.__pose[0].x=.5;});
  await page.getByText('RESET · HANDS UP',{exact:true}).waitFor({timeout:2500});
  assert.equal(await page.evaluate(()=>window.boxingGameState.stats.dodges),1);
  results.push('shadow: jab, cross, fresh slip and earned counter complete one exchange with exactly one defense score');

 }
 assert.deepEqual(errors,[]);await page.close();
 }
 console.log(JSON.stringify({results}));await writeFile(outputRoot+'/browser-boxing.json',JSON.stringify({results},null,2));
}finally{await browser.close();}

process.exit(0);
