# AR Portfolio Release Hardening — 2026-09-29

> **Superseded:** This was an in-progress ledger. Form, Tennis, Slicer recovery, all seven deployments, the Baseball rules repairs, and the portfolio release gate have since been completed. Use [AR_EXECUTION_STATUS_2026-09-29.md](./AR_EXECUTION_STATUS_2026-09-29.md) as the authoritative current status and [AR_PHYSICAL_ACCEPTANCE_MATRIX_2026-09-29.md](./AR_PHYSICAL_ACCEPTANCE_MATRIX_2026-09-29.md) for the remaining device evidence.

This is the execution ledger following the browser audit, deep audit, and first Baseball video pass. It separates source-corrected defects from deployed/device-verified behavior. A source fix is not marked shipped until the production deployment and physical-camera acceptance run both pass.

## Release principle

The portfolio release bar is not “the happy path looks good.” Every app must:

1. refuse to invent results when sensing fails;
2. always expose a bounded recovery path;
3. preserve deterministic scoring and unlock rules;
4. complete, quit, restart, and start a second session cleanly;
5. remain understandable during tracking loss, loading, and drain phases;
6. stay responsive through a 10-minute mobile session;
7. expose every interactive control to keyboard and assistive technology;
8. distinguish measured facts, estimates, and unavailable data.

## Corrected in source during this pass

### Jiku Fitness — Quick Scan data integrity

Maintained source: `../wip/posture-app/assets/web-build/src/components/QuickScan.tsx`

- Empty arrays can no longer become 50/55-class health results.
- Each scan phase has a minimum valid-sample contract.
- Required landmarks must be finite and sufficiently visible before a frame is measured.
- Invented fallback body dimensions were removed.
- Camera denial/start failure has an explicit message and retry.
- Scan cannot start until a usable body is detected.
- Tracking loss is announced during a movement.
- Insufficient scans report exactly which movements need recapture.
- Insufficient scans create no score, XP claim, calibration, history entry, or Digital Twin mutation.
- Successful output is labeled `Movement Score` rather than `Fascia Health`.
- The icon-only close control now has an accessible name.

Regression coverage: `src/quickscan/scanQuality.test.mjs` checks zero-data rejection, all-movement sufficiency, and malformed/hidden landmark rejection.

Verification:

- 18/18 Jiku rules tests passed.
- Production Vite build passed.
- Targeted lint still reports pre-existing issues in `QuickScan.tsx` and the wider app.
- The repository-wide TypeScript gate remains red from a large pre-existing backlog across App, Boxing, avatar, chart, storage, and other modules. The new Quick Scan-specific numeric error found by that gate was corrected.

Repository risk: `assets/web-build/` is ignored by the parent `posture-app` repository even though it is the maintained deploy source. It needs to become a tracked standalone repository or a tracked package before this fix can have a reliable release history.

### Jiku Tennis — bounded trajectory prediction

Source: `../ARTennisGame/src/game/ballPrediction.ts`

- The last physics integration step is shortened to the remaining deadline.
- Returned intersections can no longer occur after `maxTime`.
- Non-positive timestep/deadline inputs return safely instead of risking a loop.

Verification:

- Focused prediction suite: 5/5 passed.
- Portfolio property suite: 2,000/2,000 Tennis trajectories passed all eight properties.
- `npm run test:ar-properties` is now green; its former intentional Tennis failure is resolved.

### Orbitap — milestone unlock integrity

Source: `../arcade_game/src/store/useGameStore.ts`

- Score-5 Neon Classic no longer starts unlocked.
- Persisted unlock data is sanitized against the player’s actual high score.
- Unknown/corrupt skin IDs are discarded.
- A persisted equipped skin is repaired to the always-available Cat skin if it is not eligible.
- Locked skins remain impossible to equip through the store API.
- Milestones still unlock at their exact final high scores.
- The Skins close button now has an accessible name.

Verification:

- Production TypeScript/Vite/PWA build passed.
- Direct real-store regression passed: stale score-zero unlock repaired, locked equip rejected, score-five unlock accepted.

### ASL Hero — honest retry semantics

Source: `../ASL/asl-system/asl-web/src/app/lesson/page.tsx`

- Missing hands and too-short motion are now normal retry states, not `System Error`.
- Those capture failures do not consume a heart.
- They no longer trigger the punitive error vibration/tone or camera shake.
- Model/server failure remains separately labeled `System Error`.
- The lesson exit control now has an accessible name.

Verification:

- 205/205 gesture cases passed.
- Full stress matrix passed.
- 38/38 server inference checks passed.
- All final decision guards passed.
- Next.js 16 production build and TypeScript phase passed.

### Form — BallTracker and detector startup contracts

Sources:

- `../pickleball-app/backend/ml/ball_tracking.py`
- `../pickleball-app/backend/ml/detector.py`
- `../pickleball-app/backend/ml/yolo_pipeline.py`
- `../pickleball-app/backend/measure_serve.py`
- `../pickleball-app/backend/calibrate.py`

