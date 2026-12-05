import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;
if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(process.env.BASEBALL_URL+'/?fakepose=1&debug=1');
  await page.getByRole('button',{name:/Step up to bat/i}).click();
  await page.getByRole('button',{name:'I’m ready →'}).click();
  await page.waitForFunction(()=>window.__lb&&window.__bat?.ready);
  await page.evaluate(depth=>{
    window.__response={start:null,trace:[],input:[],depth};
    const buffer=window.__lb,original=buffer.set.bind(buffer);
    buffer.set=(lm,world,w,h,stamp)=>{
      const c=window.__response,t=c.start===null?0:Math.max(0,Math.min(1,(performance.now()-c.start)/180));
      const p=lm.map(v=>({...v}));p[15]={x:.62-(depth?0:.24*t),y:.42,z:0,visibility:1};p[16]={x:.632-(depth?0:.24*t),y:.42,z:0,visibility:1};
      const measuredWorld=depth?p.map(v=>({...v,z:0})):world;
      if(depth)measuredWorld[15].z=measuredWorld[16].z=-.30*t;
      original(p,measuredWorld,w,h,stamp);
      if(c.start!==null)c.input.push({at:performance.now()-c.start,t,sampleAt:buffer.sampleAt});
    };
    function capture(){const c=window.__response;if(c.start!==null)c.trace.push({at:performance.now()-c.start,...window.__bat});requestAnimationFrame(capture);}requestAnimationFrame(capture);
  },process.env.SPORTS_PROBE_DEPTH==='1');
  await page.waitForTimeout(800);
  await page.evaluate(()=>{window.__response.initial=window.__bat.direction;window.__response.start=performance.now();});
  await page.waitForTimeout(1100);
  const evidence=await page.evaluate(()=>window.__response);
  const onset=evidence.input.find(p=>p.t>0)?.at;
  // Actual drawn barrel direction sampled on RAF. Two successive changed frames
  // reject isolated noise. This clock is independent of animation swingAge.
  const angle=t=>Math.acos(Math.max(-1,Math.min(1,t.direction.reduce((s,v,i)=>s+v*evidence.initial[i],0))));
  const first=evidence.trace.find((t,i)=>t.swingAge<.8&&angle(t)>.10&&evidence.trace[i+1]&&angle(evidence.trace[i+1])>.10);
  const responseMs=first&&onset!==undefined?first.at-onset:null;
  const result={assertion:'source-to-visible-response',scope:'synthetic-input-to-scene-transform-on-desktop-RAF',responseMs,budgetMs:150,errors,...evidence};
  await writeFile(out+'/browser-baseball-response.json',JSON.stringify(result,null,2));
  assert.deepEqual(errors,[]);
  assert(responseMs!==null&&responseMs>=0&&responseMs<=150,`source-to-visible-response: ${responseMs} ms exceeds 150 ms`);
  console.log(JSON.stringify({responseMs,budgetMs:150}));
} finally {await browser.close();}
