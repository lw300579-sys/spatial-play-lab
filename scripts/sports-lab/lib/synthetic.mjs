import {validateSession} from './schema.mjs';
const point=(x,y,z=0)=>({x,y,z,visibility:1});
function pose(){const p=Array.from({length:33},()=>point(.5,.5));p[0]=point(.5,.25);p[11]=point(.35,.42);p[12]=point(.65,.42);p[13]=point(.35,.57);p[14]=point(.65,.57);p[15]=point(.42,.32);p[16]=point(.58,.32);p[23]=point(.4,.7);p[24]=point(.6,.7);return p;}
export function syntheticSessions({cycles=6}={}) {
  const sessions=[];
  for(const sport of ['baseball','tennis','boxing'])for(const mode of ['actions','idle','body-sway','depth-noise','tracking-loss']) {
    const durationMs=cycles*2000;const events=[],frames=[];
    for(let at=0;at<=durationMs;at+=1000/30) {
      const p=pose(),cycle=Math.floor(at/2000),local=at%2000,t=Math.max(0,Math.min(1,(local-600)/200));
      const amount=local>1000?Math.max(0,1-(local-1000)/250):t;
      if(sport==='baseball') {p[15]=point(.62,.42);p[16]=point(.632,.42);}
      if(sport==='tennis')p[16]=point(.8,.48);
      if(mode==='actions') {
        if(sport==='boxing') {const side=cycle%2===0?15:16;p[side].x+=(side===15?-1:1)*.012*amount;p[side].y+=.025*amount;p[side].z=-.48*amount;}
        if(sport==='baseball'){p[15].x-=.24*amount;p[16].x-=.24*amount;}
        if(sport==='tennis'){p[16].x-=.5*amount;p[16].y-=.05*amount;}
      }
      if(mode==='body-sway')for(const v of p)v.x+=Math.sin(at/600)*.1;
      if(mode==='depth-noise'){p[15].z=Math.sin(at/60)*.8;p[16].z=Math.cos(at/60)*.8;}
      frames.push({atMs:at,sampleAtMs:at,landmarks:mode==='tracking-loss'&&local>700&&local<1100?null:p,state:{serveReady:false}});
    }
    if(mode==='actions')for(let i=0;i<cycles;i++) {
      const event={id:`event-${i}`,kind:sport==='boxing'?`punch:${i%2===0?'left':'right'}`:'swing',startMs:i*2000+600,endMs:i*2000+1000};events.push(event);
      // These are ordinary rally strokes; they deliberately do not toss a serve.
    }
    const negativeWindows=mode==='actions'?Array.from({length:cycles},(_,i)=>({startMs:i*2000,endMs:i*2000+500})):[{startMs:0,endMs:durationMs}];
    sessions.push(validateSession({schemaVersion:1,id:`synthetic-${sport}-${mode}`,sport,split:'regression',source:{kind:'synthetic',description:'Engineered contract fixture. Not physical accuracy evidence.'},durationMs,handedness:'right',video:{width:390,height:844},viewport:{width:390,height:844},frames,tags:[mode,'portrait'],annotations:{status:'reviewed',reviewer:'fixture-author',reviewedAt:'2026-10-12T00:00:00Z',events,reviewedWindows:[{startMs:0,endMs:durationMs}],negativeWindows}}));
  }
  // Explicit serve protocol: neutral -> raise/toss -> downstroke. Keep the
  // original lateral tennis fixture as rally-only coverage.
  {
    const s=structuredClone(sessions.find(s=>s.id==='synthetic-tennis-actions'));
    s.id='synthetic-tennis-raise-serve';s.tags=['serve','explicit-readiness'];
    s.annotations.events=[];s.annotations.negativeWindows=[];
    for(const f of s.frames){
      const local=f.atMs%2000;
      const lift=Math.max(0,Math.min(1,(local-400)/150));
      const down=Math.max(0,Math.min(1,(local-900)/200));
      const recover=Math.max(0,Math.min(1,(local-1350)/250));
      f.landmarks[16]=point(.70-.35*down*(1-recover),.48+(-.28*lift+.27*down)*(1-recover));
      f.state.serveReady=local<1250;
    }
    for(let i=0;i<cycles;i++){
      const t=i*2000;
      s.annotations.events.push({id:`toss-${i}`,kind:'swing',startMs:t+400,endMs:t+700},
        {id:`stroke-${i}`,kind:'swing',startMs:t+900,endMs:t+1250},
        {id:`serve-${i}`,kind:'serve',startMs:t+900,endMs:t+1250});
      s.annotations.negativeWindows.push({startMs:t,endMs:t+350});
    }
    sessions.push(validateSession(s));
  }
  // Separate naturally moving torso and knee-bend contracts for boxing.
  for(const kind of ['slip_left','slip_right','duck']) {
    const s=structuredClone(sessions.find(s=>s.id==='synthetic-boxing-idle'));s.id=`synthetic-boxing-${kind}`;s.annotations.events=[];s.annotations.negativeWindows=[];
    for(const f of s.frames) {
      const phase=f.atMs%2000,t=Math.max(0,Math.min(1,(phase-600)/180)),v=phase>1100?Math.max(0,1-(phase-1100)/200):t;
      if(kind==='duck'){f.landmarks[25]=point(.42,.95);f.landmarks[26]=point(.58,.95);for(const i of [0,11,12,23,24])f.landmarks[i].y+=.055*v;}
      else{const sign=kind==='slip_left'?1:-1;f.landmarks[0].x+=sign*.10*v;f.landmarks[11].x+=sign*.085*v;f.landmarks[12].x+=sign*.085*v;}
    }
    for(let i=0;i<cycles;i++){s.annotations.events.push({id:`defense-${i}`,kind:`defense:${kind}`,startMs:i*2000+600,endMs:i*2000+1050});s.annotations.negativeWindows.push({startMs:i*2000,endMs:i*2000+500});}
    s.id=`synthetic-boxing-stationary-hands-${kind}`;
    s.tags=['defense','stationary-hands','negative-punch-intent'];
    sessions.push(validateSession(s));
    const guarded=structuredClone(s);guarded.id=`synthetic-boxing-guarded-${kind}`;guarded.tags=['defense','hands-follow-torso'];
    for(const f of guarded.frames){const phase=f.atMs%2000,t=Math.max(0,Math.min(1,(phase-600)/180)),v=phase>1100?Math.max(0,1-(phase-1100)/200):t;
      for(const i of [13,14,15,16]){if(kind==='duck')f.landmarks[i].y+=.055*v;else f.landmarks[i].x+=(kind==='slip_left'?1:-1)*.085*v;}}
    sessions.push(validateSession(guarded));
  }
  return sessions;
}
