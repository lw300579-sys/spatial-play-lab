import {aggregate} from './metrics.mjs';
export function validatePolicy(p) {
  if(p?.schemaVersion!==1||!p.id||!Array.isArray(p.sports)||p.sports.length!==3||new Set(p.sports).size!==3||p.sports.some(s=>!['baseball','tennis','boxing'].includes(s)))throw new Error('Invalid release policy');
  for(const key of ['minHoldoutSessionsPerSport','minHoldoutEventsPerKind','minHoldoutNegativeMsPerSport','maxDetectionP95Ms','minDeviceSessionMs','maxDeviceFrameP95Ms','maxEvidenceAgeHours'])if(!Number.isFinite(p[key])||p[key]<=0)throw new Error(`Invalid policy ${key}`);
  for(const key of ['minRecall','minPrecision','minTrackedFraction'])if(!Number.isFinite(p[key])||p[key]<=0||p[key]>1)throw new Error(`Invalid policy ${key}`);
  for(const key of ['maxNegativeFalsePositives','maxRecallRegression','maxExtraFalsePositives','maxLatencyRegressionMs'])if(!Number.isFinite(p[key])||p[key]<0)throw new Error(`Invalid policy ${key}`);
  for(const sport of p.sports)for(const key of ['requiredKinds','requiredBrowserCases'])if(!Array.isArray(p[key]?.[sport])||!p[key][sport].length)throw new Error(`Missing ${sport} ${key}`);
  if(!Array.isArray(p.requiredCameraPipelineSports)||[...p.requiredCameraPipelineSports].sort().join(',')!=='baseball,boxing,tennis')throw new Error('Camera pipeline evidence is required for all sports');
  if(p.requiredMutationCases!==undefined&&(!Array.isArray(p.requiredMutationCases)||!p.requiredMutationCases.length||p.requiredMutationCases.some(id=>typeof id!=='string'||!id)||new Set(p.requiredMutationCases).size!==p.requiredMutationCases.length))throw Error('Invalid required mutation cases');
  if(!Array.isArray(p.requiredDeviceCases)||!p.requiredDeviceCases.length)throw new Error('Missing device cases');return p;
}
export function regressions(before,after,policy) {
  if(!before.metrics||!after.metrics)return [];
  const a=before.metrics,b=after.metrics,result=[];
  if(a.recall!==null&&b.recall<a.recall-policy.maxRecallRegression-1e-9)result.push(`recall ${a.recall.toFixed(3)} → ${b.recall.toFixed(3)}`);
  if(b.fp>a.fp+policy.maxExtraFalsePositives)result.push(`false positives ${a.fp} → ${b.fp}`);
  if(a.latencyP95Ms!==null&&b.latencyP95Ms!==null&&b.latencyP95Ms>a.latencyP95Ms+policy.maxLatencyRegressionMs+1e-6)result.push(`p95 detection delay ${a.latencyP95Ms.toFixed(1)} → ${b.latencyP95Ms.toFixed(1)} ms`);
  // Counts alone can hide fixing one movement while breaking another.
  const beforeMatched=new Set(before.matches.map(m=>m.expected.id)),afterMatched=new Set(after.matches.map(m=>m.expected.id));
  for(const id of beforeMatched)if(!afterMatched.has(id))result.push(`previously recognized event lost: ${id}`);
  const priorDelay=new Map(before.matches.map(m=>[m.expected.id,m.latencyMs]));
  for(const m of after.matches)if(priorDelay.has(m.expected.id)&&m.latencyMs>priorDelay.get(m.expected.id)+policy.maxLatencyRegressionMs+1e-6)result.push(`individual event delayed: ${m.expected.id} (${priorDelay.get(m.expected.id).toFixed(1)} → ${m.latencyMs.toFixed(1)} ms)`);
  return result;
}
export function evaluateGate(report,policy,evidence={},now=Date.now()) {
  validatePolicy(policy);const blockers=[],failures=[],checks=[];
  const fail=(code,message)=>failures.push({code,message});const block=(code,message)=>blockers.push({code,message});
  if(policy.requiredMutationCases?.length){
    const m=evidence.mutations;
    if(!m||m.kind!=='private-runtime-mutation-tests'||m.baselineId!==report.baselineId||m.harnessSha256!==report.harnessSha256||m.artifactsVerified!==true||!Number.isFinite(Date.parse(m.createdAt))||now-Date.parse(m.createdAt)>policy.maxEvidenceAgeHours*3600000||Date.parse(m.createdAt)>now)block('MUTATION_BINDING','Known-bug mutation evidence missing or for a different baseline/harness');
    else for(const id of policy.requiredMutationCases){
      const c=m.cases?.find(c=>c.id===id);
      if(!c)block('MUTATION_CASE',`${id}: missing`);
      else if(c.status!=='KILLED'||c.control?.passed!==true||c.mutant?.passed!==false||!c.mutant.applied||c.mutant.timedOut||c.error)fail('MUTATION_CASE',`${id}: ${c.status}; the test must pass unchanged code and reject the applied mutation`);
    }
  }
  for(const row of report.rows) {
    if(row.error){fail('REPLAY_ERROR',`${row.sport}/${row.sessionId}/${row.variant}: ${row.error}`);continue;}
    if(row.required) {
      for(const message of row.regressions)fail('REGRESSION',`${row.sport}/${row.sessionId}/${row.variant}: ${message}`);
      if((row.sourceKind==='synthetic'||row.split==='regression')&&row.variant==='original'&&row.score.metrics&&(row.score.metrics.fn||row.score.metrics.fp))fail('CONTRACT',`${row.sessionId}: ${row.score.metrics.fn} missed, ${row.score.metrics.fp} unexpected events`);
    }
  }
  for(const sport of policy.sports) {
    const original=report.rows.filter(r=>r.sport===sport&&r.variant==='original'&&!r.error);
    const measured=original.filter(r=>r.split==='holdout'&&['sensor-capture','camera-video'].includes(r.sourceKind)&&r.score.status==='SCORED'&&(sport!=='tennis'||r.scope==='projected-gesture-recorded-camera'));
    const uniqueSources=new Set(measured.map(r=>r.sourceSha256));
    if(uniqueSources.size!==measured.length)block('DUPLICATE_HOLDOUT',`${sport}: duplicate original recordings cannot inflate holdout metrics`);
    if(uniqueSources.size<policy.minHoldoutSessionsPerSport)block('REAL_HOLDOUT',`${sport}: ${uniqueSources.size}/${policy.minHoldoutSessionsPerSport} independently captured, reviewed holdout sessions`);
    for(const kind of policy.requiredKinds[sport]) {
      const rows=measured.flatMap(r=>r.score.matches.filter(m=>m.expected.kind===kind));
      const count=measured.reduce((n,r)=>n+r.score.matches.filter(m=>m.expected.kind===kind).length+r.score.misses.filter(e=>e.kind===kind).length,0);
      if(count<policy.minHoldoutEventsPerKind)block('ACTION_COVERAGE',`${sport}/${kind}: ${count}/${policy.minHoldoutEventsPerKind} labeled holdout events`);
      if(count&&rows.length/count<policy.minRecall)fail('ACTION_RECALL',`${sport}/${kind}: ${rows.length}/${count} recognized`);
    }
    for(const row of measured)if(!Number.isFinite(row.trackingFraction)||row.trackingFraction<policy.minTrackedFraction)fail('TRACKING_COVERAGE',`${sport}/${row.sessionId}: insufficient tracked input in reviewed intervals`);
    const m=aggregate(measured);checks.push({sport,holdout:m});
    const fullNegativeMs=measured.filter(r=>policy.requiredKinds[sport].every(k=>(r.reviewedKinds||policy.requiredKinds[sport]).includes(k))).reduce((n,r)=>n+r.score.metrics.negativeMs,0);
    if(fullNegativeMs<policy.minHoldoutNegativeMsPerSport)block('NEGATIVE_COVERAGE',`${sport}: ${Math.round(fullNegativeMs/1000)}/${policy.minHoldoutNegativeMsPerSport/1000} seconds of reviewed negative holdout input`);
    if(m.recall!==null&&m.recall<policy.minRecall)fail('RECALL',`${sport}: holdout recall ${m.recall}`);
    if(m.precision!==null&&m.precision<policy.minPrecision)fail('PRECISION',`${sport}: holdout precision ${m.precision}`);
    if(m.negativeFalsePositives>policy.maxNegativeFalsePositives)fail('PHANTOM_ACTION',`${sport}: ${m.negativeFalsePositives} actions during labeled negative input`);
    if(m.latencyP95Ms!==null&&m.latencyP95Ms>policy.maxDetectionP95Ms)fail('LATENCY',`${sport}: p95 detection delay ${m.latencyP95Ms.toFixed(1)} ms`);
    const browser=evidence.browser;
    if(!Number.isFinite(Date.parse(browser?.createdAt))||now-Date.parse(browser.createdAt)>policy.maxEvidenceAgeHours*3600000||Date.parse(browser.createdAt)>now)block('BROWSER_AGE',`${sport}: browser run must have a valid recent date`);
    if(browser?.sourceHashes?.[sport]!==report.candidate[sport].source.sha256||report.candidate[sport].source.context&&browser?.sourceContexts?.[sport]!==report.candidate[sport].source.context.sha256||browser?.harnessSha256!==report.harnessSha256||browser?.artifactsVerified!==true)block('BROWSER_BINDING',`${sport}: browser evidence missing or belongs to different source/configuration/harness`);
    else for(const id of policy.requiredBrowserCases[sport]) {
      const c=browser.cases?.find(c=>c.sport===sport&&c.id===id);
      if(!c)block('BROWSER_CASE',`${sport}/${id}: missing`);else if(c.status!=='PASS')fail('BROWSER_CASE',`${sport}/${id}: ${c.error||c.status}`);
    }
    if(policy.requiredCameraPipelineSports?.includes(sport)){const pipeline=evidence.camera?.find(c=>c.sport===sport);if(!pipeline||pipeline.sourceSha256!==report.candidate[sport].source.sha256||report.candidate[sport].source.context&&pipeline.sourceContextSha256!==report.candidate[sport].source.context.sha256||pipeline.harnessSha256!==report.harnessSha256||pipeline.artifactsVerified!==true||!Number.isFinite(Date.parse(pipeline.createdAt))||now-Date.parse(pipeline.createdAt)>policy.maxEvidenceAgeHours*3600000||Date.parse(pipeline.createdAt)>now)block('CAMERA_PIPELINE',`${sport}: missing recorded-pixel run through the actual camera pipeline for this source/configuration`);else if(!pipeline.passed)fail('CAMERA_PIPELINE',`${sport}: ${pipeline.error||'recorded camera pipeline failed'}`);}
    const device=evidence.device?.find(d=>d.sport===sport);
    if(!device){block('DEVICE',`${sport}: physical-device acceptance has not been recorded`);continue;}
    if(device.sourceSha256!==report.candidate[sport].source.sha256||device.distSha256!==report.candidate[sport].dist?.sha256){block('DEVICE_BINDING',`${sport}: device evidence is for a different source/build`);continue;}
    if(device.kind!=='physical-device'||!device.reviewer||!device.environment?.device||!device.environment?.os||!device.environment?.browser||!Array.isArray(device.artifacts)||!device.artifacts.length||device.artifactsVerified!==true)block('DEVICE_PROVENANCE',`${sport}: reviewer, device environment and verified recording artifacts are required`);
    const age=now-Date.parse(device.recordedAt);if(!Number.isFinite(age)||age<0||age>policy.maxEvidenceAgeHours*3600000)block('DEVICE_AGE',`${sport}: evidence missing a valid recent date`);
    for(const id of policy.requiredDeviceCases){const c=device.cases?.find(c=>c.id===id);if(!c||c.status==='PENDING')block('DEVICE_CASE',`${sport}/${id}: pending`);else if(c.status!=='PASS'||!c.observed||!device.artifacts?.some(a=>a.id===c.artifactId)||!Number.isFinite(c.atMs)||c.atMs<0||c.atMs>device.durationMs)fail('DEVICE_CASE',`${sport}/${id}: ${c.status} or missing observation`);}
    if(!Number.isFinite(device.durationMs)||device.durationMs<policy.minDeviceSessionMs)block('DEVICE_DURATION',`${sport}: sustained session evidence is too short`);
    if(!Number.isFinite(device.frameP95Ms))block('DEVICE_PERFORMANCE',`${sport}: missing measured p95 frame time`);else if(device.frameP95Ms>policy.maxDeviceFrameP95Ms)fail('DEVICE_PERFORMANCE',`${sport}: p95 frame time ${device.frameP95Ms} ms`);
  }
  if(!evidence.build?.passed)block('BUILD','All three original production builds must pass for this run');
  return {decision:failures.length?'FAIL':blockers.length?'BLOCKED':'PASS',failures,blockers,checks};
}
