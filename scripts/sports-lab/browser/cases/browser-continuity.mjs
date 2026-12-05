const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const out=outputRoot;const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});const results=[];
try{
 for(const loss of [false,true]){
  const page=await browser.newPage({viewport:{width:390,height:844},recordVideo:{dir:out+'/video',size:{width:390,height:844}}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(process.env.BASEBALL_URL+'/?fakepose=1&debug=1',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:/Step up to bat/i}).click();await page.getByRole('button',{name:'I’m ready →'}).click();await page.waitForFunction(()=>window.__lb&&window.__bat?.ready);
  await page.evaluate(loss=>{
   window.__start=null;window.__trace=[];window.__lose=loss;window.__previewOffset=0;window.__oneShoulder=false;
   const b=window.__lb,orig=b.set.bind(b);
   b.set=(lm,w,vw,vh)=>{const elapsed=window.__start===null?0:performance.now()-window.__start;
    if(window.__lose&&elapsed>210&&elapsed<360){orig(null,null,vw,vh);return;}
    const p=lm.map(x=>({...x}));const t=Math.min(1,elapsed/180);
    p[15]={x:.62-.24*t+window.__previewOffset,y:.42,z:0,visibility:1};p[16]={x:.632-.24*t+window.__previewOffset,y:.42,z:0,visibility:1};if(window.__oneShoulder){p[11].visibility=0;p[12].x+=.03;p[15].x+=.03;p[16].x+=.03;}orig(p,w,vw,vh);
   };
   function capture(){if(window.__start!==null&&window.__bat)window.__trace.push({...window.__bat,at:performance.now()});requestAnimationFrame(capture);}capture();
  },loss);
  await page.waitForTimeout(900);
  const loaded=await page.evaluate(()=>window.__bat);
  if(!loss)await page.screenshot({path:`${out}/baseball-loaded.png`});
  assert(loaded.direction[0]<-.10,`right-handed loaded barrel leans screen-left over the back shoulder: ${JSON.stringify(loaded)}`);
  await page.evaluate(()=>window.__previewOffset=.025);
  await page.waitForTimeout(160);
  const moved=await page.evaluate(()=>window.__bat);
  assert(Math.abs(moved.pos[0]-loaded.pos[0])>.012,'rendered bat grip follows a small tracked hand movement before swing');
  assert(moved.swingAge>.8,'a small preparation movement does not trigger a swing');
  await page.evaluate(()=>window.__previewOffset=0);
  await page.waitForTimeout(260);
  await page.evaluate(()=>window.__oneShoulder=true);
  await page.waitForTimeout(520);
  const occluded=await page.evaluate(()=>window.__bat);
  assert(occluded.tracked&&occluded.ready,'one visible shoulder and the batting wrist keep the bat tracked beyond 350ms');
  assert(occluded.swingAge>.8,'body translation during shoulder occlusion does not create a false swing');
  await page.evaluate(()=>window.__oneShoulder=false);
  await page.waitForTimeout(220);
  await page.evaluate(()=>window.__start=performance.now());await page.waitForTimeout(1150);
  const trace=await page.evaluate(()=>window.__trace);await writeFile(`${out}/continuity-${loss}.json`,JSON.stringify(trace,null,2));const active=trace.filter(t=>t.swingAge<.8);assert(active.length>20);
  assert(trace.every(t=>t.stanceSide===-1&&t.batterBoxX<0),'default right-handed batter stands screen-left of home plate');
  const contact=active.reduce((a,b)=>Math.abs(a.swingAge-.18)<Math.abs(b.swingAge-.18)?a:b);
  assert(Math.abs(contact.swingAge-.18)<.02);assert(contact.direction[1]<-.10&&contact.direction[1]>-.42,`barrel level at contact ${contact.direction}`);
  assert(Math.abs(contact.direction[0])>.78,'barrel spans the zone horizontally');
  assert(contact.direction[0]>.78,'right-handed barrel crosses from the left batting box toward home plate');
  const end=active.find(t=>t.swingAge>=.49&&t.swingAge<.53);assert(end.direction[1]>.6,'high follow-through');
  for(let i=1;i<active.length;i++){
   const a=active[i-1],b=active[i];// Mesh transforms advance on the committed swing clock. A separate RAF
   // callback's performance.now() can be only 1 ms apart after a delayed frame.
   const dt=b.swingAge-a.swingAge;
   const dot=Math.abs(a.quaternion.reduce((sum,x,j)=>sum+x*b.quaternion[j],0));const angle=2*Math.acos(Math.min(1,dot));
   assert(angle<dt*32+.04,`orientation discontinuity ${angle} / ${dt}`);
   assert(Math.hypot(...b.pos.map((x,j)=>x-a.pos[j]))<dt*12+.04,'position discontinuity');
   assert(b.swingAge>a.swingAge,'committed swing age stays monotonic');
  }
  if(loss)assert(active.some(t=>!t.tracked&&t.swingAge>.18&&t.swingAge<.5),'loss exercised mid-swing');
  assert.deepEqual(errors,[]);results.push(loss?'tracking loss preserves the committed swing and smooth recovery':'right-handed batter stands left of the plate; rendered barrel levels through contact, follows through high, and recovers continuously');
  await writeFile(`${out}/continuity-${loss}.json`,JSON.stringify(trace,null,2));const video=page.video();await page.close();await video.saveAs(`${out}/video/continuity-${loss}.webm`);
 }
 console.log(JSON.stringify({results}));await writeFile(out+'/browser-continuity.json',JSON.stringify({results},null,2));
}finally{await browser.close();}
process.exit(0);
