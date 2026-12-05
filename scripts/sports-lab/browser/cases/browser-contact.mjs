const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));
const results=[];
try {
 await page.goto(process.env.BASEBALL_URL+'/?fakepose=1&debug=1',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/Step up to bat/i}).click();
 await page.getByRole('button',{name:'I’m ready →'}).click();
 await page.waitForFunction(()=>window.__lb && window.__ball);
 await page.evaluate(()=>{
  window.__control={loss:false,swingStart:null};
  const buffer=window.__lb,original=buffer.set.bind(buffer);
  buffer.set=(lm,world,w,h)=>{
   if(window.__control.loss){original(null,null,w,h);return;}
   const p=lm.map(v=>({...v}));
   const t=window.__control.swingStart===null?0:Math.min(1,(performance.now()-window.__control.swingStart)/180);
   p[15]={x:0.62-t*0.24,y:0.42,z:0,visibility:1};
   p[16]={x:0.632-t*0.24,y:0.42,z:0,visibility:1};
   original(p,world,w,h);
  };
 });
 await page.waitForFunction(()=>window.__ball?.pitch?.elapsed>0.2);
 assert.equal(await page.evaluate(()=>window.__ball.servingSide),'opponent');results.push('first ball is a pitcher delivery');
 await page.evaluate(()=>{window.__control.loss=true});
 await page.waitForTimeout(450);
 const paused=await page.evaluate(()=>window.__ball.pitch.elapsed);
 await page.waitForTimeout(500);
 assert.equal(await page.evaluate(()=>window.__ball.pitch.elapsed),paused);
 await page.getByText('PITCH PAUSED',{exact:true}).waitFor();results.push('tracking loss freezes pitch without penalty');
 await page.evaluate(()=>{window.__control.loss=false});
 await page.waitForTimeout(300);
 assert((await page.evaluate(()=>window.__ball.pitch.elapsed))>paused);results.push('stable reacquisition resumes same pitch');
 await page.getByRole('button',{name:/how to play/i}).click();
 const helpElapsed=await page.evaluate(()=>window.__ball.pitch?.elapsed);
 await page.waitForTimeout(450);
 assert.equal(await page.evaluate(()=>window.__ball.pitch?.elapsed),helpElapsed);
 await page.getByRole('button',{name:'I’m ready →'}).click();results.push('help pauses and preserves current pitch');
 await page.waitForFunction(()=>window.__ball?.pitch && window.__ball.pitch.duration-window.__ball.pitch.elapsed>0.25 && window.__ball.pitch.duration-window.__ball.pitch.elapsed<0.30,{},{timeout:12000});
 await page.evaluate(()=>{
   window.__contactTrace=[];
   const capture=()=>{
     const bat=window.__bat, ball=window.__ball;
     if (bat?.swingAge<.26 && ball?.lastHitter==='player') window.__contactTrace.push({barrel:bat.barrel,target:bat.contactTarget,ball:ball.pos.toArray(),age:bat.swingAge});
     requestAnimationFrame(capture);
   };
   capture();
   window.__control.swingStart=performance.now();
 });
 await page.waitForFunction(()=>window.__ball?.lastHitter==='player' && window.__ball.status==='in_air',{},{timeout:2500});
 const contact=await page.evaluate(()=>window.__contactTrace[0]);
 assert(contact,'observed the rendered bat on the first batted-ball frame');
 const distance=Math.hypot(...contact.barrel.map((v,i)=>v-contact.target[i]));
 assert(distance<.2,`rendered barrel missed the planned ball by ${distance.toFixed(3)} m`);
 results.push(`visible barrel met the pitch within ${distance.toFixed(3)} m on the contact frame`);
 assert.equal(await page.evaluate(()=>window.__ball.pitch),undefined);
 assert((await page.evaluate(()=>window.__ball.vel.z))<0);results.push('deliberate paired-hand gesture hits and hands off to batted-ball physics');
 await page.screenshot({path:outputRoot+'/baseball-contact.png'});
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({results,errors}));
 await writeFile(outputRoot+'/browser-contact.json',JSON.stringify({results,errors},null,2));
}finally{await browser.close();}

process.exit(0);
