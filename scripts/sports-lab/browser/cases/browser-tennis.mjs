const outputRoot=process.env.SPORTS_LAB_OUTPUT;
if(!outputRoot)throw new Error('SPORTS_LAB_OUTPUT required');
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const browser = await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
const page = await browser.newPage({viewport:{width:390,height:844}});
const errors = []; page.on('pageerror',e=>errors.push(String(e)));
const results=[];
try {
 await page.goto(process.env.TENNIS_URL+'/?fakepose=1&debug=1',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/Step onto court/i}).click();
 await page.getByRole('button',{name:'I’m ready →'}).click();
 await page.waitForFunction(()=>window.__lb && window.__ball);
 await page.evaluate(()=>{
   window.__control={swingStart:null,loss:false,lift:false};
   const b=window.__lb, original=b.set.bind(b);
   b.set=(lm,world,w,h)=>{
    if(window.__control.loss){original(null,null,w,h);return;}
    const p=lm.map(v=>({...v}));
    const t=window.__control.swingStart===null?0:Math.min(1,(performance.now()-window.__control.swingStart)/300);
    p[16]={x:.8-.5*t,y:window.__control.lift ? .20 : .48-.05*t,z:0,visibility:1};
    original(p,world,w,h);
   };
   const ball=window.__ball;
   ball.status='serve_ready';ball.servingSide='player';ball.lastHitter='player';ball.isServe=false;
 });
 await page.waitForTimeout(22000);
 assert.equal(await page.evaluate(()=>window.__ball.status),'serve_ready');
 results.push('22 seconds of neutral pose never auto-serves');
 await page.evaluate(()=>{window.__control.loss=true});
 await page.waitForTimeout(500);
 await page.evaluate(()=>{window.__control.loss=false});
 await page.waitForTimeout(600);
 assert.equal(await page.evaluate(()=>window.__ball.status),'serve_ready');
 results.push('tracking loss and recovery do not serve');
 await page.screenshot({path:outputRoot+'/tennis-ready.png'});
 // A plain preparation stroke is no longer a serve.
 await page.evaluate(()=>{window.__control.swingStart=performance.now()});
 await page.waitForTimeout(800);
 assert.equal(await page.evaluate(()=>window.__ball.status),'serve_ready','lateral-preparation-never-serves');
 results.push('ordinary lateral stroke cannot auto-serve');
 await page.evaluate(()=>{window.__control.swingStart=null;});
 await page.waitForTimeout(800);
 await page.evaluate(()=>{window.__control.lift=true;});
 await page.waitForTimeout(600);
 assert.equal(await page.evaluate(()=>window.__ball.status),'serve_ready');
 await page.screenshot({path:outputRoot+'/tennis-tossed.png'});
 await page.evaluate(()=>{window.__control.lift=false;window.__control.swingStart=performance.now()});
 await page.waitForFunction(()=>window.__ball.status==='in_air' && window.__ball.isServe,{},{timeout:2000});
 results.push('raised toss followed by a deliberate downstroke launches the serve');
 await page.screenshot({path:outputRoot+'/tennis-serve.png'});
 // The rival must wait for the human too; being tracked is not permission.
 await page.evaluate(()=>{const b=window.__ball;b.status='idle';window.__control.swingStart=null;window.__control.lift=false;});
 await page.waitForTimeout(700);
 await page.evaluate(()=>{const b=window.__ball;b.status='serve_ready';b.servingSide='opponent';b.isServe=false;b.lastHitter='opponent';});
 await page.waitForTimeout(3500);
 assert.equal(await page.evaluate(()=>window.__ball.status),'serve_ready','opponent-waits-for-readiness');
 results.push('opponent waits indefinitely until the human raises their racket');
 await page.evaluate(()=>window.__control.lift=true);
 await page.waitForFunction(()=>window.__ball.status==='in_air' && window.__ball.lastHitter==='opponent',{},{timeout:3000});
 results.push('explicit readiness signal releases the opponent serve after a readable beat');

 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({results,errors}));
 await writeFile(outputRoot+'/browser-tennis.json',JSON.stringify({results,errors},null,2));
} finally { await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,2000))]); }

process.exit(0);
