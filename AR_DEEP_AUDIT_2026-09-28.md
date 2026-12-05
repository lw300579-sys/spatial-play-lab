# AR product deep audit — 2026-09-28

## Bottom line

This is the deepest evidence-backed audit possible from the material currently present on this machine. It combines the prior live browser interaction pass with real-store state exploration, seeded property tests, all available ASL landmark replays, a fresh replay of recorded pickleball footage through the shipping ONNX detector, source inspection, accessibility checks, and existing local suites.

It still is **not** a complete physical-camera certification. No audit can honestly supply iPhone/Android permission, thermal, lighting, occlusion, interruption, or unseen-user evidence without those devices and recordings. Results below keep those boundaries explicit.

The most serious new findings are:

1. The current local AR Baseball store credits top-half opponent runs to the player.
2. The same store treats a walk like a single, so a lone runner on third scores without being forced.
3. Jiku Quick Scan's source confirms that empty measurement arrays become a score of 50, followed by `+50 XP` and Digital Twin review.
4. Form's backend/source suite has ten current contract or integration failures, including a broken BallTracker constructor contract that prevents the synthetic serve-speed validation from running.
5. A fresh real-footage Form replay successfully exercised the shipping ONNX detector across 120 frames. This is detector replay evidence, not browser-camera evidence.
6. All 64 available ASL landmark captures now replay. Seven outcomes improved, none worsened; all five captures carrying an explicit positive human truth label currently pass.

## Evidence tiers

| Tier | What was exercised | What it proves | What it does not prove |
|---|---|---|---|
| Live browser interaction | Every public portfolio app shell, including unavailable/blank-camera, retries, waits, reloads, navigation, and end states | Deployed UI behavior under the observed browser/environment | Physical camera recognition or mobile-device behavior |
| Recorded raw footage replay | 120 frames from a 4K outdoor pickleball recording through Form's shipping ONNX detector and production replay pipeline | Current model can load and process real recorded court frames deterministically | Browser permissions, MediaStream behavior, or accuracy without independent labels |
| Recorded landmarks | 64 human pose/hand landmark sequences across three ASL fixtures | Current recognition logic's behavior on those exact captured sequences | Raw pixel decoding, landmark generation, population-level accuracy |
| Recorded screen sessions | Two Jiku iPhone recordings, 34.90 s and 23.75 s | Historical sessions visibly reached live boxing/scoring with a person in frame | Current build behavior; raw-camera replay; an independent quality benchmark |
| Real-store exploration | AR Baseball, Jiku Tennis, and Orbitap stores | Exact state-machine behavior of the current local source checkout | Whether a dirty local checkout exactly matches the deployed website |
| Seeded properties | 250,000 baseball outcomes, 1,000 tennis matches, 160,000 Form state ticks, 640,000 Orbitap RNG values, additional progression traces | Determinism and invariant behavior over broad generated input spaces | Camera/model correctness |
| Source inspection | Jiku Quick Scan, Slicer production bundle, Orbitap, Baseball, Form tests/integrations | Whether observed behavior has a deterministic implementation explanation | Runtime/device behavior not represented in the source path |

Important repository-state caveat: the sibling app repositories contain pre-existing uncommitted work. They were treated read-only. New audit harnesses live only in this portfolio repository. Source-only findings are therefore labeled **current local source**, not automatically claimed as deployed-production defects.

## Product-by-product result

