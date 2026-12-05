# Boxing: retain the accepted gloves and repair captured-input loss

The user rejected the October 18 mitt-room preview as worse. Their explicit accepted subset is the glove presentation: “theyre less jittery and a bit bigger / better sized.” This successor restores the original round interaction and preserves that exact measured glove path and geometry. It does not promote the rejected drill or its natural-return detector into the scored game.

## New recording reviewed first

`/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 17-31-40_1.MP4`, 43.878333 seconds, 1320×2868. Original SHA-256 and review coverage are in `.artifacts/sports-lab/boxing-glove-response-2026-10-18/review/coverage.json`.

Reviewed all 88 overview samples at 2/second, plus 35 focused samples at 10/second over 26–29.5 seconds. The recording tests `boxing-feel-2026-10-18-r1`, commit `d6733043ae6d54d6b730b8699ef42c28b68d979b`. No original phone diagnostic export accompanied it or was found among matching Downloads filenames.

| Visible interval | Observation | What can be concluded | Change in this successor |
| --- | --- | --- | --- |
| Opening through about 24 seconds | Long initial period without playable targets; “Find your frame” appears even before gloves become visible | The startup experience is unclear and slow. The recording cannot separate model initialization, framing and delivered-pose confidence | Restore the original round readiness messages, including loading-body-tracking versus framing. Do not claim the cold-start duration is fixed |
| 24–26 seconds | Guard acquisition followed by the first opaque pad | Readiness creates an additional wait before each invitation | Remove the mitt room and retain the original round/director pacing |
| 26–29.5 seconds | Some left attempts receive credit; repeated attempts occur between them. The solid pad hides much of the fist and glove | The experiment obstructs the very contact the player needs to judge. Video cannot independently label each hidden overlap as a valid detector/collision event | Restore the clear rings and previous collision radius; keep the accepted measured glove and 0.14-radius geometry |
| About 30 seconds | Requested hand changes while an earlier hand can still be extended | Required-hand restrictions remain necessary; these are not all unexplained misses | Keep the original combination cues, hand labels and ownership fence |
| About 33–39 seconds | Several contacts occur, but pauses and Bring it back messages interrupt the exchange | A contact count does not establish a satisfying or accurate interaction | Restore full rounds, score/streak HUD, combinations, defenses, rest recaps and progression |
| About 40–43.8 seconds | Player lowers hands, approaches/repositions the phone; framing becomes incomplete | No score should be fabricated during interruption or reacquisition | Preserve stale-input pause, jump rejection and required fresh preparation |

The published mitt-room candidate stays recoverable for evidence, but is explicitly rejected overall. `sports-lab/phone-checkpoints/boxing-gloves-2026-10-18.json` records the glove-only acceptance separately from gameplay acceptance.

## A verified input-delivery defect

The previous scored round calls `PunchIntent.update` from its render callback using only `window.latestLandmarksData`. A newer delivered camera pose overwrites the previous one. Consequently, a captured extension followed by captured recoil can disappear before the next render ever evaluates it.

A deterministic packet-level control uses a prepared guard, a corroborated peak at 429ms and a return at 462ms. With the unchanged recognizer, processing all captured poses recognizes one punch; reading only the latest pose at 10Hz misses it. `packet-loss-repro.json` records that result. This proves a code weakness, **not** that every missed punch in the phone recording followed that path.

The rendered control supplies actual immutable synthetic camera packets while briefly suspending the real R3F renderer. The previous build loses the complete peak/return between displays. The successor credits the captured peak once, with the score bound to that peak's sequence rather than the later guard. Wrong-hand, old-cue, expired and idle cases remain negative. Timing and traces are retained, including cold shader stalls in negative controls; the packet-level deadline and cue tests independently isolate those rules. This is controlled integration evidence, not physical punch accuracy.

## Implementation

`src/boxing/posePackets.mjs` copies and bounds delivered pose packets: no more than 32, and only within the existing 400ms tracking horizon. The camera publishes each completed boxing pose directly. The shadow round drains actual packets in capture order, allowing the unchanged recognizer to see both the extension and its return. It never interpolates a missing pose or widens a recognition threshold.

Historical contact uses its measured wrist path and the shadow mitt's stationary position. A queued punch must still satisfy its required hand, confidence, onset/presentation ownership and unused token. One hand can resolve at most one target in a rendered frame. The existing 270ms live token is checked against decision time, so drawing an older captured sample cannot extend its life. Tracking loss, reset, a changed camera aspect or a restarted sequence discard incompatible motion history and require fresh preparation.

Moving target-trainer mitts retain their latest-sample contact path; historical points are not compared against an unrelated future target position. This is an explicit scope limit. The trainer shares the accepted glove presentation but does not claim this shadow-round capture-history benefit.

The other hand's guard bonus and kinematic scoring use the pose associated with the evaluated contact. Defense events retain their capture-age when handed to the director; queueing cannot give an old defense a fresh timestamp. The pose trace now records the video media timestamp separately from inference submission and arrival. Media time is a separate clock domain and is not presented as a sensor-exposure timestamp or camera-to-photon measurement.

The accepted glove path is enabled in ordinary boxing: each visible glove follows the latest raw camera point at the existing stage offset, with the exact accepted 0.14-radius geometry, material and stable cyan/lilac identity. It does not extrapolate or chase a prediction. The entire `CyberSkeleton` function matches the accepted candidate after canonicalizing the old mitt-room-only enable condition to normal boxing; `preservation.json` records this comparison.

## Preserved rules and assets

The successor starts from exact original-round commit `597c0904db17d718114c6e61c60824523d6c0db9`, not an older rollback. The October 15 minimum approved sources/builds/dependencies remain untouched. The failed experimental candidate also remains untouched. Root website changes unrelated to boxing are preserved.

