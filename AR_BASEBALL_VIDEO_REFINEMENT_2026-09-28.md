# AR Baseball device-video refinement — 2026-09-28

## Evidence reviewed

- Source: `ScreenRecording_09-26-2026 12-11-20_1.MP4`
- Duration: 29.845 seconds
- Frame: 1320×2868 portrait, approximately 57 fps, with audio
- Evidence boundary: this is a composited screen recording, not raw front-camera footage. It proves the visible app response in this session; it does not support a population-level recognition or latency claim.

## Timestamped interaction trace

| Time | Visible behavior | Finding |
|---|---|---|
| 00:00–00:02 | Gameplay is already open. Status changes from `AR WEBCAM READY · STAND IN VIEW` to `AR BODY TRACKING ACTIVE`. | No visible T-pose or reach-calibration gate occurs before play. |
| 00:02–00:08 | Pitcher, ball, field, and HUD are active. The virtual bat stays in the same lower-left ready pose. | Tracking status alone does not produce a visible bat response. |
| 00:08–00:20 | Multiple ball positions and prompts are visible while the bat remains visually fixed. | The reported physical swings do not produce a clear virtual swing path in this recording. |
| 00:20–00:26 | Tracking status alternates between ready/active while play continues. The bat still does not visibly traverse the zone. | Recovery/status changes are not paired with actionable swing-input feedback. |
| 00:26–00:28 | The iOS share sheet covers the app briefly. | OS UI, not an app defect. |
| 00:28–00:29.845 | The game returns with the same field composition and ready bat pose. | Second-session behavior cannot be assessed from this clip. |

## Visual finding

The old portrait composition devoted roughly the upper half of the screen to sky and an oversized cloud. The configured downward camera target was not applied during calibration or between pitches, and the 22-meter center-field jumbotron was also too large for a narrow phone viewport.

## Refinements implemented in the local deployed-app source

- Added a real T-pose calibration gate followed by a required practice-swing input check.
- Passed MediaPipe metric world landmarks through the worker/pipeline instead of reconstructing all motion from normalized image depth.
- Made wrist visibility tolerant of normal swing blur while keeping stricter torso confidence.
- Changed swing onset to two clean pose deltas with shoulder-relative displacement/coherence gates.
- Removed the duplicate visual wind-up after recognition; a detected swing now enters the forward drive phase immediately, with speed-scaled duration.
- Anchored the authored Wii-style arc to the player's live grip offset and fixed left-handed propagation.
- Kept the whole ready bat visible in portrait and applied the downward camera framing at all times.
- Reduced the jumbotron footprint and capped mobile render density/shadow cost.
- Added camera-start timeout, diagnostic error copy, retry, and return-to-modes recovery.
- Added live tracking-loss feedback, named icon controls, and modal semantics.
- Locked forced-walk advancement and tie outcomes into the executable rules suite.

## Verification

- `npm test`: 6/6 passing, including forced-walk and tie regressions.
- `npx tsc --noEmit`: passing.
- `npm run build`: passing production Next.js build.
- Headless portrait QA at 390×844 confirms the full ready bat, strike lane, pitcher, and field are visible with only a shallow sky band.
- Denied-camera browser flow reaches named Retry and Back controls, and Back returns to mode selection.

## Remaining physical-device gate

The attached clip cannot verify the revised camera model because it contains the old composited UI rather than raw camera frames. The next phone run should record the new T-pose, the practice-swing confirmation, at least ten slow/medium/fast swings from both sides, deliberate non-swing repositioning, hand loss/reacquisition, and a five-minute uninterrupted session. Measure recognition and end-to-visible-bat latency from that run without generalizing one user's sample to overall accuracy.
