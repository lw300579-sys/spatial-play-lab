import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const out='.artifacts/design/sports-onboarding'; await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
const results=[];
try {
 for(const width of [390,320]) {
  const context=await browser.newContext({viewport:{width,height:width===320?640:844},permissions:['camera'],reducedMotion:'reduce'});
  const page=await context.newPage();
  try {
   await page.goto(process.env.JIKU_URL || 'http://127.0.0.1:3106/#dojo', {waitUntil:'domcontentloaded',timeout:60000});
   await page.getByRole('button',{name:/Set up my camera/}).click();
   await page.getByRole('button',{name:/Start boxing/i}).click({timeout:30000});
   await page.getByRole('heading',{name:'Hands up. Follow the targets.'}).waitFor();
   const start=page.getByRole('button',{name:'Start boxing round →'});
   await start.scrollIntoViewIfNeeded();
   const box=await start.boundingBox();assert(box && box.y>=0 && box.y+box.height<=page.viewportSize().height,'Start round outside viewport');
   await page.screenshot({path:`${out}/jiku-guide-${width}.png`});
   await start.click();
   await page.getByRole('heading',{name:'Hands up. Follow the targets.'}).waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>localStorage.getItem('jiku:boxing-guide-seen')),'1');
   results.push({width,passed:true});console.log('PASS Jiku guide',width);
  } catch(error) {results.push({width,passed:false,error:String(error)});console.error('FAIL Jiku guide',width,error);await page.screenshot({path:`${out}/jiku-failed-${width}.png`});}
  finally {await context.close();}
 }
} finally {await browser.close();await writeFile(`${out}/jiku-results.json`,JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
