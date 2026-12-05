const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})}),results=[];
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(process.env.TENNIS_URL+'/?fakepose=1&debug=1',{waitUntil:'domcontentloaded'});await p.getByRole('button',{name:/Step onto court/i}).click();await p.getByRole('button',{name:'I’m ready →'}).click();await p.waitForFunction(()=>window.__lb&&window.__racket);
 await p.evaluate(()=>{
  window.__motion={loss:false,x:.65};window.__trace=[];const b=window.__lb,orig=b.set.bind(b);
  b.set=(lm,w,vw,vh)=>{if(window.__motion.loss){orig(null,null,vw,vh);return;}const p=lm.map(v=>({...v}));p[16]={x:window.__motion.x,y:.48,z:0,visibility:1};p[14]={x:.65,y:.58,z:0,visibility:1};orig(p,w,vw,vh);};
  function trace(){if(window.__racket)window.__trace.push({at:performance.now(),...window.__racket});requestAnimationFrame(trace);}trace();
 });
 await p.waitForTimeout(800);const before=await p.evaluate(()=>window.__racket);
 await p.evaluate(()=>window.__motion.loss=true);await p.waitForTimeout(350);
 await p.evaluate(()=>{window.__trace=[];window.__motion.x=.35;window.__motion.loss=false;});await p.waitForTimeout(500);
 const trace=await p.evaluate(()=>window.__trace);let previous=before.pos.map(Number);let max=0;
 for(const f of trace){const pos=f.pos.map(Number);max=Math.max(max,Math.hypot(...pos.map((v,j)=>v-previous[j])));previous=pos;}
 assert(max<.5,`recovery jumped ${max}`);assert(Math.abs(Number(trace.at(-1).pos[0])-Number(before.pos[0]))>1,'large relocation exercised');
 assert(Math.abs(Number(trace.at(-1).pos[0])-Number(trace.at(-1).wristPlane[0]))<.04,'rejoined hand');
 assert(Math.abs(Number(before.headNdc?.[0]))<.85 && Math.abs(Number(trace.at(-1).headNdc?.[0]))<.85,'racket head stays on screen for both portrait-side stances');
 assert(trace.every(f=>JSON.stringify(f.camPos)===JSON.stringify(before.camPos)),'camera stayed stable');assert.deepEqual(errors,[]);
 results.push('large hand relocation after tracking loss blends continuously and rejoins the measured hand; camera remains stable');
 await p.screenshot({path:outputRoot+'/tennis-racket-visible.png'});
 await writeFile(outputRoot+'/browser-recovery.json',JSON.stringify({results,maxFrameTravel:max,trace},null,2));console.log(JSON.stringify({results,maxFrameTravel:max}));await p.close();
}finally{await browser.close();}
process.exit(0);
