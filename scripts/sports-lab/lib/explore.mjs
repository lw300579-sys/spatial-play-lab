import path from 'node:path';
import {writeFile,mkdir} from 'node:fs/promises';
import {syntheticSessions} from './synthetic.mjs';
import {validateSession} from './schema.mjs';
import {replay} from './adapters.mjs';
import {score} from './metrics.mjs';
import {perturb} from './perturb.mjs';
import {verifySnapshot,fingerprintHarness} from './snapshot.mjs';
import {hash,sourceManifest,writeJSON,exists} from './io.mjs';

/** Vary the 200 ms stroke only. Preserve preparation, hold and recovery time.
 * Interpolation of engineered poses is diagnostic, not a human biomechanical model. */
export function gestureProbe(input,{amplitude=1,strokeMs=200}={}) {
  if(!Number.isFinite(amplitude)||amplitude<=0||!Number.isFinite(strokeMs)||strokeMs<40||strokeMs>1000)throw Error('Invalid gesture probe');
  const s=structuredClone(input),period=2000+strokeMs-200,cycles=Math.round(input.durationMs/2000);
  const oldLocal=t=>t<600?t:t<600+strokeMs?600+(t-600)*200/strokeMs:t-strokeMs+200;
  const base=input.frames[0].landmarks;
  s.durationMs=period*cycles;s.frames=[];
  let cursor=0;
  for(let tick=0;tick/240*1000<=s.durationMs;tick++){
    const atMs=tick/240*1000,cycle=Math.min(cycles-1,Math.floor(atMs/period)),local=atMs-cycle*period,old=cycle*2000+oldLocal(local);
    while(cursor+1<input.frames.length&&input.frames[cursor+1].atMs<=old)cursor++;
    const a=input.frames[cursor],b=input.frames[Math.min(cursor+1,input.frames.length-1)],fraction=Math.max(0,Math.min(1,(old-a.atMs)/(b.atMs-a.atMs||1)));
    const lm=a.landmarks.map((p,i)=>{const v={...p};for(const axis of ['x','y','z'])if(Number.isFinite(p[axis])&&Number.isFinite(b.landmarks[i][axis]))v[axis]=base[i][axis]+amplitude*(p[axis]+fraction*(b.landmarks[i][axis]-p[axis])-base[i][axis]);return v;});
    s.frames.push({atMs,sampleAtMs:atMs,landmarks:lm,state:{serveReady:false}});
  }
  const warp=at=>{const c=Math.floor(at/2000),t=at%2000;return c*period+(t<600?t:t<800?600+(t-600)*strokeMs/200:t+strokeMs-200);};
  s.annotations.events=s.annotations.events.map(e=>({...e,startMs:warp(e.startMs),endMs:warp(e.endMs)}));
  for(const key of ['negativeWindows','reviewedWindows'])s.annotations[key]=s.annotations[key].map(w=>({startMs:warp(w.startMs),endMs:warp(w.endMs)}));
  s.source={kind:'synthetic',description:'Engineered amplitude/duration probe. Not measured human accuracy; interpolation does not enforce bone lengths.'};
  return validateSession(s);
}

