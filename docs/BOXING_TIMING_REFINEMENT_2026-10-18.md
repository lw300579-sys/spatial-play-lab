# Boxing camera timing and duck continuity — October 18, 2026

Corrective phone preview: **https://posture-87ykbbqpt-nms-projects-e9ba3578.vercel.app/#dojo**.

Diagnostic preview: **https://posture-87ykbbqpt-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo**. Diagnostics remain in memory until the player taps **Save diagnostics**; there is no automatic upload. Save the diagnostic file with a recording if another punch misses. It contains the actual pose packets, recognition decisions, cue ownership, contact distances and timing that a screen recording cannot recover.

Commit: `bac3002d0c3dab926efd9edb8d5f374ebc267868` on isolated branch `codex/boxing-timing`.

Build: `boxing-timing-2026-10-18-r1`.

Deployment: `dpl_5g7TgEy9ry1AJYUFBCvWDFJkTmoS`, existing Vercel `posture-app` project, preview only.

Parent: `8b875b449c8a8e1cb68b9c5f6f76e35bc27460b1`, the exact build tested in the latest recording. That recording is further refinement feedback, not physical acceptance. The frozen October 15 approval remains the minimum comparison baseline.

## Problems and changes

**Slow detection was followed by another avoidable camera-frame skip.** The old hot-device rule counted every other callback even when inference itself had already taken 55–120 ms. Its claimed 15 fps floor was therefore not a real floor. Boxing now uses an elapsed-time budget: on a hot device, fast inference is spaced by at least 50 ms between starts; when inference has already spent that interval, the next fresh frame is eligible immediately. Inference remains sequential. Cool boxing and other modes retain their existing behavior. This removes an avoidable scheduling delay; it does not promise a hardware-independent frame rate. It can perform more inference work than the old slow schedule; sustained phone temperature and cadence still need real-device observation.

**A strong punch could peak inside a sparse camera interval.** The first-peak paths previously stopped accepting image punches after 80 ms and axial punches after 100 ms between samples. Repeated identical poses at the peak cannot supply the second moving interval required by the ordinary path, so a real extension could remain unrecognized. Both paths now accept bounded intervals up to 160 ms, retaining the settled guard, hand ownership, independent wrist/elbow image motion, arm opening, motion direction, jump bounds and minimum speed. The axial path retains its corroborating depth requirements; inferred depth alone never qualifies. Older gaps retain the previous conservative behavior. This changes temporal eligibility, not target size or cue pacing.

**Knee visibility could erase the neutral reference during a duck.** The general tracker recalibrates when changing between knees, hips and shoulders. Doing that in the middle of a rigid knee bend can learn the crouch as neutral. A cued duck now keeps its measured pre-cue reference through brief knee loss, suspends credit while knees are missing, and confirms against measured samples when they return. It also requires independently descending head and shoulders, so knee-estimate drift cannot move the ruler around an otherwise still upper body and earn a duck. Two corroborating samples are required; a small rebound on the second is allowed. A held pre-cue crouch cannot earn the new cue. The reference resets with the next cue or actual tracking loss.

**Duck availability and feedback were too optimistic.** Duck cues now require at least 200 ms of confidently framed knees with a margin from the lower image edge. Otherwise the existing supported slip substitute is selected before the telegraph; the cue stays frozen afterward. The duck progress bar stays below full until confirmation. The next defense uses the current measured pose as neutral. Additional duck witnesses are included in opt-in diagnostics.

## Preserved behavior

No change to combination sequences or pacing, mitt presentation, cue ownership, required hand, token consumption, contact radius, swept collision, glove filtering, impact effects, score layout or trainer voice. Exact hashes confirm preservation of contact/coordinate/director/voice/HUD modules, the dependency lockfile, and all 23 approved MP3 files. The five approved production aliases still match all 100 frozen public files; no baseball or tennis source or deployment was modified.

## Evidence

Artifacts: `.artifacts/sports-lab/boxing-timing-2026-10-18/`.