| Product | Deepest completed evidence | Result | Highest remaining evidence gap |
|---|---|---|---|
| Jiku Fitness | Live blank/no-body Quick Scan, source trace, two historical recorded-camera screen sessions | Boxing has historical real-camera evidence. Quick Scan deterministically fabricates scores/rewards on zero samples. | Replayable raw camera input and current mobile-device run |
| Jiku Tennis | Live no-camera fallback, 35 existing passing tests, 1,000 real-store matches / 163,630 points, 2,000 physics trajectories | Scoring store terminates reliably; one trajectory deadline defect; deployed fallback path became unresponsive. | Real swing capture and sustained current-device match |
| Form | Live onboarding/consent failure, 160,000 rally ticks, 120-frame real-footage ONNX replay, 163 backend cases in focused run | Detector replay works; live UI stalled; backend has 10 contract/integration failures. | Actual browser camera capture and independently labeled per-frame/shot benchmark |
| AR Baseball | Live all-mode startup failure, 17 existing passing tests, 250,000 real-store outcomes plus targeted baseball rules | Structural invariants hold; three rules defects reproduce, two of them severe. | Reaching gameplay with camera and confirming deployed scoring bundle |
| AR Slicer | Live blank-frame/retry/Zen pass plus deployed-bundle reverse engineering | Blank-frame detection exists; retry failed live; zero-second state is a drain phase with no finishing feedback, not proven infinite. | Physical hand slicing, worker/main-thread performance, longer completion timing |
| ASL Hero | Live empty capture, 205 gesture cases, stress matrix, 38 model-plus-gesture checks, 64 recorded landmark captures | Algorithmic suite is strong on synthetic and known captures; empty-hand copy is misleading. | Raw video, negative ground truth, diverse unseen users/devices |
| Orbitap | Live complete core loop, store interaction tests, 10,000 seeds, 366 daily seeds, 10,000-step scoring trace | Core deterministic loop is stable; score-5 skin progression contradicts initial unlock state. | Daily/share/ghost flow on multiple browsers and accessibility remediation |

## Human-behavior failure matrix

| Human behavior / environment | Expected response | Evidence-backed result |
|---|---|---|
| Deny/unavailable camera | Explain, preserve navigation, offer retry/fallback | AR Baseball never leaves startup in any mode. Tennis offers fallback after 15 s but later becomes unresponsive. Form becomes inert. ASL returns a retry state but calls it `System Error`. |
| Stream exists but frames are black | Detect failure, avoid scoring, allow a clean restart | Slicer detects five consecutive near-black samples but its live restart did not recover and the warning leaked to menu. Jiku Quick Scan completes and rewards anyway. |
| No pose/hand is detected | Preserve unknown result and coach positioning | ASL rejects. Jiku substitutes 50 for every empty metric array and produces a health summary. |
| Wait through a timed activity | Produce a result or explicit finishing state | Slicer displays `0:00` while draining in-flight objects; source eventually calls `registerTimeUp` only after every active/sliced slot clears. No `Finishing…` state is shown. |
| Retry repeatedly | Make each attempt idempotent and visibly restart readiness | Orbitap and ASL restart. Slicer's deployed warning remained stale. Form controls showed no result. |
| Quit mid-failure | Stop resources and clear transient errors | Slicer source stops tracks on effect cleanup, but the deployed blank-camera error remained over the menu. |
| Long random play | Terminate and keep state bounded | 1,000 Tennis matches terminated; 250,000 Baseball outcomes and a 10,000-step Orbitap trace preserved structural bounds. |
| Edge-case sport rules | Attribute score to the correct side and preserve force-play rules | Baseball credits top-half runs to the player, advances all runners on walks, and ends a tied three-inning game as a player loss. |
| Try to equip gated content early | Reject until the displayed milestone is reached | Orbitap initializes both `cat` and score-5 `default` as unlocked, so Neon Classic equips at score zero. |
| Keyboard/screen-reader navigation | Named controls and modal isolation | Unnamed icon buttons remain in Jiku, ASL, and Orbitap; Form onboarding leaves background controls exposed. |

## Reproducible defect register

### Critical

#### DA-001 — Jiku Quick Scan fabricates biometrics and rewards on zero samples

Live reproduction: complete Body Scan without a detected body. The app reports 50-class metrics, awards 50 XP, and offers Digital Twin review.

Source confirmation: `calculateResults()` returns 50 when an input metric array is empty, then computes the weighted fascia score from those values. The summary unconditionally renders `+50 XP Gained`. This is deterministic, not model noise.

