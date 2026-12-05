import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const staged = '.artifacts/ar-implementation/apps';
const r23 = '.artifacts/sports-lab/baselines/boxing-phone-approved-r23-2026-11-30/source';
const r27 = '.artifacts/jiku-dojo-r27';
const boxing = join(staged, 'boxing');
const compare = (left, right, file) => {
  assert(readFileSync(join(left, file)).equals(readFileSync(join(right, file))), `Protected file differs in ${right}: ${file}`);
};

for (const file of ['combatLoop.mjs', 'arcadeContact.mjs', 'arcadeDefense.mjs', 'engine.mjs', 'handMotion.mjs', 'punchIntent.mjs', 'rivalContact.mjs', 'strikeClassifier.mjs', 'tracking/handTracker.mjs']) {
  compare(r23, boxing, `src/boxing/${file}`);
}
for (const file of ['src/boxing/liveGloves.mjs', 'src/components/boxing/BoxingGloves3D.tsx', 'src/components/boxing/BoxingOpponent3D.tsx', 'src/components/BoxingGamification.tsx', 'src/services/cameraFrames.ts', 'src/workers/pose.worker.ts']) {
  compare(r27, boxing, file);
}
const oldAssets = join(r27, 'dist/pose-runtime');
const newAssets = join(boxing, 'dist/pose-runtime');
const boxingBuild = JSON.parse(readFileSync(join(boxing, 'dist/build-info.json'), 'utf8'));
assert.equal(boxingBuild.workerEnabled, true, 'Boxing release must be built with VITE_POSE_WORKER=1');
for (const file of readdirSync(oldAssets, { recursive: true, withFileTypes: true })) {
  if (file.isFile()) compare(oldAssets, newAssets, join(file.parentPath.slice(oldAssets.length), file.name));
}

const slicer = join(staged, 'slicer');
const slicerSource = '../AR Fruit Slicer';
for (const file of ['game/fruitField.ts', 'game/BladeTracker.ts', 'game/motionBridge.ts', 'game/visionPipeline.ts', 'workers/visionWorker.ts', 'store/useGameStore.ts']) {
  compare(slicerSource, slicer, `src/${file}`);
}

const baseball = join(staged, 'baseball');
const baseballSource = '../AR Baseball/web-ar';
for (const file of ['components/BallSpawner.tsx', 'components/Bat.tsx', 'components/CameraFeed.tsx', 'components/BaseRunners3D.tsx', 'game/batKinematics.ts', 'game/baseRunning.ts', 'game/cameraScheduler.ts', 'game/visionPipeline.ts', 'utils/BaseballSwingTracker.ts', 'utils/PoseGeometry.ts', 'utils/TrackingService.ts', 'workers/VisionWorker.ts', 'store/useBaseballStore.ts']) {
  compare(baseballSource, baseball, file);
}

console.log(JSON.stringify({ boxing: { r23CombatIdentical: true, r27TrackedPresentationAndBinariesIdentical: true }, slicer: { collisionAndInferenceIdentical: true }, baseball: { batCameraAndBaseRunningSourceIdentical: true, reference: 'November 23 golden Next.js project' } }, null, 2));
