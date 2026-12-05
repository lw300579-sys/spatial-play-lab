import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out='.artifacts/design/sports-onboarding';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome'});
const results=[];
try {
 for(const [sport,port,launch] of [['tennis',3101,'Step onto court'],['baseball',3102,'Step up to bat']]) {
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await context.addInitScript(()=>{ navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Test camera denied','NotAllowedError');}; });
  const page=await context.newPage();
  try {
   await page.goto(process.env[`${sport.toUpperCase()}_URL`] || `http://127.0.0.1:${port}`, {waitUntil:"domcontentloaded",timeout:60000});
   await page.getByRole('button',{name:new RegExp(launch,'i')}).click();
   const guide=page.getByRole('dialog',{name:new RegExp(`${sport}, in three moves`,'i')});
   await guide.waitFor();
   assert.equal(await guide.locator('li').count(),3);
   await page.waitForTimeout(10000); // The old coach disappeared at nine seconds.
   assert(await guide.isVisible(),'Instructions disappeared without player action');
   await page.keyboard.press('Tab');
   await page.keyboard.press('Tab');
   assert(await page.evaluate(()=>document.activeElement===document.body || !!document.activeElement?.closest('dialog')),'Focus escaped guide');
   await page.screenshot({path:`${out}/${sport}-guide.png`});
   await page.getByRole('button',{name:'I’m ready →'}).click();
   await page.getByRole('button',{name:'BACK TO MENU',exact:true}).waitFor();
   await page.getByRole('button',{name:'BACK TO MENU',exact:true}).click();
   await page.getByRole('button',{name:new RegExp(launch,'i')}).waitFor();
   await page.waitForTimeout(1500);
   assert(await page.getByRole('button',{name:new RegExp(launch,'i')}).isVisible());
   results.push({sport,passed:true,checks:['player-paced guide','three steps','focus containment','camera denial exit','stable menu after exit']});
   console.log('PASS',sport);
  } catch(error) {results.push({sport,passed:false,error:String(error)});console.error('FAIL',sport,error);}
  finally {await context.close();}
 }
} finally {await browser.close();await writeFile(`${out}/results.json`,JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed)) process.exitCode=1;