#### DA-002 — AR Baseball credits opponent batting runs to the player

Current-local-source reproduction: set `half='top'`, both scores to zero, then award `homerun`. The resulting score is player 1, opponent 0.

Cause: every `runsScoredOnPlay` value is added to `playerRuns` without checking the batting half. The audit locks this in as an expected-failure regression.

### High

#### DA-003 — AR Baseball treats a walk like a single

With only third occupied and a 3-ball count, award one ball. The store scores the runner, empties third, and puts the batter on first. A walk should only advance runners who are forced. The bases-loaded walk case correctly produces one run, showing that a separate force-advance operation is required.

#### DA-004 — AR Baseball offers no camera-start recovery in any public game mode

Play Ball, Home Run Derby, and Practice each remained at `STARTING CAMERA` with no timeout, retry, cancel, cause, or non-camera fallback.

#### DA-005 — Form becomes non-interactive after consent/model initialization

After onboarding and camera disclosure, Start Session/Record produced no visible transition. Reload reached `Loading pose engine…`, after which renderer reads and input timed out.

#### DA-006 — Form BallTracker API drift breaks tracking and serve validation

The focused backend run fails `BallTracker(max_coast=5)` and `BallTracker(dt=...)` with unexpected-keyword errors. A near plausible detection also produces no track in the Mahalanobis-gate test. The synthetic serve-speed validation aborts before measuring speed because production `measure_serve.py` still constructs `BallTracker(dt=...)`.

#### DA-007 — AR Slicer retry does not recover in the observed blank-frame path

The deployed app detects near-black frames and offers a restart. Activating it did not clear/replace the warning, and the warning remained visible after quitting to menu. Bundle inspection confirms the intended restart stops tracks and remounts the camera effect, so the live behavior contradicts the recovery design.

#### DA-008 — Jiku Tennis fallback match becomes unresponsive

After the 15-second default-profile fallback, the match entered a cannot-see-player state. Opening help was followed by persistent renderer/tab timeouts. This is limited to the tested no-camera fallback path.

### Medium

#### DA-009 — AR Baseball ends a tied three-inning game as a loss

With a 2–2 tie, bottom of the third, two outs, recording an out increments to inning four but sets `game_over`. The winner calculation is `playerRuns > opponentRuns`, so a tie follows the loss branch. If the intended rules deliberately omit extra innings, the UI still needs a draw outcome; the current state model has neither.

#### DA-010 — AR Tennis prediction can exceed the caller's deadline

Seed `0x51f15e`, case 1767 returns an intercept at `4.0052916868423845` for `maxTime=4`. The integration loop begins before the deadline and returns after one full step crosses it.

#### DA-011 — Orbitap's score-5 skin is unlocked at score zero

The UI describes Neon Classic as `Reach Score 5`, while the store's default `unlockedSkins` is `["cat", "default"]`. The live app allowed equip at score zero and the real-store regression reproduces it.

#### DA-012 — Form detector implementation and tests disagree about the production backend

Four focused failures show contract drift: `RFDETRBackend.detections_to_ball` no longer exists, and `build_detector("auto")` plus `YOLOPipeline()` choose `rf-detr` while tests and their performance contract expect `yolov8`. This may reflect an intentional WIP architecture change, but current code and executable expectations are inconsistent.

#### DA-013 — ASL no-hand input is mislabeled as a system error

An empty capture is correctly rejected and preserves retry, but the heading says `System Error` while the guidance says to show a hand. No hand is an expected input state.

#### DA-014 — AR Slicer has no visible finishing phase at zero seconds

The live Zen timer remained at `0:00` for at least four seconds. Bundle inspection shows this is not enough evidence to claim permanent non-termination: spawning stops at the deadline, but completion waits until all active or sliced fruit slots drain. The defect is the absent `Finishing…`/drain feedback and potentially unbounded-looking state, not proven failure to ever complete.