export async function explore(config,out) {
  if(await exists(out))throw Error('Exploration output exists; choose a new directory');await mkdir(out,{recursive:true});
  const baseline=await verifySnapshot(config.baseline),harnessRoot=path.resolve(import.meta.dirname,'..');
  const report={schemaVersion:1,kind:'synthetic-response-surface',createdAt:new Date().toISOString(),baselineId:hash(baseline),harnessSha256:await fingerprintHarness(harnessRoot),scope:'gesture intent only; diagnostic generated motion; no physical or contact claims',sources:{},rows:[]};
  const fixtures=syntheticSessions({cycles:2});
  for(const sport of ['baseball','tennis','boxing']){
    report.sources[sport]=(await sourceManifest(config.apps[sport].root)).sha256;
    const input=fixtures.find(s=>s.id===`synthetic-${sport}-actions`);
    for(const amplitude of [.5,.75,1,1.25,1.5])for(const strokeMs of [100,150,200,300,450]){
      const probe=gestureProbe(input,{amplitude,strokeMs});
      for(const sampleHz of [10,15,30,60])for(const phaseFraction of [0,.25,.5,.75]){
        const variant={id:'response-surface',sampleHz,samplePhaseMs:1000/sampleHz*phaseFraction},s=perturb(probe,variant);
        const before=await replay(s,path.join(config.baseline,sport)),after=await replay(s,config.apps[sport].root);
        report.rows.push({sport,amplitude,strokeMs,sampleHz,phaseFraction,baseline:score(s,before.events).metrics,candidate:score(s,after.events).metrics,changed:hash(before.events)!==hash(after.events)});
      }
    }
    if((await sourceManifest(config.apps[sport].root)).sha256!==report.sources[sport])throw Error('Source changed during response-surface exploration');
  }
  if(await fingerprintHarness(harnessRoot)!==report.harnessSha256)throw Error('Harness changed during response-surface exploration');
  await writeJSON(path.join(out,'surfaces.json'),report);
  const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sports response surfaces</title><style>body{font:16px system-ui;background:#f6f8fa;color:#142d3d;margin:30px;max-width:1100px}table{border-collapse:collapse;margin:20px 0}th,td{padding:18px;border:2px solid white}td{cursor:pointer}select{font:inherit}pre{white-space:pre-wrap}small{display:block}</style><h1>Where engineered gestures succeed or fail</h1><p>Diagnostic synthetic motion through actual detectors. Every cell combines four sensor phases. Color shows candidate recall across two gestures per phase; numbers show matched/expected actions and false positives. This is not human accuracy, full-controller contact, or phone performance.</p><label>Sport <select id="sport"><option>baseball</option><option>tennis</option><option>boxing</option></select></label> <label>Sensor Hz <select id="hz"><option>10</option><option>15</option><option selected>30</option><option>60</option></select></label><p>Rows: motion amplitude multiplier. Columns: stroke duration in ms. Click a cell for per-phase baseline/candidate measurements.</p><div id="grid"></div><pre id="detail"></pre><p><a href="surfaces.json">Complete evidence JSON</a></p><script>const rows=${JSON.stringify(report.rows)};function draw(){const data=rows.filter(r=>r.sport===sport.value&&r.sampleHz===+hz.value);let h='<table><tr><th>Amplitude / ms</th>'+[100,150,200,300,450].map(d=>'<th>'+d+'</th>').join('')+'</tr>';for(const a of [.5,.75,1,1.25,1.5]){h+='<tr><th>'+a+'×</th>';for(const d of [100,150,200,300,450]){const rs=data.filter(r=>r.amplitude===a&&r.strokeMs===d),sum=k=>rs.reduce((n,r)=>n+r.candidate[k],0),tp=sum('tp'),n=sum('expected'),fp=sum('fp');h+='<td data-a="'+a+'" data-d="'+d+'" style="background:hsl('+Math.round(tp/n*120)+' 50% 80%)">'+tp+'/'+n+'<small>'+fp+' unexpected'+(rs.some(r=>r.changed)?' · CHANGED':'')+'</small></td>';}h+='</tr>';}grid.innerHTML=h+'</table>';grid.querySelectorAll('td').forEach(e=>e.onclick=()=>detail.textContent=JSON.stringify(data.filter(r=>r.amplitude===+e.dataset.a&&r.strokeMs===+e.dataset.d),null,2));}sport.onchange=hz.onchange=draw;draw();</script></html>`;
  await writeFile(path.join(out,'index.html'),html);console.log(`${report.rows.length} diagnostic surface comparisons; ${report.rows.filter(r=>r.changed).length} changed event traces. ${path.join(out,'index.html')}`);return report;
}
