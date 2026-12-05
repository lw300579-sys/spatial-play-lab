# Boxing optical extension and contact refinement — October 18, 2026

New phone preview: **https://posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app/#dojo**.

Optional diagnostic version: **https://posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo**. If another punch misses, tap **Save diagnostics** and send the saved file with the recording. It captures the actual phone pose packets, guard recovery, cue ownership, contact and recognition decisions. Recording remains local in memory until player-initiated export; nothing is uploaded automatically.

This is a new preview address. Full **LEFT / RIGHT** labels above mitts distinguish this build from the earlier small L/R labels.

- Build: `boxing-continuity-2026-10-18-r1`.
- Commit: `597c0904db17d718114c6e61c60824523d6c0db9`, isolated branch `codex/boxing-continuity`.
- Parent: `bac3002d0c3dab926efd9edb8d5f374ebc267868`, the exact latest phone-tested preview.
- Deployment: `dpl_8uQghd7ngy3aTQYWg4M9xxbv1ZR9`, existing Vercel `posture-app` project, preview only.
- Evidence directory: `.artifacts/sports-lab/boxing-continuity-2026-10-18/`.
- Phone acceptance: **pending**. The user's latest report is continued inconsistency, not approval or measured accuracy.

## What changed and why

### A short punch can qualify without trustworthy estimated depth

The previous short-forward-punch path required inferred elbow opening and depth changes. A foreshortened punch could show real movement in the image while those depth values stayed flat, saturated or contradictory. The ordinary lateral path cannot cover every such case because the fist travels very little across the image.

An additional optical path now recognizes independently visible arm drive: a prepared guard, fist movement, an elbow rising toward the fist, shoulder-relative elbow movement and substantial shortening of the visible forearm. These witnesses must agree in direction and scale. A stronger first-interval case can qualify immediately; a slower extension needs multiple moving samples. The path does not require the model's depth estimate to change.

This is deliberately additive. When an existing path qualifies, its prior onset and recovery behavior remain authoritative. Only an extension earned through the new image path receives its corresponding image-based recovery check. A held short extension cannot repeatedly rearm; a complete return or an independently folded recovered guard can. Raising a guard, wrist-only/depth noise and whole-body translation are negative cases. Confidence thresholds and tracking/jump limits remain intact.

This does not claim that a camera can verify full punch technique. The game still recognizes a deliberate gesture with the required hand, as the existing setup guide explains.

### Curved-punch contact follows the measured path

At the instant of recognition, the old sweep connected its first and last samples with a single straight chord. That can discard a point actually crossed during a curved movement or credit a shortcut through an unvisited point.

The recognition packet now retains each measured segment of its outward run. Collision takes the minimum distance along those segments. This is a correction to swept collision, with the same collision radius and hand/ownership rules. The measured history exists only for the recognition packet and its repeated render reads; the next camera packet returns to its new sample segment. Old contacts cannot linger through the live token window or cross into a new cue. Two-point straight sweeps retain their previous distances.

### Hook placement matches the inward motion instruction

The hook instruction asked for an inward sweep while its target offset placed the mitt farther outside the shoulder. In shadow mode, hook mitts now sit 35% of the way across the measured shoulder span toward the opposite shoulder. The location scales with stance size and follows either mirrored shoulder ordering. The existing portrait clamp keeps it visible. Target trainer retains its previous placement; jab, cross and body positions are unchanged.

Hook arcs and directional hints remain. The game does not require a biomechanically verified hook before awarding a hit.

### Hand identity stays readable, and valid rejections are explained

Coached mitts now spell out **LEFT** or **RIGHT** using the same stable cyan/lilac hand accents. The family shapes and colors still distinguish straight, hook and body mitts.

A recognized, fresh opposite-hand extension that overlaps a live punch mitt produces a brief matching-color instruction in the existing cue detail. For example: “Use your LEFT hand · match the cyan glove.” It is emitted once for that token. It does not award points, consume the token, resolve the target, alter the sequence or block a subsequent correct-hand punch. Idle hands, stale tokens, low confidence, unpresented targets, off-ring punches and defense targets cannot trigger this prompt.

This separates a deliberate rule from silent tracking failure without adding another persistent HUD panel.

### Defense instructions match the current phase immediately

A transition into READ could briefly retain the prior punch label until the next director tick. The visible defense label now derives from the already-frozen active defense immediately. Once the coach has populated the matching defense instruction, its detailed text—including knee-visibility guidance—is preserved. Defense timing, ownership fences and scoring are unchanged.

## Preserved behavior

Exact hashes confirm preservation of `App.tsx`, the inference cadence scheduler, the defense tracker, contact eligibility, the combination director, trainer voice logic, HUD layout/styles, the dependency lockfile and all 23 approved trainer MP3 files (342,603 bytes).

Combination sequences/pacing, required hand, cue fences, token consumption, live-token duration, collision radius, glove filtering, effects and round progression remain intact. The October 15 approved baseline is not overwritten. No baseball or tennis source is changed, and no production promotion is performed.

## Validation