#### DA-015 — Form onboarding does not isolate modal semantics

Underlying app controls remain in the accessibility tree during onboarding, so focus/background interaction is not reliably isolated.

### Test and maintenance defects

#### DA-016 — Form's suite contains unrelated missing-module tests

Three `test_signal_backtest.py` cases import absent `api.execution` and `api.betting_engine` modules. These appear to belong to a different sports-analytics subsystem. They make the Form backend suite non-green without testing the shipped pickleball UI.

#### DA-017 — Form's default Vitest setup writes outside the permitted/project-safe cache path

The current Node/Vite setup failed before tests when trying to create `node_modules/.vite-temp`. A cache-redirected standalone config successfully ran the recorded-footage test. This is environment/tooling coverage, not a browser-runtime defect.

#### DA-018 — Form's Torch keypoint test has no practical audit-time bound

The full backend suite completed 33 tests and then remained in Torch computation until interrupted at 259.48 seconds. This is not proof of an infinite algorithm, but it prevents a bounded full-suite gate in the current Python 3.14/Torch environment.

#### DA-019 — AR Tennis's original randomized test budget is too tight

The original 150-match property timed out at 15 seconds. The new real-store run completed 1,000 matches / 163,630 points in 60.04 seconds, longest match 308 points. This rules out the earlier inference of an obvious infinite scoring path for that seed; the remaining defect is test budgeting/performance.

### Low / accessibility / deployment consistency

#### DA-020 — Multiple icon-only buttons lack accessible names

Reproduced on the Jiku Quick Scan close control, ASL lesson close/back control, and Orbitap play/shop-close controls.

#### DA-021 — Orbitap document title was cache/deployment inconsistent

The first load exposed `arcade-game-`; reload exposed `Orbitap`. Because reload corrected it, treat this as shell/cache consistency rather than stable application copy.

## Recorded-camera and landmark backtests

### Form real-footage replay — newly executed

Input:

- Original file: 4K HEVC outdoor pickleball session, 28:23 duration.
- Segment: 150–162 seconds.
- Audit extraction: 640×360, 10 fps, 120 frames.
- Model: the shipping `public/models/yolov8n-pickleball.onnx`.
- Pipeline: production `runReplaySource`, full-frame and adaptive-ROI variants, single-threaded ONNX Runtime WASM.

Result:

| Variant | Frame coverage | Longest tracker segment | Median jerk | FP bursts | Pseudo-labels |
|---|---:|---:|---:|---:|---:|
| Full frame | 5.0% | 120 | 0.0000 | 1 | 2 |
| Adaptive ROI | 10.0% | 120 | 0.0000 | 3 | 0 |

The test passed its structural assertion for all 120 frames in 135.92 seconds. These values are **not accuracy**: no independent frame-level ball-present/ball-position labels were supplied for this segment, and tracker coasting can make `longestSegment` larger than raw detection coverage.

Pre-existing repository evidence (not newly rerun in full) documents a 1,350-frame, 1280×720 replay from the same source family at 36.7% ROI coverage with the shipped fine-tuned model. That report is useful context but remains a repository artifact, not a fresh independent benchmark.

### ASL recorded landmarks — all fixtures

| Fixture | Captures | Current pass | Current fail | Improved | Worsened | Explicit positive truth / current pass |
|---|---:|---:|---:|---:|---:|---:|
| 2026-07-17 | 3 | 3 | 0 | 2 | 0 | 0 / 0 |
| 2026-07-18 | 24 | 21 | 3 | 5 | 0 | 5 / 5 |
| 2026-07-19 | 37 | 12 | 25 | 0 | 0 | 0 / 0 |
| **Total** | **64** | **36** | **28** | **7** | **0** | **5 / 5** |

The five human-confirmed positive captures all changed from historical fail to current pass. The other captures mostly encode logged outcomes, not independent truth. Therefore `36/64` is regression behavior, **not recognition accuracy**.

### Jiku recorded screen sessions

