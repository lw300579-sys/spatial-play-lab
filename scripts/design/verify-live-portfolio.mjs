import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const base=process.env.PORTFOLIO_URL || 'https://ari-swerdlow.vercel.app';
const out=process.env.PORTFOLIO_QA_OUT || '.artifacts/design/vercel-release';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'chrome'});
const results=[];
try {
 for(const width of [390,1440]) {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try {
   const response=await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});assert.equal(response.status(),200);
   await page.getByRole('heading',{name:'I build software you move.'}).waitFor();
   for(const label of ['Jiku Boxing','Jiku Baseball','Baseline OS']) {
    await page.getByRole('group',{name:'Featured projects'}).getByRole('button',{name:label,exact:true}).click();
    const hero=page.locator('#hero-product img');
    await hero.evaluate(image=>image.decode());
    const image=await hero.evaluate(img=>({loaded:img.complete&&img.naturalWidth>0,src:img.currentSrc}));
    assert(image.loaded,`${label} media did not load: ${image.src}`);
   }
   assert.equal(await page.locator('[data-project]').count(),7);
   assert.equal(await page.locator('.flagship-stage img').count(),5);
   for(const capture of await page.locator('.flagship-stage img, .project-row-image img').all()) {
    await capture.scrollIntoViewIfNeeded();
    const frame=await capture.evaluate(async image=>{
     await image.decode();
     return {
      source:image.currentSrc,
      nativeRatio:image.naturalWidth/image.naturalHeight,
      displayRatio:image.width/image.height,
      fit:getComputedStyle(image).objectFit,
     };
    });
    assert.equal(frame.fit,'contain',`Capture uses a crop: ${frame.source}`);
    assert(Math.abs(frame.nativeRatio-frame.displayRatio)<0.035,`Capture is stretched: ${frame.source}`);
    assert(!frame.source.includes('product-art'),`Catalog is showing product illustration: ${frame.source}`);
   }
   assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=1);
   await page.getByRole('button',{name:/Play without camera/}).click();
   assert.deepEqual(await page.locator('[data-project]').evaluateAll(nodes=>nodes.map(node=>node.dataset.project)),
    ['jiku-tennis','jiku-fitness','ar-baseball','ar-slicer','arcade-runner']);
   await page.getByRole('button',{name:/All products/}).click();
   await page.getByRole('link',{name:'AS Ari Swerdlow, back to top'}).click();
   await page.screenshot({path:`${out}/portfolio-live-${width}.png`});
   assert.equal(errors.length,0,errors.join('\n'));
   results.push({url:base,width,passed:true,checks:['three project captures decoded','five selected-work frames and seven product captures decoded at native proportions','camera-free products discoverable','no horizontal overflow','no page errors']});console.log('PASS live portfolio',width);
  }catch(error){results.push({url:base,width,passed:false,error:String(error)});console.error(error);}
  finally{await context.close();}
 }
}finally{await browser.close();await writeFile(`${out}/portfolio-browser-verification.json`,JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
