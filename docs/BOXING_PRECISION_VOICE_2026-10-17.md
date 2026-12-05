# Boxing: steadier guard and free trainer audio — October 17, 2026

The latest phone feedback calls the game “almost perfect” and says actual punches register better. Preserve that feel and the compact upper cue/bottom score panel. The remaining concerns are occasional automatic hits, possible glove jitter, and native trainer speech that works on Mac but is silent on iPhone. This is qualified positive feedback about preview `5a355f8`, recorded separately in `sports-lab/phone-checkpoints/boxing-clear-ring-2026-10-17.json`. It does not replace the frozen October 15 baseline.

## What the recording establishes

Recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-17-2026 15-46-06_1.MP4`, SHA-256 `62761764a2214d9e27817b197a59f22e77f259a6c20aa78b9e492c08508dbe47`. Duration 131.178333 seconds, 1320×2868. Container metadata reports 7,869 frames; timestamp extraction returns 7,868 records. Reviewed all 131 overview samples and 111 focused native-indexed samples from the 218 extracted focused frames. Exact coverage and notes are under `.artifacts/sports-lab/boxing-precision-voice-2026-10-17/review/`. The incomplete timestamp-extraction attempt is retained separately and excluded from this coverage.

At approximately 9.60 seconds, a left mitt resolves while the physical fist remains near guard; the visible extension follows around 9.90 seconds. This supports the reported automatic scoring. Many subsequent punches and defenses work, including a first-round recap with 30 hits and six defenses. Preserve that overall quality. Original landmarks and decision traces were not supplied: neither the cause of this particular score nor a physical false-positive rate can be reconstructed from the recording. No re-inference over the recording is treated as the original phone tracking.

## Recognition and glove presentation

An independent controlled reproduction found a specific weakness: a shifting shoulder estimate moves the body-relative ruler around an almost stationary fist and elbow. The old detector can treat that apparent departure as punch drive. New tests first failed against the old detector, then passed after adding camera-image motion corroboration. The wrist or elbow must actually move far enough, in a compatible direction, to support the apparent relative extension. Depth alone still cannot score.

This preserves the existing amplitude/speed thresholds, short forward-punch path, quick full-return recovery, per-hand restriction, cue ownership, single-use tokens, swept collision, target placement and combination/defense pacing. It does not introduce an extra post-cue delay or global sensitivity reduction. The new negative matrix covers 27 shoulder-drift scenarios per hand; real arm-driven punches with a changing shoulder estimate still pass.

The glove display now distinguishes small alternating tracking noise from sustained arm motion. Clear fast motion bypasses idle filtering on its first delivered sample; smaller motion needs two aligned samples. Prediction stops on reversal and cannot lead more than 45% of the last measured displacement. These changes apply to boxing presentation; raw punch sweeps remain independent. A controlled rendered guard-drift case changes from one unintended score to zero. Synthetic alternating-noise display RMS falls substantially; this is not a measured percentage improvement on the user's phone.

## Trainer voice

Boxing now uses 23 short, locally generated Kokoro clips through the same WebAudio context and output limiter as its sound effects. Start and Hear trainer explicitly activate audio synchronously inside the tap before any asynchronous work. This avoids dependence on iPhone native speech voice availability and its separate activation behavior. The previous delayed native-speech path is a plausible failure path, not a proven diagnosis of every silent iPhone session.

The stock voice is `af_heart`, generated with Kokoro-82M v1.0 and `kokoro-onnx`. The [official model card](https://huggingface.co/hexgrad/Kokoro-82M) publishes Apache-2.0 licensing. The license, notice and exact phrase/file manifest ship with the clips. This is a finite coaching pack with no subscription, API key or per-play synthesis charge. No user's voice or camera recording was used in generation. The model and generation environment stay on the development machine; phones download 342,603 bytes of MP3 audio, approximately 3.9 MB decoded as float PCM.

Mitt cues name the hand and punch. Shadow defense says “either side”; target trainer names its required slip direction. Tracking pause, round break, finish and occasional encouragement have dedicated clips. The current objective replaces older speech; delayed loads expire instead of announcing past targets. Ambient encouragement cannot interrupt an instruction. Muting, leaving the game or hiding the page cancels pending speech without suspending the sound-effects context. Trainer voice preference persists. Hear trainer provides an explicit pre-round playback check.

Generator, model/voice hashes, phrases and asset validation are preserved under `voice-generation/`. The model is not included in the published payload. This voice choice is available for audition; perceived voice quality remains subjective.

## Exact candidate and checks

Candidate: `.artifacts/sports-lab/boxing-precision-voice-2026-10-17/candidate`, branch `codex/boxing-precision-voice`, commit `317da7c8345d4e15d14f64d4c6f34844b1aca13e`, descended directly from the user's tested `5a355f8` build. Build ID: `boxing-precision-voice-2026-10-17-r1`.

Source SHA-256: `15cd86e423fb739a0a1ac2e2128624f6e4a61d1ab0900036c3fd647293ef4572`. Static tree SHA-256: `0d525141ebf7019c57aa1f507bd8a0b788e10fa2c70b743a3a92ec69f3c53fe9`. The local preview staging exactly matches the tested build: 55 files, 32,998,002 bytes. Archive `boxing-precision-voice-preview.tar.gz` SHA-256: `b4c552da8e2be10c4198b4abafaa656928cf9738e26b2a84374aba8857a01c63`. Git bundle and binary patch preserve the source changes separately.

- 167 application tests pass, covering the precision matrix, existing fast/forward punches, recovery, presentation and voice lifecycle/cue ownership.
- All seven rendered suites pass on the final stable source, including short forward punches in both modes, natural one-twos, guard/depth negatives, cue ownership, once-only tokens, occlusion, projection, off-ring whiff/retry, 28 consecutive hits, seven defenses, breaks and all rounds/reset.
- Production build passes. Type checking retains the same 177 diagnostics as the previous candidate after line-number normalization, with no additions or removals. The app is not type-clean.
- Final paired corpus/soak run: 654 baseline/candidate comparisons across 27 sessions, zero detected failures. The independent physical evidence gate remains BLOCKED by 28 missing requirements.
- Actual MP3 decoding and WebAudio playback pass in Chromium and WebKit with a synthetic camera at phone dimensions. Native speech is deliberately unavailable. Trusted sample playback, game cues, tracking pause and voice-only mute pass without page errors. This is desktop engine verification, not physical iPhone audibility.
- Six built-app layout cases pass in Chromium/WebKit at widths 320, 390 and 430, covering active play, large totals and break recap. Optional diagnostic controls remain clear of the footer.
- Every MP3 matches its manifest hash/size and is valid 24 kHz mono MP3. Audio generation tools do not modify game dependencies.

Final rendered-suite and actual-model smoke results are indexed in `completion.json`. Verification continued on October 18. An installed-Chrome rerun completed gameplay assertions but stalled during teardown. Its partial evidence is preserved; a matching isolated headless test browser is used for the final rerun. An initial default-browser attempt could not find the expected local executable; that infrastructure failure is also retained. Neither attempt is silently relabeled as a completed pass.

The first complete headless run passed five suites but failed short-forward and combination startup. The isolated forward trace establishes the same failure in the previous phone-tested source: a roughly 600 ms first-mitt render gap resets prepared guard before the synthetic punch. Test drivers previously waited for target allocation, which precedes actual first-frame presentation. Both drivers now wait for presentation plus a fresh, armed intent sample before their first punch. All motion amplitudes, scoring assertions, the strict second-punch timing and the game's sample-gap reset stay unchanged. The repaired forward and combination cases pass against both the previous phone-tested source and the new candidate, and the full seven-suite run passes. Original failures, before/after traces and the investigation summary are retained under `forward-debug/` and `readiness-investigation.json`. This test setup correction is not represented as a phone-recognition improvement.

The actual-model static-camera smoke passes with trainer clips playing, zero page errors, stable source/build hashes and unique scored tokens/targets. It uses a preserved recording proxy through the real model, not the original phone's pose decisions. Headless runtime frame gaps are retained in its report; this is a startup/integration check, not a performance or physical-latency certification.

## Publication

The user approved this exact build on October 18: “that audio sounds way better. i approve”. The voice audition is approved; this does not establish physical phone acceptance of the new recognition behavior.

Published commit `317da7c` in the existing Vercel project `posture-app` as preview deployment `dpl_2JiLbk3ayqL8Lz8BHgfS1ULvdwGW`:

- Phone play: https://posture-pd8r6wy8e-nms-projects-e9ba3578.vercel.app/#dojo
- Optional local diagnostics: https://posture-pd8r6wy8e-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo

All 55 anonymous public files match the approved build: 52 exact byte matches and three HTML files match after removing Vercel's single feedback-script injection. Camera permissions policy is correct. Both normal and diagnostic startup pass through the deployed real pose model, with active targets, the bottom HUD, zero page errors and zero recorded network failures. Actual decoded trainer sample and jab clips play through a running WebAudio context in both modes while native speech is deliberately unavailable; native speech calls remain zero. Diagnostic mode identifies `boxing-precision-voice-2026-10-17-r1`. Desktop camera-proxy checks do not establish physical iPhone audibility, latency or recognition acceptance.

All 100 production files across the five approved sports aliases match the frozen October 15 builds. No production promotion occurred. The previous tested preview is preserved. The new link is a separate preview; refreshing the previous preview does not install this build.

The first upload returned “Not authorized.” Read-only account/project inspection confirmed access to the same project, and an unchanged-payload retry succeeded. The failed response is preserved in `deployment-attempt-1.json`; the underlying cause is not established. A production-check attempt initially used the candidate configuration without an adjacent approval manifest; its local configuration error is preserved separately, and the successful check uses the main frozen-baseline configuration.

Approval, exact payload identity and final verification reports are recorded in `publication-approval.json`, `preview-source.json`, `preview-verification.json`, `preview-browser-smoke.json`, `approved-live-after/live-approved.json` and `completion.json`. No user recording, diagnostic export, source checkout, generation model or environment file was uploaded. The separate physical evidence gate remains BLOCKED by its 28 missing requirements.