Two portrait screen recordings (34.90 s and 23.75 s) visibly show a person boxing, tracked target overlays, score increments, flow values, and hit feedback. They establish historical real-human/camera operation of the boxing experience. They cannot be injected as current raw camera input because they are composited screen recordings containing UI and effects.

## Automated execution summary

| Harness | Result |
|---|---|
| AR Baseball existing suite | 17/17 passed in prior audit |
| New Baseball real-store rules | 3 expected failures reproduced; bases-loaded walk passed |
| New Baseball property exploration | 250,000 outcomes passed structural bounds in 82.46 s |
| Jiku Tennis existing suite | 35 passed; original 150-match fuzz timed out |
| New Jiku Tennis real-store exploration | 1,000/1,000 matches terminated; 163,630 total points; longest 308; 60.04 s |
| AR Tennis physics property | 1 deterministic `maxTime` counterexample among 2,000 trajectories |
| Form rally state property | 1,000 traces / 160,000 ticks passed |
| Form recorded ONNX replay | 120/120 frames processed, both variants, test passed |
| Form focused backend subset | 153 passed, 10 failed, 61 warnings in 181.16 s |
| Form full backend attempt | 33 passed before CPU-heavy Torch test was interrupted at 259.48 s |
| ASL synthetic gesture suite | 205/205 cases passed |
| ASL stress suite | Passed all reported accept/reject thresholds |
| ASL model-plus-gesture suite | 38/38 passed |
| ASL recorded fixtures | 64/64 replayed; 7 improved, 0 worsened |
| Orbitap RNG/daily properties | 10,000 seeds, 640,000 RNG values, 366 daily keys passed |
| Orbitap store interactions | 3 passed, 1 expected failure, plus 10,000-step scoring trace |

## Files added for repeatability

- `scripts/deep-backtests/ar-game-stores.test.ts` — real-store Baseball, Tennis, and Orbitap cases.
- `scripts/deep-backtests/setup.ts` — isolated in-memory browser storage.
- `scripts/deep-backtests/vitest.config.mjs` — external source-tree harness.
- `scripts/deep-backtests/form-vitest.config.mjs` — writable-cache Form replay config.
- `scripts/run-ar-deep-backtests.mjs` — deep-store runner.
- `scripts/form-recorded-backtest.mjs` — extract and replay a bounded raw-video segment through Form's shipping detector.
- `scripts/ar-property-backtests.mjs` — physics/state/RNG properties.
- `scripts/asl-recorded-backtest.mjs` — all-fixture landmark replay with improvement/regression and truth-label classification.

Commands:

```bash
npm run test:ar-deep
npm run test:ar-properties
npm run test:asl-recorded
npm run test:form-recorded -- --video /absolute/path/to/camera-recording.mp4
```

`test:ar-properties` intentionally remains nonzero while the Tennis deadline counterexample exists. `test:ar-deep` uses expected-failure cases, so it becomes red if a defect unexpectedly stops reproducing and the expectation has not yet been updated.

## Absolute remaining ceiling

To go materially deeper requires new evidence, not more speculation:

1. Raw known-good videos for Tennis, Baseball, Slicer, Jiku Quick Scan, and ASL, with independent action/sign truth.
2. Current iPhone Safari and Android Chrome sessions for deny → retry → grant, rotation, background/foreground, interruption, low light, occlusion, and 10-minute thermal runs.
3. Per-frame or per-action labels for Form so detector coverage becomes precision/recall and shot-level recall.
4. At least 20–30 unseen people for ASL and body/hand products, stratified across handedness, skin tone, body type, clothing, distance, background, and lighting.
5. A deploy SHA/build manifest for each public URL so local-source findings can be tied unambiguously to production.

Until then, the honest labels are: **live recovery tested**, **recorded detector replay tested**, **recorded landmark replay tested**, **synthetic/state backtested**, and **physical-device camera unverified**. Collapsing those into “fully camera tested” would overstate the evidence.
