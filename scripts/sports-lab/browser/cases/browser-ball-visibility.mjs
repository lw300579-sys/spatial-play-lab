import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
const out = process.env.SPORTS_LAB_OUTPUT;
if (!out) throw Error('SPORTS_LAB_OUTPUT required');
const browser = await chromium.launch({headless:true,...(process.env.SPORTS_BROWSER_CHANNEL ? {channel:process.env.SPORTS_BROWSER_CHANNEL} : {})});
const results = [], errors = [];
try {
  for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
    const page = await browser.newPage({viewport});
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(process.env.TENNIS_URL+'/?fakepose=1&debug=1');
    await page.getByRole('button',{name:/Step onto court/i}).click();
    await page.getByRole('button',{name:'I’m ready →'}).click();
    await page.waitForFunction(()=>window.__lb && window.__ball && window.__sportsLabBall);
    await page.waitForTimeout(3500);
    async function visible(label) {
      const ball = await page.evaluate(()=>window.__sportsLabBall());
      assert(ball.visible && ball.haloVisible, `${label}: actual ball mesh and halo must be visible`);
      assert(ball.inFrame, `${label}: ball must be in the camera frustum`);
      // Verify rendered pixels as well as scene flags. A hidden parent, occluder,
      // material or camera regression must not pass because physics still runs.
      const png = await page.screenshot({path:`${out}/tennis-ball-${viewport.width}-${label}.png`});
      const {data,info} = await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      let lime = 0;
      for(let y=Math.max(0,Math.floor(ball.y)-18); y<Math.min(info.height,ball.y+18); y++)
        for(let x=Math.max(0,Math.floor(ball.x)-18); x<Math.min(info.width,ball.x+18); x++) {
          const i=(y*info.width+x)*4;
          if(data[i]>110 && data[i+1]>160 && data[i+2]<110 && data[i+1]-data[i]>12) lime++;
        }
      assert(lime>=8, `${label}: no recognizable lime ball in rendered pixels (${lime}) at ${JSON.stringify(ball)}`);
      results.push(`${viewport.width}x${viewport.height}: visible ${label} ball (${lime} lime pixels)`);
    }
    await visible('ready');
    for (const label of ['outgoing','incoming','bounced']) {
      await page.evaluate(label=>{
        const b=window.__ball;b.status=label==='bounced'?'bounced':'in_air';
        b.pos.set(0,.8,-2);b.vel.set(0,0,label==='outgoing'?-1:1);b.spin.set(0,0,0);
        b.lastHitter=label==='outgoing'?'player':'opponent';b.bounceCount=label==='bounced'?1:0;b.isServe=false;
      },label);
      await page.waitForTimeout(80);
      await visible(label);
    }
    await page.evaluate(()=>{window.__ball.status='idle';});
    await page.waitForTimeout(60);
    assert.equal(await page.evaluate(()=>window.__sportsLabBall().visible),false,'resolved point hides the stale ball');
    await page.evaluate(()=>{window.__ball.status='serve_ready';window.__ball.servingSide='player';});
    await page.waitForTimeout(80);
    await visible('next-serve');
    await page.close();
  }
  assert.deepEqual(errors,[]);
  await writeFile(out+'/browser-ball-visibility.json',JSON.stringify({results,errors},null,2));
  console.log(JSON.stringify({results,errors}));
} finally { await browser.close(); }
