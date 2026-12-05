# Better autonomous sports backtesting — October 16, 2026

> This planning document predates the subsequent implementation work. See the [completed audit and implementation record](../docs/SPORTS_BACKTEST_AUDIT_2026-10-16.md) for current capabilities, measurements and remaining work. Preserve this proposal as historical context; do not assume every item below has been implemented.

## Objective

Catch substantially more of the problems the user currently finds by playing: a guard adjustment scored as a punch, a good punch missed, a serve beginning before readiness, a racket that jitters despite smooth input, or a bat that eventually follows the right path but visibly starts late. Protect the October 15 phone-approved baseline throughout.

This is a proposed implementation plan, informed by an inspection of the existing lab. The new systems below have **not** been built or run. Existing evidence remains valid for its stated scope. No production gameplay change is proposed merely to make a new benchmark green.

## Highest-value discovery: align tests with the live game

A large replay count cannot compensate for exercising a narrower path than the actual controller. The current adapters import real game modules, but omit important integration behavior:

| Existing path | Confirmed gap | Better test |
| --- | --- | --- |
| `lib/adapters.mjs`, baseball | Calls `readGrip` without the live controller's cached prior torso or `worldLandmarks`; forward-depth recognition and shoulder occlusion are incompletely represented. | Replay through the actual controller, including cached state, world-depth input, tracking readiness, animation and pitch. A shared runtime input-step function is a possible later refactor, with strict parity tests first. |
| `lib/adapters.mjs`, tennis | Requires wrist, elbow and shoulder at confidence .45, uses an old 180 ms input cutoff, and does not exercise all live tracking/coasting logic. Live play accepts the playing wrist and shoulder at .35, treats the elbow as optional, and uses a 280 ms input-freshness window with 650 ms loss grace. | Check adapter/runtime parity before relying on the adapter for recall or recovery claims. Reproduce partial elbow occlusion through the real controller. |
| `lib/adapters.mjs`, boxing | Consumes a token as soon as intent is detected. It does not model actual mitt timing, swept contact, visibility gates, raw-versus-smoothed wiring or target consumption. | Replay the same measured pose through the live app's publication path and full target resolver; compare intent and actual score separately. |
| `lib/adapters.mjs`, global replay | Replaces old input with null after 180 ms for every sport. | Use the actual sport's input lifecycle, preserving source/arrival/render clocks independently. |
| `browser/camera-video.mjs` | Converts every input to 448-pixel width and 15 fps; this can discard the few frames that contain a fast punch. | Preserve native cadence first, then explicitly test 60/30/15/10 Hz as separate, labeled experiments. Distinguish playback frame rate from inference-result rate. |
| `browser/camera-video.mjs` | Camera smoke passes if there are no page errors and **any** pose frame exists. “Tracked” means non-null landmarks, not a recognized action or usable playing hand. | Require reviewed action/negative windows, usable-joint coverage, actual event/contact assertions and bounded recovery; retain a separate low-bar pipeline smoke test. |
| `browser-continuity.mjs` | Bat continuity is measured partly against animation age. A slow-starting animation can remain smooth in that clock. | Also measure movement against source video time and real render timestamps, especially first visible response. |
| `browser-ball-visibility.mjs` | Eight lime pixels can pass the ball check. | Measure visible ball area, readable size, contrast and overlay occlusion, not merely a few surviving pixels. |
| `lib/metrics.mjs` | Tracking coverage is based on nose and shoulders rather than each sport's required playing input. | Add sport-specific usable-input and outage-duration metrics, with unknown intervals kept separate. |

Changing these test paths may change measured results even when the game is unchanged. Version the harness, rerun the approved build first, preserve old reports, and distinguish a newly detected existing defect from a regression caused by a candidate.

## 1. Build a reusable player recording, not another one-off screen clip

One deliberate capture session can supply many later autonomous tests. In a private lab mode, collect a synchronized evidence bundle:

- Original camera pixels before AR overlays, with native frame cadence and camera dimensions.
- Original normalized and world landmarks, confidence, chosen hand and frame sequence IDs.
- Source-frame identity, submission time, inference start/end, result arrival, gesture decision, contact/scoring and render-frame identity.
- Camera matrices, viewport, mirror/crop mapping, quality tier, pipeline/delegate, game phase, ball/pitch state and random seed.
- The rendered result and audio/feedback events, linked to the same monotonic session timeline.

Keep raw video optional and explicit, local by default, with a bounded recording buffer. Recording can add load; compare recording-on versus recording-off and use sparse/ring-buffer telemetry when measuring performance. Never put private footage in production build output.

Annotate the visible action before seeing the detector's decisions: onset, meaningful extension/contact phase, recovery and intentional non-actions. Record uncertain/obscured motion as unscorable. Preserve annotation uncertainty rather than pretending every onset is known to the millisecond. A second model can flag disagreements for review; its estimates are not ground truth.

**Reusable corpus:** ordinary successful play, known failures, and near-misses. Keep an exposed development/regression set and independent held-out players/sessions. Split by person/session/source, not by adjacent frames. The user's approval is a valuable release-level reference, but it is not a frame-by-frame label file.

## 2. Run every recording through two complementary replay rigs

**Landmark replay through real controllers.** Inject the recorded observations at the producer boundary, without replacing detector decisions or forcing contact. Let the real tracking gate, controller, animation, collision and score run. This isolates gameplay logic from the vision model and enables deterministic fault injection.