- `BallTracker(dt=...)` and `BallTracker(max_coast=...)` are supported again.
- Invalid time steps and coast budgets fail explicitly.
- Frame-edge ROI filtering is applied only when real frame dimensions are supplied; arbitrary-coordinate synthetic integrations work again.
- Production callers now pass their true frame dimensions.
- RF-DETR’s legacy `detections_to_ball` contract is restored.
- RF-DETR ball mapping uses the actual COCO sports-ball class (`32`), not the wrong default (`37`).
- `auto` once again means the documented fast YOLO backend; RF-DETR remains explicit opt-in.
- YOLO model construction is lazy, preventing service/session initialization from loading two heavyweight models before the first frame.

Verification:

- Focused tracker/mapping regressions: 4/4 passed.
- Detector startup/default regressions: 3/3 passed in 1.25 seconds.
- Full metric-engine file: 52/52 passed.
- Detector file passed its first 19 checks; the hardware/weight-gated RF-DETR performance test was bounded and interrupted rather than allowed to monopolize the gate.

This repairs DA-006’s concrete integration failures. It does not by itself prove that the browser UI’s post-consent inert state (DA-005) is fixed.

## Previously corrected in the Baseball video pass

The deployed Baseball source at `../AR Baseball/web-ar` now includes:

- live body calibration and metric landmarks;
- lower-latency swing onset and a clearer bat path;
- grip-anchored bat presentation;
- camera timeout, cause, retry, and back navigation;
- portrait gameplay framing with less sky and a smaller jumbotron;
- batting-side run attribution;
- forced-runner walk rules;
- explicit tie outcomes;
- named camera/control buttons.

Verification: 6/6 tests, TypeScript, production build, portrait visual check, and headless camera-denial recovery passed. Physical swing footage is still required to tune perceptual latency and path fidelity.

## Remaining release blockers, in order

### P0 — obtain and fix AR Slicer source

The Slicer repository is not present in the local workspace. The audit only had the deployed bundle, so no safe source edit was possible.

Required fixes once source is available:

- make camera restart own a fresh stream/session generation and ignore stale callbacks;
- clear the blank-frame warning on retry, quit, mode change, and successful first frame;
- show `Finishing…` at zero seconds while in-flight objects drain;
- impose a bounded drain deadline, then settle or discard stale objects deterministically;
- regression-test menu → mode → black frame → retry → recovered play → quit → second mode.

### P0 — finish Form’s browser state machine

- Reproduce post-consent inertness against the current frontend.
- Instrument explicit states: permission, stream, model, first frame, ready, recording, processing, recoverable error.
- Put a deadline and retry/cancel path around every async transition.
- Isolate onboarding as a real modal: focus trap, background inert, focus restoration.
- Run Record, Court Cam, Wall Target, Dual Phone, and Tennis mode through completion and second-session restart.

### P0 — Tennis no-camera recovery

- Reproduce the fallback match renderer timeout.
- Ensure Help can never strand the match state.
- Add watchdog/recovery around pose loop and WebGL context loss.
- Run fallback → help → resume → quit → second match as an automated browser scenario.

### P1 — deploy and device-verify this batch

For Baseball, Jiku, Tennis, Orbitap, ASL, and Form:

- deploy from the verified source only;
- confirm build identity/version in production;
- run permission denied → retry → granted;
- capture one valid and one invalid attempt;
- test low light, occlusion, out-of-frame return, background/resume, and rotation;
- complete, restart, quit, and start a second session;
- capture one uninterrupted 10-minute thermal/performance trace.

### P1 — shared camera-session contract

Replace app-specific ambiguity with the same observable lifecycle everywhere:

`idle → requesting_permission → starting_stream → warming_model → positioning → ready → active → tracking_lost → recovering → complete | recoverable_error`

Every state needs visible copy, a bounded deadline, analytics timing, and an allowed user action. No timer or scoring system may advance while the state is not `active` unless the mode explicitly documents degraded behavior.

### P2 — performance and accessibility closure

- enforce mobile DPR/shadow/postprocessing budgets;
- monitor dropped frames, inference cadence, long tasks, memory, and WebGL context loss;
- pause work when backgrounded and resume from a known state;
- name every icon control and expose pressed/disabled state;
- verify focus order, modal isolation, reduced motion, contrast, and live-region behavior;
- make all completion/error messages understandable without color or animation.

## Portfolio-wide release gate

An app is release-ready only when all of the following are true:

- deterministic/unit/property tests pass;
- production build passes;
- camera denial and startup failure recover;
- no-data input produces no claimed measurement or reward;
- a full valid session completes;
- a full invalid session fails safely;
- tracking loss and reacquisition work;
- quit/restart/second session work;
- a 10-minute physical-device run stays responsive;
- keyboard and screen-reader smoke checks pass;
- production deployment identity matches the verified source.

Until those gates pass, the app can remain a prototype, but it should not present itself as seamless or measurement-trustworthy.
