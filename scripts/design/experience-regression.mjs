/** Local release-candidate checks. Synthetic denied camera; never uses a physical device.
 * Start each app's production preview on the ports listed below before running.
 * Screenshots show local code, not deployed product versions.
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const out = '.artifacts/design/browser';
await mkdir(out, { recursive: true });
const apps = [
  ['portfolio',3100,'I build software'],['tennis',3101,'Your arm. Your next rival.'],
  ['baseball',3102,'Three innings. Make them count.'],['slicer',3103,'SLICE'],
  ['form',3104,'One session. One thing to work on.'],['orbitap',3105,'ORBITAP'],
  ['jiku',3106,'Make room.'],['asl',3107,'Your hands have'],['sports',3108,'Find the point.'],
];
const results=[];
const browser=await chromium.launch({ headless:true }).catch(error=>{
 if(!String(error).includes("Executable doesn't exist")) throw error;
 return chromium.launch({headless:true,channel:'chrome'});
});
async function check(name,fn){
 if(process.env.EXPERIENCE_MATCH && !new RegExp(process.env.EXPERIENCE_MATCH,'i').test(name)) return;
 try{await fn(); results.push({name,passed:true});console.log('PASS',name);}
 catch(error){results.push({name,passed:false,error:error.stack || String(error)}); console.log('FAIL',name,String(error));}
}
async function contextFor(width=390){
 const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
 await context.addInitScript(()=>{
  window.__cameraRequests=0;
  if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia=async()=>{
   window.__cameraRequests++; throw new DOMException('Denied by regression test','NotAllowedError');
  };
 });
 return context;
}
try{
 for(const [name,port,heading] of apps){
  for(const width of [390,320,1440]){
   await check(`${name} ${width}px first screen`,async()=>{
    const context=await contextFor(width); const page=await context.newPage();const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    try{
     const response=await page.goto(`http://127.0.0.1:${port}`,{waitUntil:'domcontentloaded'});
     assert.equal(response.status(),200);
     await page.getByRole('heading',{name:new RegExp(heading.replaceAll('.','\\.'))}).first().waitFor();
     await page.waitForTimeout(700); // Let entry transitions settle before visual evidence.
     const metrics=await page.evaluate(()=>({
      overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth,
      requests:window.__cameraRequests,
      headings:[...document.querySelectorAll('h1')].map(x=>x.textContent),
     }));
     assert(metrics.overflow<=1,`Horizontal overflow: ${metrics.overflow}px`);
     assert.equal(metrics.requests,0,'Camera requested before explicit consent');
     assert.equal(errors.length,0,errors.join('\n'));
     if(name==='portfolio') await page.locator('.viewer-image img').evaluate(img=>img.decode());
     await page.screenshot({path:`${out}/${name}-${width}.png`});
     if(width===390) await page.screenshot({path:`${out}/${name}-full.png`,fullPage:true});
    }finally{await context.close();}
   });
  }
 }
 await check('Portfolio discovery filters, product viewer, disclosure',async()=>{
  const context=await contextFor();const page=await context.newPage();
  try{
   await page.goto('http://127.0.0.1:3100');
   await page.getByRole('button',{name:/Understand/}).click();
   assert.equal(await page.getByRole('button',{name:/Understand/}).getAttribute('aria-pressed'),'true');
   await page.getByRole('link',{name:'Read the case study for Baseline OS'}).waitFor();
   await page.getByRole('button',{name:/No camera/}).click();
   assert.equal(await page.locator('[data-project]').count(),1);
   assert.equal(await page.locator('[data-project]').getAttribute('data-project'),'arcade-runner');
   await page.getByRole('button',{name:/Open breakdown/}).click();
   assert.equal(await page.getByRole('button',{name:/Hide breakdown/}).getAttribute('aria-expanded'),'true');
  }finally{await context.close();}
 });
 for(const [name,port] of [['tennis',3101],['baseball',3102]]){
  await check(`${name} modal blocks background focus and Escape restores trigger`,async()=>{
   const context=await contextFor();const page=await context.newPage();
   try{
    await page.goto(`http://127.0.0.1:${port}`);
    const trigger=page.getByRole('button',{name:/Pass & Play/});await trigger.click();
    await page.locator('dialog[open]').waitFor();
    await page.waitForFunction(()=>document.activeElement?.id==='party-player-one');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement===document.body || !!document.activeElement?.closest('dialog')),true,'Focus entered background content');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement?.textContent?.includes('Pass & Play'));
    assert.equal(await page.locator('dialog[open]').count(),0);
   }finally{await context.close();}
  });
 }
 await check('Form introduction owns screen, persists sport and supports Back',async()=>{
  const context=await contextFor(320);const page=await context.newPage();
  try{
   await page.goto('http://127.0.0.1:3104');
   assert.equal(await page.getByRole('button',{name:'Record',exact:true}).count(),0);
   assert.equal(await page.locator('video').count(),0);
   assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/mediapipe|pose_landmarker|\.wasm/.test(r.name))),false,'Onboarding downloaded the pose engine');
   await page.getByRole('button',{name:'Show me how it works'}).click();
   await page.getByRole('heading',{name:'Choose your sport'}).waitFor();
   await page.getByRole('button',{name:/Tennis/}).click();
   await page.getByRole('button',{name:/Back/}).click();
   await page.getByText(/Review your tennis movement/).waitFor();
   assert.equal(await page.evaluate(()=>window.__cameraRequests),0);
  }finally{await context.close();}
 });
 await check('Jiku explicit camera request, denied recovery and no-camera exit',async()=>{
  const context=await contextFor();const page=await context.newPage();
  try{
   await page.goto('http://127.0.0.1:3106');
   await page.getByRole('button',{name:/Set up my camera/}).click();
   await page.getByRole('alert').filter({hasText:/couldn’t open your camera/}).waitFor();
   assert.equal(await page.evaluate(()=>window.__cameraRequests),1);
   await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
   await page.waitForTimeout(150);
   assert.equal(await page.evaluate(()=>window.__cameraRequests),1,'Focus change retried a denied camera');
   await page.getByRole('button',{name:/Retry camera/i}).click();
   await page.waitForTimeout(200);
   assert.equal(await page.evaluate(()=>window.__cameraRequests),2);
   await page.getByRole('button',{name:/Browse exercises/i}).first().click();
   await page.getByRole('button',{name:'Dojo',exact:true}).waitFor();
   assert.equal(await page.locator('video').count(),0);
  }finally{await context.close();}
 });
 await check('Sports match loading failure offers a successful retry',async()=>{
  const context=await contextFor(); const page=await context.newPage(); let attempts=0;
  try{
   await page.route('**/api/matches',async route=>{
    attempts++;
    await route.fulfill({status:attempts===1?503:200,contentType:'application/json',body:JSON.stringify(attempts===1?{error:'Unavailable'}:{matches:[]}),headers:{'Access-Control-Allow-Origin':'*'}});
   });
   await page.goto('http://127.0.0.1:3108');
   await page.getByRole('alert').filter({hasText:/could not be loaded/}).waitFor();
   await page.getByRole('button',{name:'Retry loading matches'}).click();
   await page.getByRole('alert').waitFor({state:'hidden'});
   await page.waitForFunction(()=>!document.getElementById('player-match')?.disabled);
   assert.equal(await page.getByLabel('Match',{exact:true}).isEnabled(),true);
   await page.screenshot({path:`${out}/sports-empty-390.png`});
   await page.setViewportSize({width:1440,height:844});
   await page.screenshot({path:`${out}/sports-empty-1440.png`});
   assert.equal(attempts,2);
  }finally{await context.close();}
 });
}finally{
 await browser.close();
 const reportName = process.env.EXPERIENCE_MATCH ? `results-${process.env.EXPERIENCE_MATCH.replace(/[^a-z0-9]/gi,"-")}.json` : "results.json";
 await writeFile(`${out}/${reportName}`,JSON.stringify(results,null,2));
}
console.log(`${results.filter(x=>x.passed).length}/${results.length} checks passed`);
if(results.some(x=>!x.passed)) process.exitCode=1;
