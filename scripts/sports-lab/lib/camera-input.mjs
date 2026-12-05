// Y4M fake cameras require constant cadence. Preserve the nominal source rate
// by default; explicit lower rates/resolutions are separate experiments.
export function cameraInputPlan(probe,{fps='native',longEdge,crop,mirror=false}={}) {
  const stream=probe.streams?.find(s=>s.codec_type==='video');
  if(!stream||!(stream.width>0&&stream.height>0))throw Error('Input needs a video stream');
  const rate=value=>{const [n,d=1]=String(value).split('/').map(Number);return n/d;};
  const native=rate(stream.avg_frame_rate)||rate(stream.r_frame_rate);
  const selected=fps==='native'?native:Number(fps);
  if(!Number.isFinite(selected)||selected<1||selected>240)throw Error('Camera replay fps must be native or 1–240');
  if(longEdge!==undefined&&(!Number.isInteger(longEdge)||longEdge<64||longEdge>4096))throw Error('Camera long edge must be an integer 64–4096');
  if(crop&&!/^\d+:\d+:\d+:\d+$/.test(crop))throw Error('Invalid crop');
  const filters=[crop?`crop=${crop}`:null,mirror?'hflip':null,longEdge?`scale=w='if(gte(iw,ih),min(iw,${longEdge}),-2)':h='if(gte(iw,ih),-2,min(ih,${longEdge}))'`:null,'scale=trunc(iw/2)*2:trunc(ih/2)*2',`fps=${selected}`,'format=yuv420p'].filter(Boolean);
  return {source:{width:stream.width,height:stream.height,averageFrameRate:stream.avg_frame_rate,nominalFrameRate:stream.r_frame_rate},output:{fps:selected,longEdge:longEdge??null,crop:crop??null,mirror},cadence:'constant-rate-resampling',limitation:'Y4M does not retain variable-frame-rate timestamps or physical camera exposure timing.',filters:filters.join(',')};
}
