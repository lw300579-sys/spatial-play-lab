# Sports backtesting audit — October 16, 2026

The optimal approach is a layered experiment: reuse independently labeled camera recordings, replay their measured landmarks through the real game controllers, replay their pixels through the actual vision pipeline, and require the suite to reject deliberately broken versions. Pair this with real-phone optical/performance measurements and exact checks of every public alias. More random detector runs alone will not close the gap between laboratory success and natural play.

All three October 15 games remain the minimum approved baseline. This work changes the laboratory, recording tools and acceptance policy. It does not tune gameplay, publish builds, or replace the frozen checkpoint. The existing positive phone-play approval remains valid.

## What the audit established

The editable sources still have their approved identities. A fresh network check found **100/100 public files matching the frozen builds across all five aliases**, including both independent baseball projects. The exact production builds remain the recovery artifacts; experimental builds are private.

The corpus has **three screen-recording proxies, zero original-camera/sensor holdouts, and no identified held-out participants**. Only one proxy is reviewed: a boxing defense event within 1.8 seconds of reviewed time, including 0.5 seconds of negative time. The remaining proxies are unreviewed. This cannot establish swing/punch recall, human subgroup reliability, false-action rates during normal activity, or phone latency. The 22 engineered sessions and their many transformations are useful regression checks, not additional independent people.

| Finding | Consequence | Work completed here |
| --- | --- | --- |
| Baseball replay omitted `worldLandmarks` and the controller's cached torso | Forward swings and shoulder occlusion were underrepresented | Pass measured world coordinates and maintain the matching 350 ms torso-cache rule; new actual-module contracts and a real-controller depth mutation |
| Tennis replay required elbow/shoulder/wrist at .45 and expired input at 180 ms | It rejected input accepted by the live wrist/shoulder .35 gate | Optional/cached elbow, correct confidence, 280 ms arrival freshness, short-loss reset behavior and serve-motion sampling |
| Every replay used a blanket 180 ms timeout | Sport-specific input lifetimes were erased | Separate baseball 180 ms, tennis 280 ms and boxing 200 ms availability; retain capture, arrival and render clocks |
| Face/shoulder coverage could pass while the playing wrist was missing | Tracking metrics overstated usable sports input | Sport/action-specific availability, hand/defense channels and longest outages; restrict denominator to reviewed time |
| Camera replay forced 448 pixels and 15 fps | Fast motion could be removed before the model saw it | Probe input dimensions/rate, default to source average cadence, explicit optional rate/size experiments, conversion hashes and metadata |
| Animation continuity was evaluated against animation age | A deliberately slowed animation could still look mathematically continuous | An independent injected-input-to-barrel-transform response assertion on the desktop render clock |
| Aggregate p95 could hide one newly delayed approved action | A local responsiveness regression could be averaged away | Compare latency for each previously matched event as well as p95 |
| Mirror perturbations omitted metric/world anatomy | Depth-based comparisons could become inconsistent | Reflect metric x about zero and swap corresponding anatomy in both coordinate systems |
| Tests had not demonstrated sensitivity to selected old bugs | A green test was weaker evidence than it appeared | Private Vite mutations, clean controls, exact anchor checks, expected-failure checks, and fail-closed release binding |
| Root PostCSS configuration was outside the legacy fingerprint; test-required `PRIVACY.md` was absent from the frozen baseball source copy | A source-only manifest could not reproduce every build/test; CSS changes could escape its fingerprint | Preserve legacy approved IDs; separately hash root build/test context, copy it into future snapshots and bind it to browser/camera/release evidence; retain a separate current-context recovery supplement |
| The standard publisher knows three projects; baseball has two | A future single-project publish can still desynchronize baseball | A reusable read-only verifier checks every approved alias; deployment fan-out remains an explicit follow-up |

The first isolated baseball build exposed the missing `PRIVACY.md` rather than a gameplay failure. Its log is retained. The file was copied from the current original root into a separate supplement and the build rerun. The October 15 snapshot itself was left untouched. Configuration fingerprints cover declared files, not every possible Tailwind scan input, environment variable or dependency byte.

