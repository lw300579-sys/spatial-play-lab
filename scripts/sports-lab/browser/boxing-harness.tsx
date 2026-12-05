import React, {useRef, useState, useEffect} from 'react';
import { createRoot } from 'react-dom/client';
import '/src/three-runtime';
import { Canvas, useFrame } from '@react-three/fiber';
import { BoxingGamification, CyberSkeleton } from '/src/components/BoxingGamification';
import { BoxingSFX } from '/src/utils/sfx';
window.React = React; window.BoxingSFX = BoxingSFX;
const mk = (x,y) => ({x,y,z:0,visibility:1});
const pose = Array.from({length:33},()=>mk(.5,.5));
pose[0]=mk(.5,.28); pose[11]=mk(.35,.42);pose[12]=mk(.65,.42);pose[13]=mk(.35,.55);pose[14]=mk(.65,.55);
pose[15]=mk(.42,.31);pose[16]=mk(.58,.31);pose[23]=mk(.4,.65);pose[24]=mk(.6,.65);
window.__pose = pose; window.__loss = false;
setInterval(()=>{
 if(window.__loss) return;
 // Camera inference publishes a completed snapshot. Edits to the next fixture
 // pose must not mutate an already delivered sample between camera ticks.
 const packet=pose.map(p=>({...p})),at=performance.now();
 window.latestWristData={l:packet[15],r:packet[16],t:at/1000,arrivedAt:at,aspect:window.__cameraAspect||390/844,seq:(window.latestWristData?.seq||0)+1};
 window.latestLandmarksData=packet;
 window.boxingTrace?.record('pose',{seq:window.latestWristData.seq,sampleAt:at,arrivedAt:at,aspect:window.latestWristData.aspect,landmarks:packet,source:'synthetic-browser-driver'});
},33);
function CameraProbe(){useFrame(({camera,viewport,size,scene})=>{window.__boxingView={camera,viewport,size,scene}});return null}
function Harness(){
 const left=useRef(null),right=useRef(null);const [,render]=useState(0);
 useEffect(()=>{
  window.__gloves={left,right};
  const timer=setInterval(()=>render(n=>n+1),100);
  return()=>clearInterval(timer);
 },[]);
 return <div style={{height:'100vh'}}><Canvas camera={{position:[0,0,5],fov:75}}><CameraProbe/><CyberSkeleton landmarks={pose} fever={false} gameMode="boxing" leftHandRef={left} rightHandRef={right}/><BoxingGamification landmarks={pose} onTelemetry={undefined} symptoms={[]} gameMode="boxing" leftHandRef={left} rightHandRef={right} geminiApiKey={null} speak={null}/></Canvas></div>
}
createRoot(document.getElementById('root')!).render(<Harness/>);
