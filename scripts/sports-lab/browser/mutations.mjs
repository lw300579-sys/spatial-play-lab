// Private Vite transforms only. Never edit a game checkout or the frozen copy.
// Exactly one anchor is required; an unapplied mutation is an ERROR, not a kill.
export const MUTATIONS = [
  {id:'baseball-delayed-takeaway',sport:'baseball',file:'/src/game/battingStage.ts',anchor:'const slot = Math.min(BAT_SLOT_TIME, contactDelay * .45);',replacement:'if (elapsed < .14) return 0; elapsed -= .14; const slot = Math.min(BAT_SLOT_TIME, contactDelay * .45);',test:'browser-baseball-response.mjs',assertion:'source-to-visible-response'},
  {id:'baseball-dropped-world-depth',sport:'baseball',file:'/src/components/BatController.tsx',anchor:'fallback, landmarkBuffer.worldLandmarks)',replacement:'fallback, null)',test:'browser-baseball-response.mjs',env:{SPORTS_PROBE_DEPTH:'1'},assertion:'source-to-visible-response'},
  {id:'tennis-lateral-autoserve',sport:'tennis',file:'/src/game/serveIntent.ts',anchor:'if (!ready || !tracked || !Number.isFinite(height))',replacement:'if (ready && tracked && swinging) return true; if (!ready || !tracked || !Number.isFinite(height))',test:'browser-tennis.mjs',assertion:'lateral-preparation-never-serves'},
  {id:'tennis-opponent-autoserve',sport:'tennis',file:'/src/components/OpponentAI.tsx',anchor:'if (!servePreparation.opponentReady)',replacement:'if (false)',test:'browser-tennis.mjs',assertion:'opponent-waits-for-readiness'},
  {id:'boxing-no-forward-recognition',sport:'boxing',file:'/src/boxing/punchIntent.mjs',anchor:'const forward=arm&&this.origin.arm&&',replacement:'const forward=false&&arm&&this.origin.arm&&',test:'browser-forward.mjs',assertion:'short-forward-jab-scores'},
];
export function mutationTransform(mutation,code,id) {
  if(!id.split('?')[0].endsWith(mutation.file))return null;
  const count=code.split(mutation.anchor).length-1;
  if(count!==1)throw Error(`Mutation ${mutation.id}: expected one source anchor, found ${count}`);
  return code.replace(mutation.anchor,mutation.replacement);
}
