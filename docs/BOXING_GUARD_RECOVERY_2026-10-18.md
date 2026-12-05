# Boxing guard recovery correction — October 18, 2026

The user rejected gameplay in preview `9732c1d` after trying it on iPhone. Preserve the approved trainer voice and correct the failed punch registration. The new candidate changes guard calibration/recovery, its tests and build identity. It does not change the hit radius, target geometry, combination pacing, required hand, cue ownership, single-use tokens, raw swept contact, voice assets or application dependencies. No other game or production alias is part of the change.

## What failed

Recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 12-20-42_1.MP4`, SHA-256 `13906847fbb3ea7891040698615ae5daef0bb038b87396a510c3153cc8f0f5be`. Duration 45.111667 seconds, 1320×2868. Metadata reports 2,706 frames; decoded timestamps contain 2,705. Reviewed all 90 overview images and all 129 focused native-indexed images across four windows. Coverage and contact sheets are preserved under `.artifacts/sports-lab/boxing-recovery-2026-10-18/review/`.

The opening left mitt remains active through multiple visible punches from approximately 20.6 seconds, then times out around 24.7. Its retry also takes repeated attempts before scoring around 27.1. Later exchanges work, but another jab around 40.8 needs repeated attempts before scoring around 41.8. The complaint is recorded as a rejected phone checkpoint in `sports-lab/phone-checkpoints/boxing-regression-2026-10-18.json`; automated passes do not override that rejection.

Two independent reproductions establish the defects being corrected:

1. The last candidate made idle calibration require very small inferred-depth and 3D-angle changes. Even a small alternating estimated-depth change can keep an image-still guard's origin frozen. `calibration-control.mjs` isolates this: the previous voice build advances its prepared guard by 990 ms, the rejected build advances by zero, and the correction advances by 990 ms. All three produce zero punch tokens. This demonstrates an introduced calibration regression without increasing sensitivity.
2. After a recognized motion, recovery can demand a return to an obsolete high guard. Lowering both fist and elbow into a new relaxed guard changes the fist-to-face and forearm offsets, so the previous matching-offset recovery does not help. New controlled tests fail before the correction and pass afterward. A warmed real-renderer comparison also fails to rearm in the rejected build, then passes the same first jab–cross with the correction. Settling into the lower guard earns zero hits.

The original phone pose/decision trace was not supplied, so these reproductions do not prove every individual miss in the recording had the same cause.

## Correction

Idle calibration now uses measured wrist and elbow image motion. A moving elbow still prevents the prepared origin from chasing a gradual punch. Jitter in inferred depth or a derived 3D angle cannot freeze an otherwise settled guard.

Recovery retains the existing quick return to the same guard and adds an independent visibly folded guard witness. The elbow is below its shoulder, the fist is above the elbow, the forearm folds back along the upper arm, and the elbow has returned to its prepared height or lower within tolerance. This witness uses the normal cooldown and settling; it does not unlock an early partial recoil or a forward arm held extended. It can replace the obsolete wrist calibration when a real guard has changed height or width. A whiff retains the existing live-token semantics and cannot mint an extra token during recovery.

The remaining improvements from the preceding build are retained, including first-sample corroborated axial punches, immediate live mitt reaction, presentation-aligned instructions and earned-defense buffering. No new visual effects, combination variety or global sensitivity changes are added.

## Verification

- 216 application tests pass, including scored and whiffed recovery for each hand at 10, 15, 30 and 60 fps, image-still depth jitter, gradual forward drives, held extension, partial recoil, camera/shoulder drift, wrong-hand/cue ownership, and seeded guard-noise negatives.
- The new warmed rendered guard scenario fails against the rejected build and passes against the correction. The same test starts with a high guard, lowers it during the opening cue and throws a first jab–cross from the new guard. Early cold attempts accidentally cleared tracking during first-use rendering; those are retained and excluded as proof of the correction. The warmup now also waits for a fresh post-presentation sample, avoiding an old startup race.
- The shared browser fixture now publishes immutable camera snapshots. Previously, editing a future fixture pose could mutate the already delivered packet between camera ticks. This was a test-harness weakness; it is not described as an application pipeline fix. Final rendered validation uses the corrected fixture.
- The production build passes. Application type checking retains the same 177 diagnostics after line-number normalization, with no additions or removals. Dependencies and all 23 trainer MP3s are byte-identical to the rejected build, preserving the approved voice.
- The final paired run completes 654 comparisons across 27 sessions with zero detected failures. The complete laboratory acceptance/publication gate remains BLOCKED by 28 missing requirements, including independent physical holdouts/device acceptance. This is not a passed production release gate.

A local model re-inference of the new recording produces 825 resampled poses and stays in an isolated diagnostic corpus. The model, crop, overlays, resampling and desktop delegate differ from the original phone inputs. A diagnostic replay aligned to startup at 19.4 seconds and a 20.11-second cue fence earns its first eligible intent around 23.87 in the rejected module and 20.60 in the correction. Earlier pre-cue motion remains ineligible in both. These are diagnostic video positions, not measured physical latency, original phone decisions or an accuracy rate. A wider sample-rate/start-phase probe is retained, including missed gestures; it is not relabeled as perfect recall.

Final renderer, actual-model startup, source/build fingerprints and publication verification are indexed in `.artifacts/sports-lab/boxing-recovery-2026-10-18/completion.json`. The candidate remains unaccepted on a physical phone until the user tests it. The October 15 approved sports baseline remains unchanged.

## Exact candidate

Commit `8b875b449c8a8e1cb68b9c5f6f76e35bc27460b1`, branch `codex/boxing-recovery`, build ID `boxing-recovery-2026-10-18-r1`. Source SHA-256: `3166bcb0d36184efac04f0381ad17feece6b0ccc9a091d0281e719b08e142336`. Static/staged tree SHA-256: `ab0ec7ebe7b68f668bec986e69a2b792521ebdadfb447b788ff9a0949a227e04`. The exact staged preview contains 55 files totaling 33,001,686 bytes. Archive SHA-256: `ed629936c1d4bc9b6d6a070c486b718bb38227889756ca11252e133d716f69a0`. Source patch and Git bundle are retained separately. The preview payload contains no user recordings, diagnostic poses or source checkout.

Published corrective preview: [https://posture-cjeuah126-nms-projects-e9ba3578.vercel.app/#dojo](https://posture-cjeuah126-nms-projects-e9ba3578.vercel.app/#dojo), deployment `dpl_ye4iz3WVQw8ZZw4WjKqMNyLt6BRf`. Production promotion is false. Final verification is recorded in `completion.json`.

All 55 anonymous preview files are verified against the frozen static build: 52 exact files and three HTML files exact after removing the single Vercel feedback-script injection. Camera permissions policy is correct. Both normal and diagnostic entry flows start the deployed real pose model, show active mitts and play decoded trainer clips through running WebAudio with native speech unavailable. Both record zero page errors, zero network failures and zero native-speech calls. Diagnostic mode identifies `boxing-recovery-2026-10-18-r1`. All 100 production files across five sports aliases still match the October 15 approval. These deployed desktop camera-proxy checks verify integration rather than physical iPhone latency or gameplay acceptance.