The punch recognizer, recovery thresholds, cue contact module, director, cadence, defenses, target coordinates, round HUD, start guide, package files and 23 trainer MP3s are byte-identical to that parent. There are no opaque mitts, natural-return subclass, new waiting loop or experimental mode in this successor. Combination pacing, hands, one-punch/one-hit rules, swept collision, bottom HUD, guard-bonus PERFECT explanation, round progression and approved voice stay in place.

A separate Vercel preview is prepared and the user explicitly approved exporting its reviewed compiled payload to posture-app. Four subsequent publication attempts were blocked before execution because the automatic approval reviewer was unavailable (selected model at capacity). No files were uploaded. No approved production alias is promoted, rolled back or replaced. The physical-evidence production gate is not bypassed.

## Verification and limits

Final evidence is bound in `.artifacts/sports-lab/boxing-glove-response-2026-10-18/completion.json`.

- The application unit suite covers the existing behavior and the new camera/render cadence invariant, immutable ordered delivery, epoch reset, no-input/idle protection, cue ownership and 270ms decision deadline.
- The same rendered packet driver is run against the exact predecessor and successor. The recognizer itself remains unchanged. Earlier driver failures are retained: one virtual-module setup error, impossible near-simultaneous manual/timer camera deliveries, and a prepared-guard test race during cold shader compilation. Those are corrected in the final driver without weakening gameplay thresholds.
- All existing rendered round suites are run, including complete rounds/rests/reset, forward/optical punches, natural one-two, changed guard, duck continuity, ownership, projection, guidance, genuine whiffs and idle/held protections.
- The compiled application is checked with actual camera capture, MediaPipe, the approved decoded trainer sample/calls, trace download and both round modes. The camera fixture is the same prior screen-recording proxy used for integration controls, **not the newly supplied phone recording**. Its old UI pixels can appear inside the camera image and are distinct from the running app's clear rings and HUD. No new pixel re-inference is represented as original phone telemetry.
- The baseline/candidate corpus has no new required regression and no gate failures. Eight non-required diagnostic perturbation rows differ from the October 15 detector; the predecessor comparison records whether these are inherited. Do not summarize this as universal zero comparative differences. The laboratory gate remains BLOCKED by missing independent physical/device evidence.
- TypeScript retains 177 inherited diagnostics and no added signatures; it is not a clean TypeScript pass. Build and test results are reported separately.

The next phone recording should test ordinary normal rounds, especially a comfortable one-two, same-hand repeats with an ordinary return, idle hands over a ring, and defense-to-counter. The user should not need to switch to a new drill to get the improved gloves. Save diagnostics can provide the actual phone packet/intent/contact sequence if anything remains inconsistent. This candidate does not establish perfect recognition, physical recall/false-hit rates, improved iPhone cold-start time or Wii Sports equivalence.

## Export approved; publication waiting for the approval service

Frozen commit: `d18a2f0657b7adcacce60cbdffa7ed226a4247a3`, build `boxing-glove-response-2026-10-18-r1`. Source SHA-256 `a8ef248bc88111accfc4975ba1bb0c7a1514c972dd909f3744dbce178f62133e`; compiled dist SHA-256 `582b1b33317e9e6eb9f162c0124ccc88701c39e1af4fe49e5eb41c8b59772e49`.

[Review the local desktop build](http://127.0.0.1:63447/?boxingTrace=1#dojo). This loopback URL works on the host computer, not on the user's phone. The owned preview process is retained for review.

Final checks: 332 application tests; all 11 rendered round suites pass on stable final source; the capture control scores zero on the predecessor and once on the successor; compiled actual camera/model/audio checks score in both round modes with zero page/network errors and zero native speech calls. Diagnostics export works. TypeScript has the same 177 inherited diagnostics. The 648 module-adapter event digests are identical to the parent, including its eight non-required diagnostic perturbation differences from the October 15 baseline; there are zero introduced required regressions. All 100 approved production files across five aliases match their frozen builds.

The initial automatic approval review rejected publication before the CLI process started because it required explicit export permission. The user subsequently replied **“i approve”**, resolving that permission requirement for the exact payload below. Four retries through the same approval check were then blocked before execution: **“Selected model is at capacity. Please try a different model.”** The review service explicitly identified this as a review failure, not an unsafe-action determination. The check was not bypassed. No files have uploaded, and there is no new public phone URL. `publication-attempts.json` records the current infrastructure blocker separately from the resolved authorization.

`payload-review.json` binds the concrete approval request: **55 compiled static files, 33,009,136 bytes**, staged for the existing posture-app project (`prj_m33sWN1BPmk465brRT7d8MVkbULd`), preview only. The payload contains compiled app files, model/WASM and approved audio assets; recordings, diagnostic traces, source trees, source maps and Git history files are excluded. Publishing would make these compiled website assets accessible at a public preview URL.

The explicit export approval is recorded; no further confirmation is needed for this unchanged payload. Once the automatic approval-review service is available, retry publishing the already-staged output through the same check; do not rebuild another checkout or promote production. Run `verify-preview.mjs` and the anonymous remote `compiled-smoke.mjs` against the returned new URL, review the screenshots, then update completion/checkpoint publication fields. Source, dist, staging and archived recovery identities are already bound in `completion.json`. Phone acceptance remains pending.

Recovery investigation: official Auto-review documentation confirms a separate reviewer agent, but exposes no reviewer-model switch through the available tools. Computer Use explicitly refused access to Codex itself, so the agent cannot operate its model picker. No alternate UI automation or permission changes were attempted. The capacity error suggests a different model; a user model switch is a possible recovery step, not a verified fix for the separate reviewer.
