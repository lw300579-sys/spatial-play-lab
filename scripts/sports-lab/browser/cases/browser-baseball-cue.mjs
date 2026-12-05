import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;
if(!out)throw Error('SPORTS_LAB_OUTPUT required');
const browser=await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL?{channel:process.env.SPORTS_BROWSER_CHANNEL}:{})});
const results=[],errors=[];
try {
 const page=await browser.newPage({viewport:{width:390,height:844}});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(process.env.BASEBALL_URL+'/?fakepose=1&debug=1');
 await page.getByRole('button',{name:/Step up to bat/i}).click();
 await page.getByRole('button',{name:'I’m ready →'}).click();
 await page.waitForFunction(()=>window.__ball?.pitch?.elapsed>0);
 assert.equal(await page.getByText('BATTING DRILL',{exact:true}).isVisible(),false,'intro banner cannot obscure the first pitch');
 results.push('opening banner clears before the first pitch');
 await page.waitForFunction(()=>window.__ball?.pitch && window.__ball.pitch.duration-window.__ball.pitch.elapsed<.51,{},{timeout:4000});
 const remaining=await page.evaluate(()=>window.__ball.pitch.duration-window.__ball.pitch.elapsed);
 assert(remaining>.40,`cue arrived too late: ${remaining.toFixed(3)}s`);
 await page.getByText('SWING!',{exact:true}).waitFor({state:'visible',timeout:500});
 assert.equal(await page.getByText('BATTING DRILL',{exact:true}).isVisible(),false);
 results.push(`action cue visible with ${remaining.toFixed(3)}s left to the plate`);
 await page.screenshot({path:out+'/baseball-cue.png'});
 assert.deepEqual(errors,[]);
 await writeFile(out+'/browser-baseball-cue.json',JSON.stringify({results,errors},null,2));
 console.log(JSON.stringify({results,errors}));
 await page.close();
} finally { await browser.close(); }
