# AR interaction audit — 2026-09-27

> Follow-up: [AR_DEEP_AUDIT_2026-09-28.md](./AR_DEEP_AUDIT_2026-09-28.md) supersedes the conclusions where later source and replay evidence is stronger. In particular, the Slicer `0:00` observation is now classified as an unexplained drain/feedback gap rather than proven permanent non-completion, and ASL coverage now includes all 64 recorded landmark captures rather than only the 37-capture fixture.

## Coverage boundary

This audit exercised every public product shell listed in the portfolio: Jiku Tennis, Jiku Fitness, Form: Pickleball Coach, AR Baseball, AR Slicer, ASL Hero, and Orbitap. Bio-Tactical Edge is a case study without a public app and is therefore outside the live interaction matrix.

The live browser did **not** provide a physical camera or known-good raw camera recording. Live findings below cover menu, consent, unavailable-camera, blank-frame, no-detection, timeout, retry, abandon, reload, end-state, and accessibility behavior. They do not prove real swing, pose, hand, or ball recognition.

Additional evidence is labeled separately:

- **Recorded landmarks:** 37 previously harvested human pose/hand landmark sequences for ASL Hero. These are camera-derived human captures, not raw pixels and not browser camera-permission coverage.
- **Seeded properties:** pure state/physics/RNG checks against the local AR Tennis, Form, and Orbitap source trees.
- **Unit suites:** existing local tests. A green unit suite is not camera coverage.

## Interaction-by-interaction coverage

| Product | Interactions exercised | Result | Evidence and remaining gap |
|---|---|---|---|
| Jiku Fitness | Dojo menu → Boxing → Body Scan → pain prompt → Quick Scan modal → full five-move countdown → results → Review Digital Twin | **Failed safely in Boxing; failed unsafely in Body Scan** | Live unavailable-camera path. No physical-camera boxing or scan was performed. |
| Jiku Tennis | Main menu → Play vs Rook → calibration → 15-second fallback → default profile → match → help | **Failed** after fallback match became unresponsive | Live unavailable-camera path. Pass & Play, Gauntlet, Shop, Spin, real swing, and completed match remain unverified. |
| Form: Pickleball Coach | Full onboarding → Pickleball → consent → Continue → Start Session 0/Record → reload; attempted Court Cam after consent | **Failed**: post-consent controls became inert; reload hung during pose-engine load | Live unavailable-camera path. Court Cam, Wall Target, Dual Phone, scoring, Tennis mode, and real footage analysis remain unverified because the renderer stopped responding. |
| AR Baseball | Main menu → Play Ball → Home Run Derby → Practice → camera setup for each | **Failed**: all three modes remain indefinitely at `STARTING CAMERA` | Live unavailable-camera path. No swing, contact, scoring, inning completion, or restart with real/synthetic camera was reached. |
| AR Slicer | Classic → blank-frame warning → restart → quit → Zen → full 60-second zero-input round → reload | **Failed**: restart did not recover; warning leaked to menu; timer stuck at 0:00 | Live blank-frame path. Rush, leaderboard, actual hand slicing, and sustained real-camera play remain unverified. |
| ASL Hero | Lesson load → HELLO → Tap to Record → countdown → empty capture → Try Again state | **Recovered, with misleading error copy** | Live blank/unavailable-camera path plus 37 recorded landmark replays. No raw-video playback or unseen-user accuracy test. |
| Orbitap | Menu → play → tap → death → Game Over → Try Again → no-input death → reload → Skins → equip | **Core loop worked; progression rule failed** | Live no-camera app plus seeded RNG properties. Daily Course and share/challenge handoff were not completed. |

## Human-behavior failure matrix