- **323 application tests pass.** New cases cover short optical extensions for both hands with flat/missing/saturated depth at 33/67/133 ms, complete guard return, partial recoil, a changed folded guard, contradictory depth, raised guards, wrist-only noise, camera translation, measured curved paths, one-packet path lifetime, guidance eligibility and phase-correct defense instructions. Existing seeded guard-noise, stale-input, ownership, cadence and defense regressions also pass.
- **The exact predecessor fails 25 of 32 targeted optical/path checks** that the new build passes. The copied predecessor module and byte-identical test files are hashed in `predecessor-controls.json`. The remaining seven negative/equivalence checks pass on the predecessor as expected. A separate new defense-presentation assertion failed before its correction.
- **All 11 rendered suites pass against the frozen final source and harness** in `rendered-final-4/boxing-browser.json`. Coverage includes both play styles, no idle/duplicate hits, forward punches, first-peak response, changed-guard recovery, duck continuity, contextual hand guidance, one-two combinations, token ownership, occlusion/reacquisition, projection, off-ring whiffs, a 28-hit/7-defense loop, hook placement, rests, all rounds, game over and reset.
- **Both hands score on their first delivered flat-depth peak at 133 ms packet spacing** in `rendered-image-final/`. Mitt reaction and committed glove position use the same delivered packet. The exact predecessor times out in that scenario. These are controlled browser packets; desktop callback delays are not physical camera-to-photon iPhone latency.
- **The final compiled camera/model/audio smoke passes**, with stable source/build identity, no page errors, unique scored tokens and actual approved trainer playback. It uses a desktop screen-recording camera proxy; its score totals cannot establish physical recall.
- **Public preview verification passes for all 55 files**, including 52 exact hashes and three HTML files with only the verified Vercel feedback injection. Anonymous normal and diagnostic browser sessions load the actual model and play decoded trainer audio with zero native speech calls, page errors or network failures. Both published screenshots were reviewed. All **100 files across five approved production aliases** still match the frozen baseline.
- **654 baseline/candidate pairs across 27 sessions show zero comparative failures.** The full independent physical-evidence gate remains **BLOCKED by 28 missing requirements**. It is not bypassed, and this is a preview rather than production promotion.
- Vite build passes. TypeScript retains exactly **177 inherited diagnostics**, with no added/removed diagnostics. This is not a clean standalone TypeScript pass.

Earlier attempts remain available. A cold-render guidance test lost its prepared guard during a long desktop rendering stall; it now waits for a fresh prepared packet after initialization. One defense driver acted on the private phase before the visible cue identified duck versus slip; it now follows the actual visible instruction. An intermittent original one-two timeout was retained; the driver now waits for the cross mitt's presentation while retaining its 750 ms arrival and 1,000 ms hit limits, and failures always retain decision traces. A run changed by the last presentation-detail edit was explicitly unstable and discarded. No failed or unstable attempt is presented as final passing evidence.

## Recording review and limits

Latest recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 16-06-30_1.MP4`.

SHA-256: `337abf473414ae11014e73179dc1de948bf659e9f14b1b45aae04ca2f6346e5c`.

Reviewed all 129 overview samples and all 123 focused native-indexed samples across five windows of the 64.723333-second recording. Metadata reports 3,884 frames; 3,883 native presentation timestamps were available for sampling. An initial partial timestamp extraction was caught and rerun; `review/coverage.json` records the complete review set.

Both ducks are visibly credited. Repeated correct-hand attempts remain visible around 36–39 seconds, 54–56 seconds and 60–63 seconds. Some hook attempts use the opposite colored hand; that motivates clear guidance, not weakening the hand restriction. See `review/observations.md` for detail. The displayed 29-hit/7-defense totals are not a physical error-rate estimate.

No original phone diagnostic file was supplied or found among matching Downloads files. A separate 1,569-sample, 30 fps desktop re-inference with the screen's mirroring reversed is unlabelled diagnostic data. It can reveal a plausible failure mode such as saturated depth, but it cannot recover the phone's actual model packets or prove the branch responsible for an original miss. Overlay occlusion, cropping, model smoothing and desktop sampling alter the result. Its mixed event counts across cadence/phase probes are explicitly not used as an accuracy score, accepted labels or training/comparison corpus additions.

The decisive next check is an iPhone round with short camera-facing punches, natural one-twos, repeated same-hand punches, inward hooks, idle hands over mitts and guard recovery after defenses. An actual diagnostic export would distinguish remaining pose-confidence, recovery, ownership, cadence and contact failures. No claim of perfect tracking, verified boxing technique, or superiority to Wii Sports follows from these desktop tests.

## Exact recovery identity

- Source SHA-256: `fc123bb14d956655c61749849652d2684aa9f6cba08e59863cb60cf44be60ef8`.
- Dist SHA-256: `6767b423fa6817286a6d4d6ba8015eb6d9ce8881998f13fd9963b73c4493fd1a`.
- 55 static files, 33,007,354 bytes. Only compiled site/model/audio files are published. Recordings, diagnostic traces and source history stay local.
- `completion.json` records final evidence, deployment verification and artifact hashes. Exact source/build archive, complete Git bundle, parent-to-candidate patch and review harness archive are retained beside it.