Rebuild comparison found baseball and tennis byte-identical to their approved static builds. Boxing was not: the approved CSS contains 3,576 unique selector/ancestry/property/value declarations and the isolated rebuild contains 3,344, with 232 approved declarations absent and none added. This is a build-context/reproducibility risk requiring investigation before any future publication, not evidence that the currently deployed approved game changed. The exact approved boxing build remains preserved and publicly matched. A successful compile alone must not authorize substituting the isolated CSS.

Fresh nominal-60-Hz screen-proxy pipeline smoke runs passed for all sports. Baseball used boxing footage solely to exercise its camera pipeline; tennis and boxing used their corresponding October 15 clips. They reported 131/131, 282/282 and 160/160 non-null pose samples respectively, while the stricter input-availability fractions were approximately 38%, 60% and 11%. These fractions include startup time, source framing, confidence and all required input channels. They are not live phone tracking rates or action accuracy. The mismatch demonstrates why pose counts alone were a weak acceptance measure.

## Implemented tools

`scripts/sports-lab/` now provides:

- `contracts`: five checks against the actual imported detector modules for tennis elbow occlusion, .35-confidence input, an invisible playing wrist, baseball shoulder occlusion and depth-driven batting. These pass against both approved and current sources. They establish these input contracts, not complete controller parity.
- `explore`: 1,200 paired diagnostic comparisons across three sports, five amplitudes, five stroke durations, four sensor rates and four sample phases. Preparation, hold and recovery durations stay fixed while stroke duration changes. A standalone interactive HTML map exposes per-phase baseline/candidate results.
- `mutations`: isolated runtime trials for delayed baseball takeaway, dropped baseball depth data, ordinary-stroke tennis auto-serve, opponent auto-serve without readiness, and lost forward boxing recognition. Every clean control must pass and its matching mutant must fail for the expected behavioral reason. Unapplied transforms, unrelated errors and watchdog timeouts do not count as successful detection.
- `verify-approved-live`: hash every file across all approved aliases, including both baseball projects and both boxing addresses. It does not deploy or infer synchronization from deployment logs.
- Expanded replay scheduling: 15 Hz phase offsets, half-frame render phase, burst delivery, delayed obsolete results and existing drops/duplicates. New severe scheduling cases are diagnostic; crashes still fail.
- Optional camera-video capture in the local recorder. Recording starts only on the player's button press; the video option is off by default. It records the source video tracks without audio or AR overlays, retains landmarks/world coordinates, hashes the exported video, and records video-frame callback metadata on the session clock. It stops at the capture/time limits or approximately 128 MB of video. Both files export locally.

The recorder deliberately calls its association **last presented video frame**. It does not pretend that a nearby browser callback proves which exact frame produced an inference. MediaRecorder startup, callback presentation, model submission, sensor exposure and physical display time are different events. A synthetic canvas-stream Chrome test verifies recording on/off, hash/timeline export, provenance, repeated recordings and keeping the game camera alive. Real-camera recording and Safari export behavior still need device verification.

The response maps already produce useful leads. Original and candidate event traces are identical in all 1,200 pairs, but sampling phase changes matched/unexpected event counts in 3/100 baseball cells, 31/100 tennis cells and 5/100 boxing cells. Some tennis recovery movements create extra intent edges at particular cadences. These are diagnostic counterexamples to investigate through real-controller replay and natural recordings, not proof that the approved game falsely scores a shot. Generated motion does not enforce exact bone lengths and cannot supply human accuracy labels.

## Highest-value remaining work, in order

### 1. Collect a small, rich, reusable human corpus

Use the new opt-in pixel/landmark capture instead of collecting only more AR screen recordings. Start with six development participants and six separately held-out participants, each with two sessions on different days; this is a proposed initial experimental design, not a claim about available evidence or statistical sufficiency. Include both hands, short/large movements, varied framing, indoor lighting and a range of reachable motion. Avoid a full Cartesian product initially: use pairwise coverage plus targeted cases around observed failures.

