// Workbench verification only; never gameplay release evidence.
import assert from 'node:assert/strict';
import path from 'node:path';
import {mkdir,readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {loadConfig,writeJSON} from '../lib/io.mjs';
import {review} from '../lib/review.mjs';
import {validateSession} from '../lib/schema.mjs';
const config=await loadConfig(),out=path.resolve(process.env.SPORTS_LAB_OUTPUT||'.artifacts/sports-lab/review-qa');
await mkdir(out,{recursive:true});const server=await review(config),browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(`http://127.0.0.1:${server.address().port}`,{waitUntil:'domcontentloaded'});
 await page.locator('#session option').first().waitFor({state:'attached'});
 const count=await page.locator('#session option').count();assert(count>=1);
 const options=await page.locator('#session option').evaluateAll(nodes=>nodes.map(n=>({value:n.value,text:n.textContent})));
 const selected=options.find(o=>o.text.startsWith('boxing'))||options[0];
 await page.selectOption('#session',selected.value);await page.waitForFunction(id=>document.querySelector('#provenance').textContent.includes('reviewed')&&document.querySelector('#session').value===id,selected.value);
 await page.locator('#reviewer').fill('UI validation only');
 await page.locator('#time').fill('10.3');await page.locator('#seek').click();
 await page.locator('#timing').filter({hasText:'10300 ms'}).waitFor();
 const downloading=page.waitForEvent('download');await page.locator('#save').click();const download=await downloading;
 await download.saveAs(path.join(out,'export-validation.json'));const session=validateSession(JSON.parse(await readFile(path.join(out,'export-validation.json'),'utf8')));
 assert.equal(session.source.kind,'screen-recording-proxy');assert.equal(session.split,'regression');assert(session.annotations.reviewedKinds.length>0);
 await page.screenshot({path:path.join(out,'review-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:path.join(out,'review-mobile.png'),fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Review UI must fit mobile width');assert.deepEqual(errors,[]);
 await writeJSON(path.join(out,'result.json'),{passed:true,catalogSessions:count,exportValidated:true,provenancePreserved:true,pageErrors:errors,note:'UI-only export was not imported into the corpus.'});console.log('Review workbench: PASS (catalog, seek, scoped labels, export validation, responsive layout)');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
