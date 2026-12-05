import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,channel:process.env.SPORTS_BROWSER_CHANNEL||'chrome'});let page;const errors=[],results=[];
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow')});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved),{},{timeout:60000});
 await page.evaluate(()=>{window.__pose[25].y=.9;window.__pose[26].y=.9});
 await page.evaluate(()=>{window.__pose[0].x=NaN});await page.waitForTimeout(400);
 const pausedAge=await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved)?.age);await page.waitForTimeout(300);
 assert.equal(await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved)?.age),pausedAge);
 await page.evaluate(()=>{window.__pose[0].x=.5});await page.waitForTimeout(600);results.push('non-finite body tracking pauses target age and resumes without scoring');
 // Allow one real target to expire; verify the same exchange is retried.
 const expired=await page.evaluate(()=>window.boxingGameState.targets.find(t=>t.active&&!t.resolved).id);
 await page.waitForFunction(id=>window.boxingGameState.outcomes.some(t=>t.targetId===id&&t.kind==='miss'),expired,{timeout:6000});
 await page.waitForFunction(id=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved&&t.id!==id),expired,{timeout:4000});
 assert.equal(await page.evaluate(()=>window.boxingGameState.score),0);results.push('target expiration records one miss, scores zero and spawns a retry');
 let strikes=0,defenses=0;const seen=new Set(),started=Date.now();
 while(strikes<28){
  if(Date.now()-started>65000)throw Error('28-cue loop exceeded 65 seconds');
  const state=await page.evaluate(()=>{const t=window.boxingGameState.targets.find(t=>t.active&&!t.resolved),cue=document.querySelector('.boxing-cue')?.textContent||'';return {target:t?{id:t.id,type:t.type,side:t.side,presented:!!t.presentedAt}:null,phase:window.boxingTrace?.export().events.filter(e=>e.kind==='frame').at(-1)?.phase,defense:cue.includes('DUCK UNDER')?'DUCK':cue.includes('SLIP TO EITHER SIDE')?'SLIP':null}});
  if(state.target?.presented&&!seen.has(state.target.id)){
   if(state.target.type==='HOOK_L'){
    const placement=await page.evaluate(()=>{const t=window.boxingGameState.targets.find(t=>t.active&&!t.resolved),frame=window.boxingTrace.export().events.findLast(e=>e.kind==='frame'),p=window.latestLandmarksData,w=frame.inputStage.width,v=frame.viewport.width,left=(.5-p[11].x)*w,right=(.5-p[12].x)*w,edge=Math.max(0,v/2-.65);return {actual:t.pos.x,expected:Math.max(-edge,Math.min(edge,left+(right-left)*.35))}});
    assert.ok(Math.abs(placement.actual-placement.expected)<=.026,'the hook mitt must sit inside its shoulder on the inward path');
   }
   seen.add(state.target.id);await page.waitForTimeout(120);
   await page.evaluate(side=>new Promise(resolve=>{const w=window.__pose[side==='LEFT'?15:16],start=performance.now();const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=side==='LEFT'?.42-.09*t:.58+.09*t;w.y=.31+.075*t;if(t>=1){clearInterval(id);resolve()}},8)}),state.target.side);
   await page.waitForFunction(id=>window.boxingGameState.outcomes.some(t=>t.targetId===id&&t.kind==='hit'),state.target.id,{timeout:1500});strikes++;
   await page.evaluate(side=>new Promise(resolve=>{const w=window.__pose[side==='LEFT'?15:16],start=performance.now();const id=setInterval(()=>{const t=1-Math.min(1,(performance.now()-start)/150);w.x=side==='LEFT'?.42-.09*t:.58+.09*t;w.y=.31+.075*t;if(t<=0){clearInterval(id);resolve()}},8)}),state.target.side);
   await page.waitForTimeout(180);
  }else if(['READ','DEFEND'].includes(state.phase)&&state.defense){
   await page.waitForTimeout(160);
   await page.evaluate(duck=>new Promise(resolve=>{const start=performance.now(),ids=duck?[0,11,12,23,24]:[0,11,12];const orig=ids.map(i=>({...window.__pose[i]}));
    const id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);ids.forEach((j,k)=>{window.__pose[j][duck?'y':'x']=orig[k][duck?'y':'x']+t*(duck?.085:.10)});if(t>=1){clearInterval(id);resolve()}},8);
   }),state.defense==='DUCK');
   await page.waitForFunction(n=>window.boxingGameState.stats.dodges>n,defenses,{timeout:1500});defenses++;
   await page.evaluate(()=>{window.__pose[0].x=.5;window.__pose[0].y=.28;window.__pose[11].x=.35;window.__pose[12].x=.65;window.__pose[11].y=window.__pose[12].y=.42;window.__pose[23].y=window.__pose[24].y=.65});await page.waitForTimeout(180);
  }else await page.waitForTimeout(40);
 }
 const snap=await page.evaluate(()=>({outcomes:window.boxingGameState.outcomes,score:window.boxingGameState.score,stats:window.boxingGameState.stats}));
 assert.equal(snap.outcomes.filter(t=>t.kind==='hit').length,28);assert.equal(new Set(snap.outcomes.map(t=>t.targetId)).size,snap.outcomes.length);assert.ok(defenses>=4);
 assert.ok(snap.outcomes.some(t=>t.targetType==='BODY_L'));assert.ok(snap.outcomes.some(t=>t.targetType==='HOOK_L'));results.push({case:'continuous exchange loop',strikes,defenses,durationMs:Date.now()-started,stats:snap.stats});
 // Controlled advancement of round wall time; renderer/director transitions remain real.
 for(const round of [1,2]){
  await page.evaluate(()=>{window.boxingGameState.roundStartTime=Date.now()-61000});
  await page.waitForFunction(()=>window.boxingGameState.isResting,{},{timeout:2000});
  assert.equal(await page.evaluate(()=>window.boxingGameState.targets.length),0);
  await page.evaluate(()=>{window.boxingGameState.restEndTime=Date.now()-1});
  await page.waitForFunction(r=>window.boxingGameState.round===r&&!window.boxingGameState.isResting,round+1,{timeout:2000});
  await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved),{},{timeout:4500});
 }
 await page.evaluate(()=>{window.boxingGameState.roundStartTime=Date.now()-61000});await page.waitForFunction(()=>window.boxingGameState.gameOver,{},{timeout:2000});
 await page.waitForTimeout(200);const final=await page.evaluate(()=>window.boxingGameState.score);await page.waitForTimeout(500);assert.equal(await page.evaluate(()=>window.boxingGameState.score),final);
 await page.evaluate(()=>window.resetGameSystems(['boxing']));await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved),{},{timeout:6000});assert.equal(await page.evaluate(()=>window.boxingGameState.score),0);
 results.push('round rest clears old targets, rounds 2 and 3 resume spawning, game over freezes scoring, reset starts a new cue stream');
 assert.deepEqual(errors,[]);
}finally{if(page){await writeFile(out+'/boxing-loop-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export())));await page.screenshot({path:out+'/boxing-loop.png'})}await writeFile(out+'/browser-boxing-loop.json',JSON.stringify({results,errors},null,2));await browser.close()}
console.log(JSON.stringify({results}));
