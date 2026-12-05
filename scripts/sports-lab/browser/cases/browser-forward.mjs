const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});const results=[];
try{
 for(const mode of ['shadow','trainer']){
  const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(mode=>{localStorage.setItem('jiku:boxing-style',mode);window.__enableBoxingTrace=true;},mode);
  await p.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved&&t.pos.z>-1.5&&t.side==='LEFT'));
  // A target can exist before its first shader compilation finishes. Exercise
  // the punch after actual presentation and fresh, prepared guard tracking;
  // a cold-render sample gap must retain its normal safety reset.
  await p.waitForFunction(()=>{
   const target=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&t.side==='LEFT');
   const intent=window.boxingTrace?.export().events.findLast(e=>e.kind==='intent');
   return target?.presentedAt&&intent?.sampleAt>target.presentedAt&&intent.left.armed&&performance.now()-intent.at<100;
  });
  await p.evaluate(()=>new Promise(resolve=>{
   const w=window.__pose[15],start=performance.now();
   const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/200);w.x=.42-.012*t;w.y=.31+.025*t;w.z=-.48*t;if(t===1){clearInterval(id);resolve();}},16);
  }));
  await p.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===1,{},{timeout:2500}).catch(()=>{assert.deepEqual(errors,[]);assert.fail('short-forward-jab-scores: no scored jab');});
  await p.waitForTimeout(500);
  assert.equal(await p.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length),1);
  assert.deepEqual(errors,[]);results.push(`${mode}: short forward jab with only 2.5% image-height travel scores exactly once`);
  await p.screenshot({path:`${outputRoot}/boxing-${mode}-forward.png`});await p.close();
 }
 console.log(JSON.stringify({results}));await writeFile(outputRoot+'/browser-forward.json',JSON.stringify({results},null,2));
}finally{await browser.close();}

process.exit(0);