| Human behavior / environmental failure | Expected product behavior | Observed products that pass | Reproducible failures |
|---|---|---|---|
| Camera unavailable or permission cannot yield frames | Explain the cause, preserve navigation, offer retry/back/non-camera alternative | ASL Hero returns to a retry state; AR Slicer detects blank frames | AR Baseball has no timeout/retry/back in all modes; Form controls go inert; Jiku Tennis requires a 15-second wait before fallback |
| Camera stream exists but frames are blank | Do not score/reward; stop or degrade explicitly | AR Slicer surfaces a blank-frame warning | Jiku Body Scan fabricates health scores and XP; AR Slicer starts fruit/timer and cannot recover |
| No body or hand is detected | Keep outcome unknown; give positioning guidance; do not claim measurement | ASL Hero rejects the attempt and preserves 5 hearts | Jiku Body Scan reports 50–55% biometrics and updates the Digital Twin despite 0% move metrics |
| User waits through the advertised duration | Reach an explicit result, retry, or failure state | Jiku Body Scan reaches a result (but the result is invalid) | AR Slicer Zen remains at 0:00 with no result; AR Baseball remains in `STARTING CAMERA` |
| User retries | Retry must visibly restart readiness and clear stale errors | Orbitap Try Again restarts a run; ASL Hero exposes Try Again | AR Slicer restart does not clear blank-frame state; Form Start/Record controls have no effect |
| User abandons or returns to menu | Dispose camera/model work and clear session-only errors | Orbitap reload returns to menu | AR Slicer blank-camera warning persists over the menu; Form pose-engine load makes the renderer unavailable after reload |
| User is impatient and taps alternate modes | Controls remain responsive and communicate state | AR Baseball mode buttons consistently enter their mode-specific HUD before the shared failure | Form mode switching cannot complete after model initialization; Jiku Tennis help interaction coincides with a persistent renderer stall |
| Keyboard/screen-reader user encounters dialogs | Every control has a name; modal background is inert | Named controls in AR Baseball and most main menus | Unnamed close/action controls in Jiku Body Scan, ASL Hero, and Orbitap; Form onboarding exposes background controls in the accessibility tree |
| Deterministic replay/backtest repeats the same input | Same bounded output, with a logged seed on failure | ASL 37/37 outcomes stable; Form state machine; Orbitap RNG | AR Tennis trajectory exceeds `maxTime`; AR Tennis match fuzz test times out |

## Reproducible defect register

### Critical

#### AR-001 — Jiku Body Scan invents biometric results and rewards with no detected body

1. Open Jiku Fitness and choose Body Scan.
2. Start Quick Scan without a visible/detected body.
3. Observe `SEARCHING FOR BODY...` and 0% move metrics through the full scan.
4. Wait for completion.

Observed: the product awards `+50 XP`, reports `50% FASCIA HEALTH`, `GAIT 50%`, `POSTURE 50%`, `DISSOCIATION 50%`, `HIP 50%`, and `BREATH 55%`, then says the Digital Twin was updated.

Expected: an explicit insufficient-data result, no health percentages, no XP, and no Digital Twin mutation.

Coverage: live unavailable/blank-camera browser path only. No real body scan occurred.

### High

#### AR-002 — AR Baseball has no recovery from camera startup failure in any game mode

Play Ball, Home Run Derby, and Practice each remain at `STARTING CAMERA`, 0%, with `COMPLETE THE QUICK T-POSE SETUP`. After more than 15 seconds there is no timeout, retry, cancel, back action, diagnostic reason, or non-camera fallback. The settings control produced no visible recovery.

Coverage: live unavailable-camera browser path; no real swing.

#### AR-003 — Form becomes non-interactive after camera consent / pose-engine initialization

After onboarding and the in-context camera disclosure, Continue returns to the record view. `Start Session 0` and the navigation `Record` control then produce no visible state change or failure message. After reload, the page shows `Loading pose engine…`; subsequent input and read operations time out. The stall reproduced both after consent and after a clean reload/model load.

Coverage: live unavailable-camera browser path. This does not establish whether a supported phone with a real camera also stalls.

#### AR-004 — AR Slicer Zen does not complete when its timer reaches zero

Start Zen with blank frames and allow the full 60-second countdown to run. At `0:00`, the game remains active for at least four additional seconds with no score/result screen, completion action, or automatic return. Reload later shows daily progress `1/2 rounds`, so internal progress advanced without a visible completion state.

Coverage: live blank-frame, zero-input path.

#### AR-005 — AR Slicer camera restart is ineffective and stale failure state leaks across navigation

Classic correctly reports `CAMERA IS SENDING BLANK FRAMES. TAP TO RESTART IT.` Clicking the recovery control does not clear or replace the warning. Quitting to the menu leaves the camera warning over the menu. Console output also reports the vision worker falling back to the main thread because `ModuleFactory` is not set.

Coverage: live blank-frame path; no claim that physical-camera recovery was tested.

#### AR-006 — Jiku Tennis renderer becomes unresponsive in the fallback match path

With no player detected, calibration reaches the 15-second `SKIP — USE DEFAULT PROFILE` fallback. The match opens with `SEARCHING FOR PLAYERS...` / `CAN'T SEE YOU`. Opening in-match help is followed by persistent tab/renderer timeouts. A prior active-camera audit showed the same class of unresponsiveness.

Coverage: live unavailable-camera/fallback path. Real movement and match completion are unverified.

### Medium

#### AR-007 — AR Tennis trajectory prediction can return after its declared deadline

The added seeded property backtest (`0x51f15e`) finds case 1767 where `predictAtZ(..., maxTime=4)` returns `time=4.0052916868423845`. The loop checks `elapsed < maxTime` before integrating a full step, then returns an intersection beyond the caller's deadline.

This is deterministic. The full counterexample is emitted by `npm run test:ar-properties`.

#### AR-008 — AR Tennis randomized match property test is not bounded in its current test budget

