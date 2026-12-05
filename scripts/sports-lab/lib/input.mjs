// Observation availability, not action recognition or controller readiness.
// Keep the definitions explicit so a healthy face cannot conceal a missing hand.
export const INPUT_FRESH_MS = {baseball:180, tennis:280, boxing:200};
export const usableJoint = (p, confidence=.35) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.visibility??1)>=confidence;
export function inputChannels(sport, lm, right=true, previousBody=false) {
  const good=(ids,c=.35)=>!!lm&&ids.every(i=>usableJoint(lm[i],c));
  if(sport==='baseball') return {swing:!!lm&&(good([15])||good([16]))&&(good([11,12])||previousBody)};
  if(sport==='tennis') return {swing:good(right?[16,12]:[15,11]),serve:good(right?[16,12]:[15,11])};
  if(sport==='boxing') return {'punch:left':good([0,11,12,15],.45),'punch:right':good([0,11,12,16],.45),defense:good([0,11,12],.5)};
  throw Error(`Unknown sport ${sport}`);
}
