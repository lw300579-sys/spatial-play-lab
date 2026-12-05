import assert from 'node:assert/strict';import {chromium} from 'playwright';import {writeFile} from 'node:fs/promises';
const out=process.env.SPORTS_LAB_OUTPUT;if(!out)throw Error('SPORTS_LAB_OUTPUT required');const results=[],errors=[];
const browser=await chromium.launch({headless:true,channel:process.env.SPORTS_BROWSER_CHANNEL||'chrome'});let page;
try{
 page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(process.env.BOXING_URL+'/__sports_lab/boxing.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__gloves?.left.current&&window.__boxingView,{},{timeout:60000});
 for(const aspect of [390/844,4/3,16/9,.3]){
  await page.evaluate(aspect=>{window.__cameraAspect=aspect;window.__pose[15].x=.48;window.__pose[16].x=.52;window.__pose[15].y=window.__pose[16].y=.35;window.__pose[15].z=-.6;window.__pose[16].z=.6},aspect);
  await page.waitForTimeout(1400);
  const sample=await page.evaluate(aspect=>{const {camera,viewport,size}=window.__boxingView;
   return ['left','right'].map((side,i)=>{const point=window.__gloves[side].current.position,p=point.clone().project(camera),w=window.__pose[i?16:15];
    const scale=Math.max(size.width/aspect,size.height),drawW=aspect*scale,drawH=scale;
    return {side,actual:{x:(p.x+1)*size.width/2,y:(1-p.y)*size.height/2},expected:{x:size.width-(w.x*drawW+(size.width-drawW)/2),y:w.y*drawH+(size.height-drawH)/2-.08/viewport.height*size.height},z:point.z};});
  },aspect);
  results.push({aspect,sample});for(const s of sample){assert.ok(Math.hypot(s.actual.x-s.expected.x,s.actual.y-s.expected.y)<6,`camera cover mismatch at ${aspect}: ${JSON.stringify(s)}`);assert.equal(s.z,0,'inferred depth must not magnify the boxing marker')}
 }
 // The model can still see shoulders in the cropped-off camera margins.
 await page.evaluate(()=>{window.__cameraAspect=16/9;window.__pose[11].x=.2;window.__pose[12].x=.8;window.resetGameSystems(['boxing'])});
 await page.waitForFunction(()=>window.boxingGameState.targets.some(t=>t.active&&!t.resolved),{},{timeout:6000});
 const mitt=await page.evaluate(()=>({x:window.boxingGameState.targets.find(t=>t.active&&!t.resolved).pos.x,width:window.__boxingView.viewport.width}));
 assert.ok(Math.abs(mitt.x)<=Math.max(0,mitt.width/2-.65));results.push({case:'cropped-off shoulder still produces a visible mitt',mitt});
 assert.deepEqual(errors,[]);
}finally{await writeFile(out+'/browser-boxing-projection.json',JSON.stringify({results,errors},null,2));await browser.close()}
console.log(JSON.stringify({results}));
