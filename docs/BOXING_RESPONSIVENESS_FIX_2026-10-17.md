# Boxing: restore live response — October 17, 2026

The new phone recording shows a real regression in usability. The coaching HUD is visibly unstyled and stacked over the camera; the opening has long stretches with no useful visible readiness feedback; later, several apparent left-hand attempts occur before a mitt resolves. The prior synthetic tests did not establish acceptable phone feel. This revision prioritizes cue clarity, immediate motion presentation and removing avoidable recognition delays.

The corrected build is isolated in `.artifacts/sports-lab/boxing-responsiveness-2026-10-17/candidate`, branch `codex/boxing-live-response`, commit `aa706c2787c0236343cc7dba22456a045484e817`, based on preserved polish/diagnostic candidate `99f16b2`. The previously approved October 15 baseline and all existing deployments remain preserved. This is a candidate, not a new phone acceptance checkpoint.

Source SHA-256: `5ba7a3fa9127a1b71e4f34c9e5642f08395844d37552eb25d9d28da6480a3cb9`. Tested and staged static-build SHA-256: `ff9d5539b74cb2408e03f8db1fb28042110567b8fdadd805d7095f3a6e361864`. Preview archive SHA-256: `713923a57499f3431425c6e11d3088568808b0c19322cf0a6e68777191589b7b`.

## Recording evidence

Input: `/Users/ariswerdlow/Downloads/ScreenRecording_10-17-2026 13-42-37_1.MP4`. SHA-256: `1b91bca68b5e9b461d6263a5e9c6dda7bc62e176301be99fdcbd2837bdc10fb2`. Duration: 77.756667 seconds; resolution 1320×2868. Container metadata reports 4,658 video frames; the frame timestamp extraction returns 4,657 timestamped records.

Reviewed a 39-frame whole-session survey plus 137 selected action frames from approximately 43–72 seconds. Selection timestamps match the native PTS list within 0.00000033 seconds. This is not a claim to have individually inspected every video frame. Evidence, images and coverage metadata are in `review/`.

- Around 6–12 and 24–38 seconds: camera is visible with no useful in-ring readiness feedback.
- Around 14–16, 40–42 and throughout active play: HUD strings appear as bare stacked text. The intended cue card, totals layout and hand legend styling are absent. Desktop Chrome screenshots from the earlier publication had those styles; the exact phone CSS request/application failure is not recoverable from the recording alone.
- Around 44–46 seconds: the player holds guard and begins punching before the first readable mitt is available. The previous shadow startup included an additional two-second elapsed-time gate after guard readiness.
- Around 64.1–65.8 seconds: repeated visible left-hand motions/contact-like overlaps precede the accepted jab. Original tracking was not supplied, so the clip does not establish which individual rejection condition occurred.
- Some no-mitt intervals correspond to defensive cues. Their unstyled presentation makes the change of objective hard to read. Cropped knees also remain a known limitation for verifying a whole-body duck.

The new guide, hand accents and HUD content correspond to the polish revision, but the displayed address is truncated and the recording includes no exported build identity. Build identity is inferred from the session context and UI, rather than independently verified.

## Reproduced code defects and fixes

### Continuous tracking could repeatedly pause the game

The old controller called a pose stale 200 ms after inference **submission**, then imposed another 300 ms resume wait. A continuously delivered 30 Hz stream with 180 ms processing delay can repeatedly cross that age boundary between results. The same timestamp also hid glove markers. This can interrupt the game despite new results continuing to arrive.

A controlled real-renderer comparison reproduces the failure: the prior candidate with normal timestamps produces a cue; with continuously delivered poses whose submission timestamps are synthetically 180 ms old, it produces no cue within the five-second test window. The corrected candidate produces the cue and accepts the fast punch exactly once. The recorded score occurs approximately 19.5 ms after delivery of the qualifying pose in the final run. This is **application arrival-to-score timing in a desktop simulation**, not measured physical phone latency. The fixture publishes immutable pose snapshots every 33 ms and backdates submission timestamps to exercise freshness behavior; it does not simulate camera exposure or run inference for 180 ms.

`packetFreshness` now separates result arrival from the submission timestamp. Delivery must remain under 200 ms old and the submitted image under 400 ms old; invalid clocks and truly old input remain rejected. A 1 ms clock-comparison tolerance avoids floating-point round-trip differences between seconds and milliseconds falsely resetting a punch. The unconditional 300 ms resume penalty is removed; actual missing/invalid input still pauses clocks and resets intent/defense state. Recovery still requires a prepared per-hand guard, and a long render interruption still skips that frame.

### A quick punch could peak before a second moving sample

The prior tracker required multiple moving intervals even after a settled guard. A short punch that reaches extension in one camera interval can therefore fail to mint intent before recovery. Four controlled left/right cases at 33 and 67 ms sample intervals fail against the earlier tracker.

The added fast path requires an established guard, substantial outward image motion, a driving elbow in the image and corroborated arm opening. It accepts the first sufficiently convincing interval. A wrist-only jump, inferred depth alone, whole-body translation and small guard jitter cannot qualify. Existing slower/shorter paths remain available. Side ownership, presentation fencing, single-use tokens, recovery and swept contact remain enforced.

