import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
let page;const results=[],errors=[];
try {
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(()=>{window.__enableBoxingTrace=true;localStorage.setItem('jiku:boxing-style','shadow')});
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.boxingGameState?.targets.some(t=>t.active&&!t.resolved&&t.presentedAt),null,{timeout:30000});
 await page.evaluate(()=>{window.__pose[25].y=window.__pose[26].y=.9});
 let defenses=0,hits=0;const seen=new Set(),started=Date.now();
 while(Date.now()-started<30000){
  const s=await page.evaluate(()=>{const t=window.boxingGameState.targets.find(t=>t.active&&!t.resolved&&!t.hitTime&&t.presentedAt),cue=document.querySelector('.boxing-cue')?.textContent||'';return {target:t?{id:t.id,side:t.side}:null,phase:window.boxingTrace?.export().events.findLast(e=>e.kind==='frame')?.phase,duck:cue.includes('DUCK UNDER'),slip:cue.includes('SLIP TO EITHER SIDE')}});
  if(['READ','DEFEND'].includes(s.phase)&&s.duck)break;
  if(s.target&&!seen.has(s.target.id)){
   seen.add(s.target.id);await page.waitForTimeout(130);
   await page.evaluate(side=>new Promise(resolve=>{const w=window.__pose[side==='LEFT'?15:16],start=performance.now(),id=setInterval(()=>{const t=Math.min(1,(performance.now()-start)/180);w.x=(side==='LEFT'?.42:.58)+(side==='LEFT'?-.09:.09)*t;w.y=.31+.075*t;if(t===1){clearInterval(id);resolve()}},8)}),s.target.side);
   await page.waitForFunction(id=>window.boxingGameState.outcomes.some(e=>e.targetId===id&&e.kind==='hit'),s.target.id,{timeout:1500});hits++;
   await page.evaluate(side=>{const w=window.__pose[side==='LEFT'?15:16];w.x=side==='LEFT'?.42:.58;w.y=.31},s.target.side);await page.waitForTimeout(260);
  } else if(['READ','DEFEND'].includes(s.phase)&&s.slip){
   await page.evaluate(()=>{for(const i of [0,11,12])window.__pose[i].x+=.10});
   await page.waitForFunction(n=>window.boxingGameState.stats.dodges===n+1,defenses,{timeout:1500});defenses++;
   await page.evaluate(()=>{window.__pose[0].x=.5;window.__pose[11].x=.35;window.__pose[12].x=.65});await page.waitForTimeout(200);
  } else await page.waitForTimeout(40);
 }
 assert.equal(hits,9);assert.equal(defenses,2);assert.ok(await page.evaluate(()=>document.querySelector('.boxing-cue')?.textContent.includes('DUCK UNDER')),'reach a real duck telegraph through ordinary hits/defenses');
 const base=await page.evaluate(()=>window.__pose.map(p=>({...p})));
 const setDuck=async(drop,knees)=>{await page.evaluate(({base,drop,knees})=>{for(const i of[0,11,12,23,24])window.__pose[i].y=base[i].y+drop;for(const i of[25,26])window.__pose[i].visibility=knees?1:.2},{base,drop,knees});await page.waitForTimeout(100)};
 await setDuck(.02,true);await setDuck(.07,false);
 assert.equal(await page.evaluate(()=>window.boxingGameState.stats.dodges),2,'missing knees alone cannot award the defense');
 await setDuck(.08,true);await setDuck(.08,false);await setDuck(.08,true);
 await page.waitForFunction(()=>window.boxingGameState.stats.dodges===3,null,{timeout:1000});
 await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.boxingGameState.stats.dodges),3);
 const earned=await page.evaluate(()=>window.boxingTrace.export().events.findLast(e=>e.kind==='defense'&&e.event==='DUCK'));
 assert.ok(earned);assert.equal(earned.anchorMode,'hips-knees');assert.equal(earned.progress,1);
 results.push({case:'a real duck remains owned by its telegraph through knee occlusion, then opens the counter once',hits,defenses:3,witness:earned.duckWitness});
 assert.deepEqual(errors,[]);
}finally{
 if(page){await writeFile(out+'/boxing-duck-continuity-trace.json',JSON.stringify(await page.evaluate(()=>window.boxingTrace?.export()).catch(String)));await page.screenshot({path:out+'/boxing-duck-continuity.png'}).catch(()=>{})}
 await writeFile(out+'/browser-boxing-duck-continuity.json',JSON.stringify({results,errors},null,2));await browser.close();
}
console.log(JSON.stringify({results}));
