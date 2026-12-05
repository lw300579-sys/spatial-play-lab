import {startPreview} from './preview.mjs';import {chromium} from 'playwright';import path from 'node:path';
const root=path.resolve(process.argv[2]||'.artifacts/sports-lab/boxing-fix-2026-10-16/candidate');
const server=await startPreview('boxing',root,{cacheDir:path.resolve('.artifacts/sports-lab/boxing-fix-2026-10-16/evidence/.debug-cache')});
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:390,height:844}});page.on('console',m=>console.log(m.type(),m.text()));page.on('pageerror',e=>console.log('ERROR',e));
await page.goto(server.url+'/__sports_lab/boxing.html?boxingTrace=1');await page.waitForTimeout(10000);console.log(await page.evaluate(()=>({game:window.boxingGameState,gloves:window.__gloves&&{left:window.__gloves.left.current?.position.toArray(),right:window.__gloves.right.current?.position.toArray()},wrist:window.latestWristData,events:window.boxingTrace?.export().events.slice(-5)})));
await page.screenshot({path:path.resolve('.artifacts/sports-lab/boxing-fix-2026-10-16/evidence/debug.png')});await browser.close();await server.close();
