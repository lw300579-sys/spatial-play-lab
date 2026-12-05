const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const b=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});let p;try{
p=await b.newPage({viewport:{width:390,height:844}});await p.addInitScript(()=>{localStorage.setItem('jiku:boxing-style','shadow');window.__enableBoxingTrace=true;});
await p.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved&&t.side==='LEFT'));
// Start after first-mitt shader work and the normal post-gap guard preparation.
// The second punch below keeps its strict, immediate one-two timing assertion.
await p.waitForFunction(()=>{
 const target=window.boxingGameState?.targets.find(t=>t.active&&!t.resolved&&t.side==='LEFT');
 const intent=window.boxingTrace?.export().events.findLast(e=>e.kind==='intent');
 return target?.presentedAt&&intent?.sampleAt>target.presentedAt&&intent.left.armed&&intent.right.armed&&performance.now()-intent.at<100;
});
const punch=async(side)=>p.evaluate(side=>new Promise(resolve=>{const w=window.__pose[side==='left'?15:16],start=performance.now();const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=side==='left'?.42-.09*t:.58+.09*t;w.y=.31+.075*t;if(t===1){clearInterval(id);resolve();}},16);}),side);
await punch('left');await p.waitForFunction(()=>window.boxingGameState.outcomes.some(t=>t.kind==='hit'));
// Keep the jab fully extended outside guard while the cross starts.
await p.evaluate(()=>{window.__pose[15].x=.22;window.__pose[15].y=.52;});
assert.equal(await p.evaluate(async()=>{const {readGuard}=await import('/src/boxing/shadowDirector.mjs');return readGuard(window.__pose,390/844);}),false);
await p.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.presentedAt&&t.side==='RIGHT'),{},{timeout:750});
await punch('right');await p.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===2,{},{timeout:1000});
await p.evaluate(()=>{window.__pose[15].x=.42;window.__pose[15].y=.31;window.__pose[16].x=.58;window.__pose[16].y=.31;});
await p.getByText('↔ SLIP TO EITHER SIDE',{exact:true}).waitFor();await p.waitForTimeout(180);
await p.evaluate(()=>{window.__pose[0].x-=.10;window.__pose[11].x-=.085;window.__pose[12].x-=.085;});
await p.waitForFunction(()=>window.boxingGameState.stats.dodges===1,{},{timeout:1000});
const result={results:['jab-cross completes without both hands returning to guard','head and shoulders moving together earns the defensive counter']};console.log(JSON.stringify(result));await writeFile(outputRoot+'/browser-combo.json',JSON.stringify(result,null,2));
}finally{if(p){await writeFile(outputRoot+'/boxing-combo-trace.json',JSON.stringify(await p.evaluate(()=>window.boxingTrace?.export()).catch(String)));await p.screenshot({path:outputRoot+'/boxing-combo.png'}).catch(()=>{})}await b.close();}process.exit(0);