Each session should contain ordinary successful attempts, near-threshold attempts, deliberate waiting, preparation/recovery, natural guard adjustment, clothing/face adjustment, body sway, stepping out/back, single-arm occlusion and camera interruption. Record complete points/rounds and rematches as well as scripted movements. For tennis, independently label neutral preparation, toss, downstroke and opponent receive-readiness. For baseball, include lateral and visible depth-driven batting. For boxing, distinguish fist extension, target opportunity, recovery and defensive movement.

Review original camera pixels before seeing detector output. Label onset uncertainty, attempted action, recovery, negative windows and unusable/obscured time. Keep intent labels separate from whether a ball/mitt was available and whether contact was scored. Have a second reviewer independently label a subset and adjudicate disagreements. A vision model can suggest windows; it cannot certify its own ground truth.

Add `participantId`, `captureSessionId`, original media identity, derived-clip ancestry and device identity. Split by participant/session/ancestor, not by filename, adjacent frames or only the SHA of a derived clip. The current hash-based leakage check catches identical source reuse, but separately hashed clips from the same original session can still leak. Keep an exposed regression set, a development-validation set and a sequestered final holdout. Once a holdout defect is used for tuning, promote that source to regression and replace the holdout independently.

### 2. Close the remaining runtime/controller gap

A real detector import is not full application parity. Baseball's Node adapter still omits live/ready gating, pitch opportunities and animation/contact state. Tennis's adapter still omits the complete tracking-readiness gate, smoothing/prediction, recovery blending, collision and score. Boxing's intent adapter consumes at recognition; actual play must preserve a token until eligible swept mitt contact. The boxing browser fixture reaches the real target resolver but bypasses `App.tsx`'s original model-output/raw-versus-smoothed publication path.

Build a private, versioned observation-input boundary that replays recorded observations into the existing controllers while leaving their decisions, tracking gates and collisions intact. First compare instrumented live and replay event traces on identical observations. If a shared input-step refactor is warranted, establish parity before moving production logic. Do not add a second hand-written implementation of the controller.

Then run continuous human sessions with fixed start states and random seeds. Record intent, ready/paused state, actual contact, score, rendered transforms and feedback separately. Save source/approved/candidate filmstrips on every disagreement. Fixed-input replay gives identical observations; a closed-loop virtual player gives comparable policies but potentially different ball trajectories after outcomes diverge. Report those experiments separately.

### 3. Expand the suite's proven sensitivity

The five implemented mutations are a starting contract. Next require detection of raw wrists mixed with delayed torso joints, lowered punch thresholds accepting guard adjustment, one extension consuming two eligible targets, stale inference results, an unsolicited tennis camera orbit/recording after a point, tiny/occluded ball rendering, and wrong-project/stale-HTML publication.

Add the failing test before changing gameplay. For generated failures, minimize the temporal window and perturbation size while retaining warmup/preparation state. Save the original source/seed, transformed session, event trace and visible failure. Validate physical plausibility before making the case a release requirement. A minimized impossible pose is useful for robustness diagnostics, not a mandatory human-recognition target.

### 4. Replay pixels through actual vision under controlled scheduling

Pair approved/candidate runs using the same original frames, crop, mirror, start state and seed. Version and hash model/WASM assets and delegate/worker mode. First establish the same-pixels/same-landmarks reference; then test mild brightness, compression, blur, distance/crop changes and clutter. Run the model again for every pixel transform. Do not reuse unchanged landmarks as if image degradation had no effect.

Also bind Node, TypeScript, Playwright, browser revision, OS/GPU, the harness dependency lock and build environment. The current harness fingerprint hashes its scripts; the portfolio's installed test-tool dependency tree and actual Chrome revision are not fully included. This remains a reproducibility gap. Build explicit source/asset lists for Tailwind and test the exact sealed static artifact independently from instrumented diagnostics.

Explicitly vary 60/30/15/10 Hz, sensor-to-render phase, one missing apex frame, burst delivery, inference tails, duplicate frames and obsolete callbacks. Do not feed decreasing timestamps into a VIDEO-mode model. MediaPipe's web detection calls are synchronous, so worker versus inline execution needs separate coverage. [Google's web guide](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js).