### Added visual lag and excessive prediction

Idle smoothing remains. During strong hand movement the newest raw position is presented without an additional low-pass delay, with filter state synchronized so recovery does not spring backward. Prediction is bounded to 33 ms between **delivered** packets; inference time and a fixed extra lead are no longer stacked into the prediction horizon. Visual point contact continues to use the displayed glove, alongside raw swept contact.

### Critical HUD styles were a lazy dependency

The essential boxing HUD stylesheet is now part of the main entry CSS. The built app was tested in Chrome and WebKit at iPhone dimensions/DPR 3 while requests for lazy `DojoCanvas-*.css` were deliberately blocked. Both retain the proper card layout, readable background and in-container bounds. This removes the lazy stylesheet dependency; it does not claim to reconstruct the original phone's precise network/cache failure.

A DOM readiness message now covers ring preparation before the first scene frame. The extra two-second shadow startup gate is removed; the existing first-cue/guard sequencing remains. The camera image is unchanged; boxing WebGL rendering uses logical-pixel resolution, reducing its framebuffer pixel count by 75% relative to DPR 2. Projection and cover mapping remain unchanged.

### Defense must be verifiable in the available frame

Before a defense telegraph, a duck is replaced with a slip when the current detector has no reliable knee anchor. Reliably framed knees retain the duck drill. The chosen cue is frozen for the whole telegraph, so visibility flicker cannot change the requested move mid-action. Counters, actual defensive movement requirements and phase timing remain intact. This avoids demanding an unverifiable crouch; it does not claim to solve cropped-knee duck classification.

## Validation

- 145 application tests pass, including first-sample fast punches, wrist-jump/body-motion negatives, delayed delivery, seconds/milliseconds precision and frozen adaptive defense cues.
- Seven real-renderer suites exercise guard/depth-noise negatives, natural one-twos, fresh defenses, cue ownership/stale-token rejection, single-hand occlusion, reacquisition, projection, off-ring punches, expiry/retry, 28 consecutive hits and all three rounds/reset.
- 654 paired corpus/soak comparisons across 27 sessions: zero detected failures. The independent physical evidence gate remains **BLOCKED** by 28 missing requirements.
- Built-app Chrome and WebKit checks pass with iPhone dimensions, DPR 3, blocked lazy CSS, synthetic camera/pose startup and proper 1× boxing framebuffer dimensions. These UI tests deliberately stub the camera/model; the separate production smoke exercises the real model.
- A production static-build smoke test through the actual pose model and preserved camera proxy passes without page errors. It is a desktop screen-recording proxy, not original phone tracking or physical acceptance.
- The build passes. The project retains pre-existing TypeScript diagnostics; no additional diagnostic messages are introduced after normalizing line-number changes. It is not represented as a fully clean project type check.
- Previous failed exploratory runs are retained, including a floating-point freshness regression that was corrected and covered with 9,999 timestamp values before final validation.

The phone's physical motion-to-camera/inference/presentation delay, actual-device recall/false positives, audio latency and haptics remain unmeasured. A screen recording cannot supply physical hand-to-screen latency. The exact causes of the 64–66 second phone attempts remain unresolved without their original pose/token trace. The new controlled failure cases establish concrete improvements without relabeling synthetic input as phone evidence.

## Publication

The final source, tested static build and staged preview payload are recorded in `preview-source.json`. The staged tree is `phone-preview/.vercel/output/`; the reviewable archive is `boxing-response-preview.tar.gz`. It contains compiled site assets and the existing public model/WASM runtime, not the user's recording, pose exports, `.env` files or source checkout.

The user explicitly approved this corrected payload with “Approve corrected preview.” It is published in the existing Vercel `posture-app` project (`prj_m33sWN1BPmk465brRT7d8MVkbULd`) as a **preview**, deployment `dpl_B73EcQVneQkX1MMKYGV39JC44DXU`:

- Phone play: https://posture-y2w5wj9pw-nms-projects-e9ba3578.vercel.app/#dojo
- Optional diagnostics: https://posture-y2w5wj9pw-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo

All 29 anonymously served files were verified against the approved static build: 26 exact byte matches and three HTML files matching exactly after removing the single Vercel feedback script injection. Camera permissions policy is correct. Normal and diagnostic modes both start with the real pose model and local desktop camera proxy, render the styled HUD, produce live targets, and report zero page errors. Diagnostic mode identifies `boxing-response-2026-10-17-r1`; normal play does not enable diagnostics. Screenshots and checks are in `preview-browser-smoke.json`, `published-normal.png`, and `published-diagnostic.png`. These checks are not phone acceptance.

All 100 production files across five approved sports aliases still match the frozen October 15 builds. The initial pass verified 98 files; two model downloads timed out and then matched exactly on retry. Both reports are retained under `approved-live-after/`. No production alias was promoted or changed. Earlier changed-payload approval rejections remain historical; this publication used the later explicit approval for `aa706c2`.