**Pixel replay through actual vision.** Feed original video through camera capture, worker/inline inference and the real renderer. Retain the current fake-camera approach in Chromium, improve cadence handling, and test the released static bundle separately from the private instrumented build. A canvas-derived stream can also deliver composited/generated input to a supported browser; validate support and mark it as an injected stream, not a physical camera. [Chrome's MediaStream capture documentation](https://developer.chrome.com/blog/capture-stream/).

For a fixed recording, baseline and candidate receive the same input, start state and random seed. If landmark replay changes but model output does not, investigate controller logic. If pixel replay changes while fixed-landmark replay does not, investigate inference, crop, timing or capture. Save a synchronized filmstrip showing the source person, approved game, candidate game and event timeline for every disagreement.

A production bundle may omit development globals. Final exact-artifact checks should use visible UI, image analysis and external browser telemetry; diagnostic instrumented builds must be identified as different bytes. Never publish the instrumented build.

## 3. A virtual player that plays whole matches

Build a closed-loop player policy that observes the real ball/target and chooses when to move. Drive the actual controller with plausible recorded motion primitives or an articulated kinematic model. Use reaction delay, timing error, reach limits, handedness and recovery behavior; do not give it instant perfect contact.

Run distinct policies: comfortable beginner, hesitant player, quick puncher, short-range mover, left-hander, player who adjusts guard frequently, and a player who intermittently loses tracking. Include intentional waiting and refusal to serve. Play full points, games, rounds, rematches and menu returns—not only individual gestures with freshly reset detectors.

Measure point/round completion, recognized attempts, recovery opportunities, duplicate scoring, unexpectedly stalled rallies, and state leakage after resets. Win rate is secondary: a bot that wins because every movement auto-hits exposes a defect.

Closed-loop inputs can diverge once baseline and candidate outcomes differ. Use the same policy and random seeds and report paired session outcomes, but do not claim they saw identical trajectories. Fixed-input differential replay remains a separate test. This rig tests game behavior; it does not validate camera recognition of real humans.

## 4. Search for the smallest movement that breaks it

Use constrained adversarial search around approved gestures and observed negatives. Change amplitude, extension speed, elbow opening, depth, shoulder motion, confidence, dropout timing and frame phase. Minimize distance from the original plausible movement while seeking a missed intended action, false action, duplicate score or visible stall.

Constrain the search with limb lengths, joint limits, continuous motion and reasonable speeds. Arbitrary independent joint noise can produce impossible bodies and misleading failures. Generated motion is labeled synthetic; review whether a discovered counterexample resembles a feasible movement before making it a mandatory quality requirement.

When a failure is found, automatically shorten the clip and remove unnecessary perturbations until a minimal reproducible case remains. Save the source, seed, transformations, full event trace and a short video. The useful outcome is an understandable counterexample, not merely a large count of random runs.

## 5. Map the playable region instead of testing a single ideal gesture

For each gesture, create a response surface over amplitude versus speed, repeated at multiple inference rates and camera/render phase offsets. Overlay successful intentional actions, rejected actions, false triggers and latency. Compare baseline/candidate surfaces to expose a new hole or an unstable threshold boundary.

Examples:

- Boxing: short versus full extension, lateral versus forward punches, relaxed versus high guard, elbow visibility and return speed.
- Tennis: settle duration, lift height, toss hold, downstroke pace, lateral preparation, opponent readiness and time since the previous stroke.
- Baseball: swing amplitude, lateral versus depth motion, loaded stance, sensor age and swing timing relative to pitch arrival.

Do not widen every threshold to fill the map: recognition must improve while guard/preparation negatives remain rejected. Separate valid variation from physically ambiguous motion. Averages must not hide a lost individual approved action or a poor subgroup.

## 6. Reproduce real scheduling failures

Sweep camera-to-render phase, not just nominal fps. A short punch may land entirely between two samples even when mean inference rate looks acceptable. Test regular and bursty cadence, duplicated frames, an old result arriving late, long inference tails, one missed apex frame, and recovery immediately before the next action.

Inject delays at specific boundaries: capture, worker transfer, inference, callback delivery, UI reconciliation and render. Preserve strict source sequence IDs and monotonic timestamps; reject obsolete/out-of-order results before feeding a VIDEO-mode model. Never turn duplicate render callbacks into new sensor input.

Record actual traces from failures and replay their scheduling pattern. Google documents that MediaPipe's web detection calls are synchronous; worker and inline modes therefore need separate performance coverage. [MediaPipe web guide](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js).

Stress permission denial, delayed permission, camera interruption/restart, background/foreground, orientation change, resize, repeated rematch and model startup failure. Distinguish intentional suspension from an unexplained stall. Every scenario needs a recovery expectation as well as a failure expectation.

## 7. Measure visible latency and stability

Build an event timeline rather than a single “latency” number:

`observed motion → usable model result → gesture intent → visible character/racket response → contact → score/audio/feedback`

Report first visible response separately from time to animation apex or successful contact. A game can recognize an action quickly and still animate it late. For baseball, measure the first sustained movement of the actual rendered bat/arms. For tennis, measure wrist-to-grip lag, idle drift and the size/duration of corrections. For boxing, measure extension-to-mitt response and recovery-to-next-valid-punch time.

Use scene transforms plus video tracking, calibrated object masks and rendered-frame IDs. Measure correction jumps and acceleration against **wall-clock render time**, conditioned on motion phase; do not penalize every legitimate fast reversal as jitter. Compare against the approved build and preserve raw traces.

`requestVideoFrameCallback` supplies useful frame/composition metadata; capture timing availability varies. Log which timestamp is actually present and distinguish capture, presentation and submission clocks. Do not call submission time sensor exposure time. Browser callbacks or a submitted WebGL frame do not prove when photons reached the display. [Frame callback metadata](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback).

A true physical motion-to-display measurement needs an external reference: for example a high-speed view containing both a visible motion marker and the phone screen. Automated source-video tests can establish source-frame-to-response latency, with decoding/virtual-camera costs labeled, but cannot silently become physical latency measurements.

## 8. Prove the tests detect known bad versions

Run mutation tests in disposable copies of the approved source. Reintroduce one known failure at a time and require the relevant checks to fail:

| Deliberate mutation | Test that must reject it |
| --- | --- |
| Raw wrists mixed with delayed shoulders/elbows | Full input-publication replay with guard/sway negatives and positive punches |
| Lower punch threshold enough for guard adjustment to fire | Negative gesture corpus and response-surface false-trigger checks |
| A token can score a second target | One-extension/two-target scenario |
| Opponent serves solely because tracking is present | Long idle/preparation interval before receive-readiness signal |
| Generic lateral stroke launches a tennis serve | Preparation-only serve negative |
| Restore slow initial bat animation while preserving contact | Source-onset-to-visible-response metric |
| Ignore world-depth input | Reviewed depth-driven baseball swings |
| Always start orbit/recording after a won point | Repeated-point camera stability and resource/long-task checks |
| Serve stale HTML or update the wrong baseball project | Both-alias exact-file verification and clean-browser load |

If a known old bug survives, that identifies missing coverage. Fix the test rig before claiming the suite protects against that bug. Keep mutations out of production and out of the frozen checkpoint.

## 9. Reuse natural footage under controlled changes

Create variants of real, visible actions: moderate brightness/contrast changes, compression, blur, cropping, camera shake, distance/framing and background distractors. Re-run the actual vision model rather than assuming the original landmarks remain correct after image changes.

Use gradual levels to find the failure boundary. Keep mild, visibility-preserving changes as acceptance candidates; severe dark/occluded footage is diagnostic. Expect safe suspension/recovery when evidence disappears, not successful recognition of invisible hands.

For landmark-space transformations, normalized coordinates, world coordinates, joint labels, handedness, camera geometry and expected outcomes must remain consistent. Current perturbations mostly change normalized landmarks; that becomes inadequate when testing depth and cached-body behavior. Mirror symmetry is useful, but only with correctly transformed anatomy and camera mapping. Slowing a swing changes its intent evidence, so time warping is not an unconditional invariance test.

A rendered articulated human can extend the geometry/framing matrix with exact motion labels. It remains synthetic, may be out of distribution for the pose model, and cannot substitute for held-out real people. Use it after reusable real recordings and runtime parity, not as the first investment.

## 10. Put a real phone in an automated optical replay loop

A practical, creative second stage: play a repeatable full-body recording on a monitor and point a fixed phone camera at it while the game runs on that phone. Automation can replay positive gestures and guard/preparation negatives repeatedly without asking a person to act each time.

This exercises a real phone camera, Safari, GPU, model execution and sustained device load. It requires initial physical setup and a usable device-control/capture path; none is assumed available in this chat. First validate that the displayed actor tracks plausibly. Screen refresh, moiré, glare, scale and exposure can introduce artifacts, so label this **optical replay**, not natural-person acceptance.

Run approved and candidate builds on the same phone in alternating order, with matched settings and cooldown conditions. Record real camera-result cadence, render-frame gaps, input age and changes over a sustained session. Separate cold/warm caches and recording-on/off. Desktop CPU throttling and a simulated ten-minute detector loop are useful fault models, not thermal measurements.

Playwright emulates viewport/device settings and its WebKit build is not branded Safari. Cross-browser desktop coverage is valuable, but actual iOS behavior still needs an accessible real device. [Playwright emulation](https://playwright.dev/docs/emulation), [Playwright browser support](https://playwright.dev/docs/browsers).

## 11. Test what the player can actually see and hear

Create a small perceptual regression scorecard: ball/racket visibility and contrast, ball occluded by overlays, hand-to-racket alignment, floating feet or disconnected limbs, bat direction, opponent/court scale, abrupt camera motion, feedback delay and UI overlap in portrait/landscape.

Use tolerant object masks and semantic regions rather than raw full-screen pixel equality, which is brittle under antialiasing and live video backgrounds. Keep a few approved reference scenes and short synchronized clips. Measure audio-event timing separately from listener preference and physical speaker latency. Inspect suspicious differences manually; a visual score should not automatically authorize an art change against the approved feel.

Also test deployment state: a returning browser with an existing service worker, old HTML plus new hashed assets, interrupted update, cold cache and both baseball aliases. The wrong-version incident belongs in the regression suite, not just the handoff.

## Sport-specific minimum scenario matrix

| Sport | Must accept | Must reject / wait | Continuity and state |
| --- | --- | --- | --- |
| Boxing | Left/right straight, depth jab, hook/uppercut, comfortable short punch with arm drive, valid quick combinations | Guard holding/readjusting; body sway with hands stationary; retract/reload; noisy depth alone; one token hitting multiple mitts | Elbow blur; fast punch at different sample phases; partial return versus genuine rearm; defense-to-counter; round/menu transitions |
| Tennis | Explicit toss and downstroke; forehand/backhand; raised receive readiness | Lateral preparation; calibration lift; prior-point follow-through; idle; a raised hand carried into the next point; AI serve before readiness | Optional elbow/off-shoulder loss; brief versus sustained wrist loss; ball stays visible; no catch-up jump; long point chains and rematches |
| Baseball | Either hand; lateral/depth swing; paired/one-hand continuity; appropriate pitch timing | Backswing, stance adjustment, torso sway, return/reload, duplicate frame, stale result | Prompt visible onset; connected hands/barrel; continuous contact/follow-through; wrist-source switch; shoulder cache; tracking recovery; both production aliases |

## Recommended build order and deliverables

1. **Test-path parity and honest scope.** Add adapter-versus-runtime comparisons; fix stale integration assumptions in the lab. Parameterize pixel replay cadence and strengthen pass criteria. Output a parity report and reproducible current-baseline results.
2. **Synchronized corpus plus paired replay.** Extend the private recorder, label a compact positive/negative library and replay through actual controllers and vision. Output a source/candidate filmstrip and separate intent/contact/visible-response metrics.
3. **Known-bug mutation suite.** Establish that the new tests reject the failures already experienced. Output a mutation detection matrix, including survivors that expose missing coverage.
4. **Timing/adversarial/closed-loop tests.** Search plausible near-boundary movements, replay scheduling failures and run full-match virtual players. Output minimized failure clips and per-gesture response surfaces.
5. **Cross-browser and accessible-phone runs.** Add WebKit/inline fallback checks, then optical replay and short natural-device confirmation where hardware is available. Output labeled device evidence, never relabeled desktop metrics.

The first three steps are the best return on effort and can be developed without changing the approved gameplay. The final step requires access to suitable hardware; original-video quality and annotation are the main evidence inputs that cannot be invented from an obscured screen recording.

Every report should show distinct counts for independent natural sessions, unique people, annotated actions/negative minutes, synthetic cases, perturbations, rendered scenarios and actual device runs. Report per-gesture/per-session regressions and confidence intervals, not a single reassuring total. Establish new numerical latency/visibility budgets against the approved reference with justified margins; do not present proposed targets as measurements or lower existing policy thresholds to erase failures.

## Proposed workspace structure

Extend the existing lab rather than maintaining a competing test system. Candidate additions, not existing commands:

- `scripts/sports-lab/lib/runtime-parity.mjs`: controller/adapter comparison.
- `scripts/sports-lab/browser/session-replay.mjs`: timestamped observations through the real controller and simulation.
- `scripts/sports-lab/browser/paired-replay.mjs`: approved-versus-candidate artifacts.
- `scripts/sports-lab/lib/mutation.mjs`: isolated old-bug probes.
- `scripts/sports-lab/lib/search.mjs`: constrained search and failure minimization.
- `scripts/sports-lab/lib/perceptual-metrics.mjs`: visible onset, drift, occlusion and correction measures.
- Private corpus manifests linking pixels, observations, labels and timing; no video in public outputs.

Keep the current approved snapshot immutable. Do not change live gameplay while constructing these tools. A failure against the unchanged approved baseline is a finding to understand, not permission to replace the version the user likes.