Chrome Y4M input is constant-rate: selecting the source's average rate removes the old blanket 15 Hz degradation but **does not preserve variable-frame-rate timestamps**. For true per-frame timing, add a timestamp-aware video/canvas stream driver, verify decoded-frame identity, and log the actual input cadence separately from inference throughput. Keep the existing low-bar pipeline smoke distinct from labeled action/contact acceptance.

### 5. Measure the experience on actual phones

Use a fixed phone looking at a calibrated monitor playing full-body recordings as an automated optical replay fixture. Measure monitor size, camera distance, crop, brightness and orientation; check camera tracking on that display before relying on it. This exercises real camera exposure, ISP, model, renderer, browser lifecycle and thermal load, while remaining an optical replay of a display rather than natural live human motion. Watch for moiré, refresh banding and replay-specific errors.

Also run held-out natural play on real iOS Safari and representative Android devices. Exercise permission denial/delay, model startup failure, background/foreground, lock/unlock, camera restart, portrait/landscape, low-power mode and repeated rematches. Require a stated recovery outcome for each case.

For physical motion-to-display latency, use a high-speed external recording containing a motion marker and the phone screen. Measure onset-to-first sustained response, recognition-to-contact, score/feedback delay and time to the next valid movement. Browser video-frame metadata helps characterize presentation/capture availability, but does not by itself prove when photons reached the phone display. [Video frame callback timing](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback).