- **286 application tests pass.** New tests cover sparse 83–160 ms peaks for both hands, no double credit, wrist-only/depth noise, camera translation, stale intervals, and 40 seeded noisy guard sequences with 83–160 ms delivery gaps. Duck tests cover 7.5/10/15/30/60 fps, knee visibility changes, knee-only drift, head-only movement, camera translation, short rebounds, spikes, pre-cue crouches and subsequent-cue neutrality.
- **25 targeted checks fail on the predecessor before correction.** The stride predicate reconstructed directly from predecessor `App.tsx` separately fails 20 of the 22 new scheduler checks. These are synthetic regression controls, not physical accuracy measurements.
- **All 10 rendered gameplay suites pass**, with stable source/harness fingerprints. Coverage includes idle/depth-noise negatives in both play styles, forward punches, immediate visual impact, guard recovery, the new duck continuity case, combinations, opposite-hand token ownership, tracking loss/reacquisition, projection, off-ring whiffs, a 28-hit/7-defense exchange loop, rests, all three rounds, game over and reset.
- **The new rendered duck case fails on the exact predecessor**, timing out after a genuine duck crosses a knee-visibility change; it passes on the corrected build and opens one counter. Its game progression is driven through nine real hits and two earlier defenses, without editing targets or director state.
- **At 133 ms synthetic packet intervals**, both rendered hands score on their first delivered axial peak; the visible glove and mitt reaction use that same packet. The measured desktop callback delay is not camera-to-photon phone latency.
- **Instrumented compiled-app scheduling check uses the actual MediaPipe model**, with a controlled 65 ms minimum inference duration. Previous exact build: 75 hot fresh callbacks, 37 unnecessary skips. Corrected exact build: 44 hot fresh callbacks, zero unnecessary skips. Runs have different startup/durations; these counts prove the skip decision, not a phone throughput ratio. The initial prototype-hook attempt did not observe the live detector; an instance-hook attempt then timed out before its cold GPU reached the thermal evaluation boundary. Those attempts are retained. The final check waits for the hot tier and validates actual instance calls.
- **Compiled static camera/model/audio smoke passes**, with no page errors, distinct scored tokens and stable source/build identity. This uses a desktop screen-recording camera proxy; its hit totals are not a physical accuracy comparison.
- **654 baseline/candidate pairs across 27 sessions: zero comparative failures.** The full independent physical-evidence gate remains **BLOCKED with 28 missing requirements**. No gate is bypassed and no production promotion is performed.
- Vite build passes. Standalone TypeScript still reports the same **177 inherited diagnostics**, with no added or removed diagnostics; this is not a clean TypeScript pass.
- **Published preview verified anonymously:** all 55 files match the tested build (52 exact bytes; three HTML files match after removal of the single known Vercel feedback injection). Camera permissions are correct. Both normal and diagnostic modes load the actual model and play decoded trainer MP3 audio with native speech disabled, with no page or network errors. Layout was checked at 390 × 844; screenshots contain the prerecorded camera proxy's own overlays and are not a physical phone capture of this release.

## Recording review and uncertainty

Latest source: `/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 12-55-51_1.MP4`, SHA-256 `00ee9bb3bfabf49d7ef0b1fb7a5afd64b34bc2a7bbd3f9bea7e83444e7692f1d`.

Reviewed all 89 overview images and all 168 focused native-indexed samples across six windows in the 44.586667-second recording. Visible repeated jab/cross attempts and an uncredited full duck support this investigation. See `review/coverage.json` and `review/observations.md` for exact coverage.

A separate 963-sample desktop re-inference is diagnostic only. It cannot reconstruct the phone's exact original pose packets, dropped frames or timing. In that proxy, the old tracker emits a spurious early duck while the head is still because the knee estimate shifts, then detects the visible crouch. The corrected cued-duck logic suppresses the early event and detects the actual descent. This is not evidence that the phone made those same decisions. No video-derived session was relabeled as accepted physical evidence or added to the comparison corpus.

The remaining decisive test is play on the user's iPhone, especially fast one-twos, first punches after slips, short camera-facing punches, repeated same-hand punches, resting hands over a mitt, and ducks near the lower framing edge. A real phone diagnostic export would distinguish inference cadence, guard recovery, pose confidence, cue ownership and contact failures. A future worker architecture should be considered only with measured Safari compatibility and evidence that main-thread inference is the dominant remaining delay; this patch does not claim to solve every possible tracking error or match Wii Sports on the strength of desktop tests.

## Recovery identity

- Source SHA-256: `bfc81232e269d01a20746643f7df622dac7ab78c7dc3141de43569ec8e2ba00c`.
- Dist SHA-256: `60ba34d693d55a7f619e347dcbae535d5b1daced930877f57557db4cf9ceb107`.
- 55 static files, 33,003,959 bytes. Only compiled site/model/audio assets are published; recordings and diagnostic traces remain local.
- Exact source/build archive, Git bundle, parent-to-candidate patch and artifact hashes are recorded in `completion.json`.