The existing suite passes 35 tests and times out one test: `fuzz: bounded state over random matches > never exceeds sane bounds and always terminates`. It runs 150 full matches with a 15-second test deadline and does not finish. The suite reports the initial seed in source but the timeout occurs before a counterexample is emitted.

This may be a performance-only test-design failure or an expensive state path; it is not evidence of an infinite live match by itself.

#### AR-009 — Orbitap score-gated skin can be equipped before its milestone

At score 0, Skins describes Neon Classic as `Reach Score 5` but presents an enabled `EQUIP` button. Selecting it changes the skin to `EQUIPPED` while the score remains 0.

#### AR-010 — ASL Hero misclassifies an ordinary no-hand attempt as a system failure

An empty/black capture correctly does not pass HELLO and offers Try Again, but the heading is `System Error` while the explanation is `Show your signing hand to the camera and try again.` A missing hand is an expected user/input state, not a system error; the copy obscures whether the camera/model failed.

Coverage: live blank/unavailable-camera path.

#### AR-011 — Form onboarding does not isolate the modal from background controls

During onboarding, the underlying app buttons remain present in the accessibility tree. The modal therefore does not provide a reliable inert/focus-trapped interaction surface for keyboard and screen-reader users.

#### AR-012 — Form’s Vitest suite cannot start workers under the current Node 24 environment

The focused fixture/replay/state-machine run starts Vitest 4.1.8 but its fork workers time out before importing tests. Retrying a single file with one threads worker fails the same way. This is a reproducible test-infrastructure/compatibility defect, not a product-runtime defect. The standalone property runner bypasses the pool and successfully exercises 160,000 rally state transitions.

### Low / accessibility

#### AR-013 — Icon-only controls have no accessible names

Reproduced on the Jiku Quick Scan close control, the ASL Hero lesson close/back control, and Orbitap's primary play and Skins close controls. They are exposed as unnamed buttons.

#### AR-014 — Orbitap initially served inconsistent document metadata during the session

The first load exposed the document title `arcade-game-`; after reload it became `Orbitap`. The in-game brand remained ORBITAP. This suggests a stale shell/service-worker or deployment metadata mismatch. Because reload corrected it, treat this as a cache/deployment consistency issue rather than a stable current title defect.

## Backtests added in this audit

### `npm run test:ar-properties`

- AR Tennis: 2,000 plausible randomized trajectories; finite outputs, target-plane exactness, deadline, bounce, and time invariants.
- Form: 1,000 deterministic event traces / 160,000 state-machine ticks; valid states, monotonic completion, bounded confidence, event counts, and timeout termination.
- Orbitap: 10,000 seeds / 640,000 RNG values plus a 366-day leap-year sweep; determinism, range, reset, nonzero daily seeds, and collision checks.

Result: Form and Orbitap pass. AR Tennis fails one deadline case, intentionally leaving the command nonzero until the source defect is fixed.

### `npm run test:asl-recorded`

Replays 37 recorded human landmark sequences covering HELLO, BOY, NAME, HOME, MOTHER, THANK YOU, YES, and NO. All 37 reproduce their historical outcomes: 12 passes, 25 failures, 0 changed outcomes.

This is a regression-stability check only. The fixture has no independent ground-truth label, so `12/37` must **not** be presented as accuracy. It also does not cover raw video decoding, MediaPipe landmark production, camera permissions, lighting, device variation, or unseen users.

## Existing suites run

| Product | Result |
|---|---|
| AR Baseball | 4 files, 17 tests passed |
| AR Tennis | 5 files passed, 1 failed; 35 tests passed, 1 randomized scoring test timed out |
| Form | Vitest worker startup failure under Node 24; no focused Vitest cases executed in this run |
| Jiku Fitness | No local automated test script |
| AR Slicer | No accessible local source checkout found for source-level tests |
| ASL Hero | 37 recorded landmark captures replayed with 0 outcome changes |
| Orbitap | No local test script; new external seeded property runner passes |

## Camera coverage that is still required

No app should be labeled fully camera-validated from this audit. The next evidence tier needs, per camera product:

1. A known-good raw-video fixture fed through browser camera emulation, proving advancing video frames and the actual MediaPipe/model path.
2. At least one real iPhone Safari and one midrange Android Chrome session, with permission denied → retry → granted.
3. Positive and negative human examples with independent ground truth, not labels copied from the current model.
4. Background/foreground, rotation, camera interruption, low-light, occlusion, and 10-minute thermal/performance runs.
5. A visible end-to-end assertion: input frames → detection → core action → score/feedback → completion → restart.

Until those pass, portfolio verification labels should distinguish **production shell**, **unavailable-camera recovery**, **recorded-landmark replay**, **synthetic/raw-video replay**, and **physical-device camera** rather than collapsing them into “camera validated.”