Run at least the existing policy's ten-minute sustained device session; a useful diagnostic extension is 20–30 minutes from cold start through heat stabilization. Measure p50/p95/p99 frame times, long stalls, model throughput, dropped-frame bursts, recovery and recording overhead. A desktop mobile viewport is emulation of browser parameters, not physical phone performance. [Playwright's emulation scope](https://playwright.dev/docs/emulation).

For character quality, fairness and repeat play, add short counterbalanced phone comparisons against the approved build: same drills, varied build order, independently collected ratings of control/readability, completed rounds and voluntary rematches. Automated tests can protect visible poses, ball readability and state transitions; they cannot certify Wii-level enjoyment. Treat human preference and observed play behavior as a separate outcome from recognition accuracy.

## Metrics and acceptance design

Retain absolute intent/negative contracts and paired no-regression checks. Report every previously approved labeled action that is lost or delayed; do not let gains on other actions offset it. Add intent-to-contact conversion conditioned on a real contact opportunity, duplicates per physical attempt, false actions per reviewed negative minute, longest playing-input outage, recoverability, full point/round completion and reset-state leakage.

Measure visible ball diameter/area, local contrast and overlay occlusion, rather than the current eight-lime-pixel smoke threshold. Measure racket lag, idle drift and correction jumps on actual render time. The new baseball assertion is a useful regression sensor, but its provisional 150 ms synthetic-input-to-scene-transform budget is not a certified physical-latency target or a population p95.

Keep statistical units honest. Resampling one gesture many times increases stress coverage, not independent sample size. Report per-action, per-session and per-participant outcomes; use participant/session-cluster resampling for uncertainty once those identities exist. Do not interpret the current pooled Wilson interval as accounting for correlated attempts or repeated holdout inspection.

Under an independent Bernoulli model, even **20/20 successes** have only about an **86.1% one-sided 95% lower bound**; **59/59** are needed for that bound to exceed 95%. Those calculations do not compensate for participant correlation, multiple subgroups or selection bias. Similarly, under a stationary Poisson assumption, zero false events in two reviewed minutes only gives an upper 95% rate near 1.50/minute; about 30 zero-event minutes are needed to bound it below 0.10/minute. These are design illustrations, not measured sports reliability. [NIST exact binomial guidance](https://itl.nist.gov/div898/software/dataplot/refman2/auxillar/exacbino.htm), [NIST constant-rate reliability bounds](https://itl.nist.gov/div898/handbook/apr/section4/apr451.htm).

Predeclare thresholds, sample units and maximum holdout inspections before tuning. Use a separate exploratory response map for threshold research. Severe darkness/occlusion should test safe suspension and recovery, rather than demand recognition of an invisible hand. Match quality claims to the actual evidence gathered.

## Reproduction and evidence

The stable-harness checks completed with 102/102 infrastructure tests, 280/280 application tests, all three isolated production builds, 13/13 rendered cases, five/five input contracts (each checked against approved and current modules), five/five known-bug mutations rejected, and three/three recorded-pixel pipeline smoke runs. The source checks still match all three approved identities. The initial combined browser/camera run timed out during boxing process shutdown after printing its successful behavioral assertions; that failed run remains preserved. A complete browser rerun without concurrent camera work passed all 13 cases. No failure was converted to a pass by editing its report.

The final complete gate replays **1,706 approved/candidate pairs across 25 sessions**, including six simulated 600-second detector soaks. It reports **BLOCKED: zero implementation/assertion failures and 17 missing-evidence items**: eight action-coverage items, three independent-holdout items, three negative-coverage items and three physical-device items. Fresh browser, camera and mutation evidence all bind successfully. This is not physical-device certification; the separate boxing CSS reproducibility issue also remains relevant before any future release. Nothing was published.

Run from `/Users/ariswerdlow/Downloads/My Website`, always choosing new output IDs:

```sh
npm run test:sports-lab
node scripts/sports-lab/cli.mjs contracts --out .artifacts/sports-lab/contracts-NEW
node scripts/sports-lab/cli.mjs explore --out .artifacts/sports-lab/surfaces-NEW
SPORTS_BROWSER_CHANNEL=chrome node scripts/sports-lab/cli.mjs mutations --out .artifacts/sports-lab/mutations-NEW
SPORTS_BROWSER_CHANNEL=chrome npm run sports:browser -- --out .artifacts/sports-lab/browser-NEW
node scripts/sports-lab/cli.mjs verify-approved-live --out .artifacts/sports-lab/live-NEW
```

Camera replay accepts `--fps native` by default and optional `--long-edge 640`; those choices are saved in `input-plan.json`. Production-camera runs remain instrumented desktop smoke evidence. Instrumented builds, raw footage and session data must stay out of published output.

For the complete replay gate, supply freshly generated `--browser`, `--camera`, `--mutations` and actual `--device` evidence to `sports:backtest`. Policy `sports-release-v2-known-bugs` adds the five mutation cases and the baseball visible-response check; recognition/device thresholds were not lowered. Missing evidence continues to block publication.

Artifact locations from this audit:

- `.artifacts/sports-lab/audit-2026-10-16/`: corpus inventory, current-context supplement, retained build logs and audit notes.
- `.artifacts/sports-lab/live-approved-audit-2026-10-16/live-approved.json`: 100-file public comparison.
- `.artifacts/sports-lab/contracts-audit-certified-2026-10-16/contracts.json`: five input contracts, checked against both source roots.
- `.artifacts/sports-lab/surfaces-audit-certified-2026-10-16/index.html`: interactive diagnostic map and underlying evidence.
- `.artifacts/sports-lab/recorder-audit-2026-10-16/recorder-smoke.json`: opt-in pixel recorder verification.
- `.artifacts/sports-lab/mutations-audit-certified-2026-10-16/mutations.json`: five clean controls and five rejected mutants, bound to the stable harness.
- `.artifacts/sports-lab/browser-audit-isolated-2026-10-16/browser.json`: complete passing rendered suite; the earlier shutdown-timeout run is retained in `browser-audit-certified-2026-10-16/`.
- `.artifacts/sports-lab/camera-audit-certified-2026-10-16/`: three private production-pipeline proxy runs with explicit nominal cadence and resolution settings.
- `.artifacts/sports-lab/audit-2026-10-16/counterexamples/index.json`: saved diagnostic sampling-phase probes, outside the acceptance corpus.
- `.artifacts/sports-lab/audit-2026-10-16/build-reproducibility.json`: exact rebuild comparisons and the boxing CSS declaration differences.
- `.artifacts/sports-lab/runs/audit-final-2026-10-16/index.html` and `report.json`: final 1,706-pair scorecard, preserved missing-evidence blockers and complete evidence bindings.

The next investment with the greatest expected benefit is **a small independently labeled raw-camera corpus plus real-controller continuous replay**. Mutation sensitivity, response surfaces and scheduling stress then make each recording valuable across many future revisions. Actual phone and optical measurements close the remaining hardware/physical-feel gap.
