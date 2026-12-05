import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT,results=[];if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,channel:process.env.SPORTS_BROWSER_CHANNEL||'chrome'});
let page;const errors=[];
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{localStorage.setItem('jiku:boxing-style','shadow');window.__enableBoxingTrace=true});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved),{},{timeout:60000});
 await page.waitForTimeout(300);
 const animate=(sides,returning=false,duration=200)=>page.evaluate(({sides,returning,duration})=>new Promise(resolve=>{
  const start=performance.now();const id=setInterval(()=>{let t=Math.min(1,(performance.now()-start)/duration);if(returning)t=1-t;
  for(const side of sides){if(sides.length===2&&side==='right')t=Math.max(0,Math.min(1,(performance.now()-start-100)/(duration-100)));const w=window.__pose[side==='left'?15:16];w.x=side==='left'?.42-.09*t:.58+.09*t;w.y=.31+.075*t;w.z=0}if(performance.now()-start>=duration){clearInterval(id);resolve()}},8);
 }),{sides,returning,duration});
 const hits=()=>page.evaluate(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length);
 // Compile the first impact effects before measuring timing-sensitive ownership.
 // The warm-up is excluded from score assertions and its existence is explicit.
 await animate(['left']);await page.waitForTimeout(600);
 await page.evaluate(()=>{window.__pose[15].x=.42;window.__pose[15].y=.31;window.resetGameSystems(['boxing']);window.boxingTrace?.clear();window.__sportsLabBoxingFrames=[]});
 await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved),{},{timeout:10000});await page.waitForTimeout(300);
 await animate(['left','right']);await page.waitForTimeout(350);
 const simultaneousHits=await hits();results.push({case:'unused opposite-hand token cannot clear next cue',expected:1,actual:simultaneousHits});assert.equal(simultaneousHits,1,'old opposite-hand intent cleared the new cross cue');
 await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.side==='RIGHT'));
 await animate(['right'],true,160);await page.waitForTimeout(250);await animate(['right']);
 await page.waitForFunction(()=>window.boxingGameState.outcomes.filter(t=>t.kind==='hit').length===2,{},{timeout:2000});
 await page.waitForTimeout(400);assert.equal(await hits(),2);results.push({case:'fresh cross after stale token rejection still scores exactly once',actual:2});
 // Occlude only one wrist. The other visible hand must remain attached.
 await page.evaluate(()=>{window.__pose[16].visibility=.1;window.__pose[16].x=.95;window.__pose[16].y=.8});await page.waitForTimeout(300);
 const visibility=await page.evaluate(()=>({left:window.__gloves.left.current?.visible??false,right:window.__gloves.right.current?.visible??false}));
 assert.deepEqual(visibility,{left:true,right:false});results.push({case:'single-hand occlusion preserves the other glove',actual:visibility});
 await page.evaluate(()=>{window.__pose[16].visibility=1;window.__pose[16].x=.58;window.__pose[16].y=.31});await page.waitForTimeout(80);
 const reacquired=await page.evaluate(()=>{const p=window.__gloves.right.current.position;return {position:p.toArray(),leftVisible:window.__gloves.left.current.visible,rightVisible:window.__gloves.right.current.visible}});
 assert.ok(reacquired.leftVisible&&reacquired.rightVisible);assert.ok(Math.abs(reacquired.position[0])<.5&&reacquired.position[1]>.9);results.push({case:'reacquisition snaps to returned hand without stale velocity',actual:reacquired});
 const trace=await page.evaluate(()=>window.boxingTrace?.export());assert.ok(trace?.events.some(e=>e.kind==='contact'&&e.right.decision==='predates-cue'));
 const scores=trace.events.filter(e=>e.kind==='score');assert.equal(scores.length,2);assert.equal(new Set(scores.map(e=>e.tokenId)).size,2);assert.equal(new Set(scores.map(e=>e.targetId)).size,2);
 // Point contact in every decision must be the same x/y as the most recent visible mesh.
 const gloves=new Map();let correlated=0;
 for(const event of trace.events){if(event.kind==='gloves')gloves.set(event.seq,event);if(event.kind==='contact'){const g=gloves.get(event.seq);if(!g)continue;for(const side of ['left','right'])if(g[side].visible){assert.ok(Math.abs(event[side].point[0]-g[side].position[0])<1e-8);assert.ok(Math.abs(event[side].point[1]-g[side].position[1])<1e-8);correlated++}}}
 assert.ok(correlated>20);results.push({case:'visible and point-collision x/y match frame by frame',correlated});
 assert.deepEqual(errors,[]);await writeFile(out+'/boxing-ownership-trace.json',JSON.stringify(trace));
 await page.screenshot({path:out+'/boxing-ownership.png'});
}catch(error){if(page)await writeFile(out+'/boxing-ownership-failure-trace.json',JSON.stringify(await page.evaluate(()=>({game:window.boxingGameState,trace:window.boxingTrace?.export(),baselineFrames:window.__sportsLabBoxingFrames}))));results.push({error:String(error)});throw error}
finally{await writeFile(out+'/browser-boxing-ownership.json',JSON.stringify({results,errors},null,2));await browser.close()}
console.log(JSON.stringify({results}));
