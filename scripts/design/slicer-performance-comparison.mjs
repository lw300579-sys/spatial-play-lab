import assert from 'node:assert/strict';
import { FramePacing, bladeDisplayAlpha } from '../../.artifacts/ar-implementation/apps/slicer/src/game/framePacing.ts';

// Delivery every decoded frame, with a 72 ms single-flight inference cost.
// Alternate 30 and 60 fps decoded feeds to expose the scheduling penalty.
function acceptedTimes(newScheduler, cameraFps, targetFps) {
  const targetInterval = 1000 / targetFps;
  const driver = new FramePacing();
  const accepted = [];
  let previousAttempt = -Infinity;
  let workerReady = 0;
  for (let frame = 0; frame <= cameraFps * 10; frame++) {
    const now = frame * 1000 / cameraFps;
    const submit = () => {
      if (now < workerReady) return false;
      accepted.push(now);
      workerReady = now + 72;
      return true;
    };
    if (newScheduler) driver.attempt(frame, now, targetFps, submit);
    else if (now - previousAttempt >= targetInterval) {
      previousAttempt = now;
      submit();
    }
  }
  const gaps = accepted.slice(1).map((at, index) => at - accepted[index]).sort((a, b) => a - b);
  return { accepted: accepted.length, gapP95Ms: gaps[Math.ceil(gaps.length * 0.95) - 1] };
}

const throughput = [30, 60].map(cameraFps => ({ cameraFps, before: acceptedTimes(false, cameraFps, 23), after: acceptedTimes(true, cameraFps, 23) }));
for (const row of throughput) {
  assert(row.after.accepted >= row.before.accepted);
  assert(row.after.gapP95Ms <= row.before.gapP95Ms);
}
let displayed = 0;
let rawSum = 0;
let displaySum = 0;
for (let frame = 0; frame < 120; frame++) {
  const raw = 0.012 * Math.sin(frame * 2.4);
  displayed += (raw - displayed) * bladeDisplayAlpha(1000 / 60, 0.1, Math.abs(raw - displayed));
  rawSum += raw ** 2;
  displaySum += displayed ** 2;
}
const idle = { rawRms: Math.sqrt(rawSum / 120), displayRms: Math.sqrt(displaySum / 120), fastMotionAlpha: bladeDisplayAlpha(1000 / 60, 4, 0.02) };
assert(idle.displayRms < idle.rawRms * 0.5);
assert.equal(idle.fastMotionAlpha, 1);
console.log(JSON.stringify({ throughput, idle }, null, 2));
