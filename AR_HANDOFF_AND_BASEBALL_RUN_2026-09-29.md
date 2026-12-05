# AR Portfolio Handoff and Exact Baseball Run — 2026-09-29

## Handoff summary

The source-hardening and deployment phase is complete across all seven public AR/game products. The source revisions are verified and live; none is yet marked physically accepted on its current deployment.

Authoritative records:

- [Execution status](./AR_EXECUTION_STATUS_2026-09-29.md)
- [Physical acceptance matrix](./AR_PHYSICAL_ACCEPTANCE_MATRIX_2026-09-29.md)
- [Baseball video refinement report](./AR_BASEBALL_VIDEO_REFINEMENT_2026-09-28.md)
- [Deep audit](./AR_DEEP_AUDIT_2026-09-28.md)
- Machine-readable release result: `.artifacts/release-gate.json`

Current release facts:

- All seven production shells pass the portfolio release browser gate; the expanded result is 21/21, including the published Baseball menu-mode contract and both device-run templates.
- Portfolio lint, TypeScript, and Next 16 production build pass.
- Baseball production is `https://ar-baseball.vercel.app`, deployment `dpl_CrYm3BdLfNTu5P56cm9gyth14ZHp`.
- The isolated 2026-10-01 review candidate is `https://ar-baseball-bnkzxc620-nms-projects-e9ba3578.vercel.app/`, deployment `dpl_HX8NdwzrR8EW6YZNfPZrvmJhZTN5`. Production was not changed.
- Vercel Authentication currently protects that preview. Use an account with project access or an owner-created shareable link; do not record or commit a protection-bypass secret.
- Baseball source passed 19/19 tests and its production build. The portfolio deep suite passed all 10 checks, including 250,000 seeded Baseball outcomes.
- Baseball now includes T-pose calibration, dominant-hand selection, responsive grip-anchored bat motion, tracking-loss messaging, camera retry, reduced sky framing, correct half-inning run ownership, forced-walk logic, and tied-game extra innings.
- Form passed 699 tests and 5/5 Chromium E2E scenarios; Tennis passed 40/40 tests; recovered Slicer passed lint/build/5 regressions; ASL, Orbitap, and Jiku targeted suites pass.
- The exact originally supplied Baseball recording is no longer present at its supplied path. Its audit remains historical evidence of the old fixed-bat/excess-sky failure, not evidence for this build.
- Several sibling repositories contain substantial pre-existing uncommitted work. Do not bulk-commit, reset, or discard those trees during device review.

What remains:

1. Baseball current-build physical acceptance.
2. Form Dual Phone on two devices.
3. Tennis physical tracking/fallback/renderer acceptance.
4. Slicer, ASL, Jiku, then Orbitap physical acceptance.
5. Use the resulting measurements to choose the next performance/code-splitting changes. Do not infer thermal or latency quality from bundle size alone.

## Machine-checkable run record

Start each Baseball device/browser run from `public/evidence/baseball-physical-acceptance-template.json` and use `public/evidence/baseball-physical-acceptance-template.csv` for timestamped observations. Preserve one JSON file per device/browser combination rather than merging iOS Safari and Android Chrome.

Validate a completed record with:

```bash
npm run validate:baseball-evidence -- path/to/completed-run.json
```

The validator returns `PASS` only for the exact deployment named in this handoff when all BB01–BB04 recordings are original and named, every required case is resolved, the six performance checkpoints are populated, Derby and Practice have an explicit product disposition, the evidence attestations are complete, and no P0/P1 defect remains open. `PENDING` exits with status 2; `FAIL` or structurally invalid evidence exits with status 1. Use `--allow-pending` only to check an in-progress record's structure.

## Baseball scope correction

The current review candidate menu exposes these playable modes:

1. `PLAY · <rival>` — solo Rival Play.
2. `DAILY GAUNTLET` — solo play against the daily opponent.
3. `PASS & PLAY · 2 PLAYERS` — same-device duel with player handoffs.

It does **not** expose separate `Derby` or `Practice` modes in the current source/menu. Test all three modes that exist. Record the absence of Derby/Practice as a product-scope gap if those modes are still required; do not mark them passed or silently reinterpret another mode as them.

## Required capture package

Use original screen recordings, not social-media exports. Enable microphone and visible taps when supported. Speak the step name aloud so the recording remains reviewable if taps are not rendered.

Create these files without trimming or recompression:

- `BB01_permission_calibration_<device>_<date>.MP4`
- `BB02_swing_tracking_recovery_<device>_<date>.MP4`
- `BB03_modes_completion_restart_<device>_<date>.MP4`
- `BB04_thermal_10min_perf_<device>_<date>.MP4`
- Optional external 60/120 fps view: `BB05_external_latency_<device>_<date>.MP4`

Before recording, write down:

- device model;
- OS version;
- browser and version;
- battery percentage and whether Low Power/Battery Saver is enabled;
- screen brightness percentage;
- case on/off and charging state;
- room lighting and approximate phone-to-player distance;
- network type;
- review deployment URL and deployment ID above.

Use portrait first because that is the primary framing target. Keep the whole upper body, both wrists, and both shoulders visible. Place the phone securely; do not hand-hold it during swing tests.

## BB01 — permission denial, retry, grant, and calibration

Target: `https://ar-baseball-bnkzxc620-nms-projects-e9ba3578.vercel.app/`

Start from a fresh site permission state. Use a private tab or clear only this site's camera permission/data. Do not clear unrelated browser data.

| Step | Operator action | Expected result | Fail if |
|---|---|---|---|
| 00:00 | Start recording on the browser address/menu screen. State device, OS, browser, orientation, and lighting aloud. | URL and Jiku Baseball menu are visible. | Wrong URL/build, blank shell, raw source, or blocking console/browser error. |
| 00:15 | Tap `PLAY · <rival>`. When the browser asks for camera access, tap Deny/Don't Allow. | App shows `CAMERA UNAVAILABLE`, explains denial, and presents `TRY AGAIN`; app remains responsive. | Blank/frozen screen, game advances, crash, or no recovery action. |
| 00:45 | Tap `TRY AGAIN` once while permission remains denied. | The app remains in an honest recoverable error state; it does not claim tracking/calibration. | False readiness, endless spinner without explanation, duplicate game state, or crash. |
| 01:00 | Open this site's browser permission control and change Camera to Allow. Return to the same tab. On iOS Safari use Website Settings for this site when available; on Android Chrome use the site permission control. | The tab survives the settings round-trip. | Match/menu state corrupts or page becomes unusable. |
| 01:30 | Tap `TRY AGAIN`; do not reload unless recovery has clearly failed. | Front camera starts, model warms, and calibration becomes actionable within 10 seconds on a normal connection. | A reload is required, multiple streams/prompts appear, rear camera opens, or no bounded feedback exists. |
| 02:00 | Select `Right hand`. Stand normally without a T-pose for three seconds. | `STRIKE A T-POSE` coaching remains; progress does not falsely complete. | Calibration completes from an ordinary stance. |
| 02:15 | Deliberately show only part of the upper body, then correct framing. | Coaching explains what is missing and recovers without reload. | Silent failure or stale coaching after recovery. |
| 02:35 | Hold a clean T-pose with both arms straight to the sides for at least two seconds. | Progress fills, `CALIBRATED / PROFILE LOCKED` appears, field is revealed, and the first pitch waits until calibration handoff completes. The implementation target is about 1.1 seconds of clean hold. | No progress, early completion from a bad pose, pitch starts behind the overlay, or bat never appears. |
| 03:00 | Quit using the top close control: tap once, observe `QUIT MATCH?`, then tap again. Start a second solo session. | First tap protects against accidental exit; second exits. Second session reacquires camera and returns to fresh calibration without another permission prompt. | One-tap accidental quit, stale camera frame, duplicate stream, or second-session dead state. |
| 03:45 | Do not T-pose for at least five seconds. | `SKIP — USE DEFAULT PROFILE` appears only after the grace period. | Skip is absent indefinitely or calibration silently claims a measured profile. |
| 04:00 | Tap Skip, confirm play begins, then quit back to menu. | Default-profile play is clearly entered and exit remains functional. | Skip strands the app or mislabels the fallback as a measured calibration. |

Record every visible message and the elapsed time from `TRY AGAIN` to live camera, first detected body, calibration-ready UI, and game-live handoff.

## BB02 — swing path, latency, tracking loss, and occlusion

Start a fresh solo Rival Play session, perform a valid right-hand T-pose calibration, and keep the full upper body visible. Say each trial number aloud. Record at 60 fps or the highest stable native rate.

### Swing trials

Perform three repetitions of each condition. Leave at least two seconds between swings.

| Trial | Action | Pass criteria |
|---|---|---|
| S1–S3 | Very slow, deliberate dry swing through the displayed strike zone. | Bat visibly follows from initial hand motion through a continuous arc; it does not remain fixed, teleport, reverse, or jitter. Slow motion alone must not fabricate ball contact. |
| N1–N3 | Normal conversational-effort swing timed to an incoming pitch. | Bat onset follows visible wrist onset promptly; path crosses the intended zone; contact/miss matches the visible geometry. |
| F1–F3 | Fast committed swing timed to an incoming pitch. | Tracking does not collapse for the whole swing; short blur may coast smoothly; no double-hit or late phantom contact occurs. |
| E1–E2 | Intentionally early swing. | Game records the visible outcome rather than delaying the bat until the ball arrives. |
| L1–L2 | Intentionally late swing. | Miss/contact result agrees with the displayed crossing; bat is not stuck in a prior pose. |
| C1–C2 | Check swing: start, then stop before crossing the zone. | Bat mirrors the partial motion and does not turn it into a full powered hit. |

For each trial annotate body-motion onset, bat-motion onset, ball/bat crossing, displayed result, and whether the outcome is a true positive, true negative, false positive, or false negative. For screen-only footage, wrist motion and virtual bat share the same composited recording and can be compared frame by frame. An external high-frame-rate view is better for end-to-end motion-to-photon latency.

### Recovery trials

| Trial | Operator action | Expected result |
|---|---|---|
| R1 | Leave the camera frame completely for four seconds. | After sustained loss, warning reads `CAN'T SEE YOU` with camera/lighting guidance; no phantom hit is generated. |
| R2 | Return with shoulders and wrists visible and stand still for three seconds. | Warning clears after stable reacquisition, bat reattaches without a jump through the ball, and the same score/inning remains. The implementation targets roughly 0.9 seconds of clean tracking after fresh landmarks return. |
| R3 | Cover the active wrist for four seconds while keeping shoulders visible. | Low-confidence guidance appears or the bat safely coasts/fades; no phantom swing/contact. |
| R4 | Cover both shoulders/wrists or reduce light for four seconds, then restore them. | App names the visibility problem and recovers without reload. |
| R5 | Move closer until shoulders/wrists are cropped, then step back. | `STEP INTO FRAME` guidance is actionable and clears after correction. |
| R6 | Open the Help overlay mid-inning and close it. | Help is readable; close returns to the same match state without duplicate pitches or score mutation. |

Mark a P0 failure immediately if the bat never moves with a clearly visible wrist, camera recovery requires killing the tab, or the game invents contact while the body is absent.

## BB03 — background/resume, rotation, all current modes, completion, restart

### Background and rotation

1. Start calibrated solo play and record the score, inning, outs, count, and runners aloud.
2. Background the browser for ten seconds without force-closing it.
3. Reopen the exact tab.
4. Pass only if the same state is preserved, camera/tracking returns within five seconds, one live stream is visible, and the bat responds to a test swing. Fail on a frozen frame, duplicate audio/pitches, reset score, or unannounced loss of tracking.
5. Rotate portrait → landscape, wait five seconds, perform one slow swing, then rotate landscape → portrait and repeat.
6. Pass only if camera crop, field, HUD, hit target, and bat mapping remain usable with no clipped primary controls or horizontal page overflow. Record whether the product intentionally locks orientation.

### Mode A — solo Rival Play

1. Enter through `PLAY · <rival>` and complete a valid calibration.
2. Play the entire regulation game through the bottom of inning three. Record hits, strikes, outs, walks, base advancement, both teams' runs, and every half-inning transition.
3. If naturally tied after regulation, continue and verify extra innings. Do not manipulate storage or developer state to force a tie during physical acceptance.
4. At game over, verify `YOUR RUNS` and rival runs agree with the observed ledger.
5. Tap `REMATCH`/`PLAY AGAIN` or the next-rival action, confirm a playable second session, then exit to the menu.

### Mode B — Daily Gauntlet

1. Enter through `DAILY GAUNTLET` and identify the displayed daily opponent.
2. Complete at least one full game, including the game-over summary.
3. Confirm the daily objective/progress changes only when its stated condition is actually met.
4. Exit to menu and re-enter once; verify no stale score, inning, runners, or camera state.

### Mode C — Pass & Play

1. Open `PASS & PLAY · 2 PLAYERS`, name the players `P1 TEST` and `P2 TEST`, and start the duel.
2. Complete the first player's game/turn until the handoff gate appears.
3. Verify gameplay is frozen during `PASS THE PHONE TO`; tap ready only when Player 2 is positioned.
4. Complete the duel through `DUEL COMPLETE`; verify winner and game tallies.
5. Tap `REMATCH`, verify a new playable duel begins, then use `EXIT` to return to menu.

### Non-mode smoke checks

Open and close Rankings, Shop, and Daily Spin once. Confirm every close/back control has an accessible name when inspected with the device screen reader and that returning to the menu does not start the camera.

### Missing requested modes

Capture the menu once from top to bottom. If Derby and Practice are still absent, log:

`PRODUCT GAP — current deployment exposes Rival Play, Daily Gauntlet, and Pass & Play; no Derby or Practice entry point exists.`

Do not turn this into a camera/tracking defect and do not mark those missing modes as tested.

## BB04 — uninterrupted ten-minute performance/thermal run

Use `https://ar-baseball-bnkzxc620-nms-projects-e9ba3578.vercel.app/?perf=1` so the built-in HUD displays pipeline, FPS, frame-time p95, pose cost/rate, segmentation cost, DPR, and adaptive quality tier.

This recording must be one continuous ten-minute gameplay interval after calibration. Do not background, rotate, open settings, reload, or pause the recording during the timed interval. Normal pitches, swings, scoring, and game-over/restart are allowed; restart immediately if a match ends so rendering/tracking remains active.

1. Remove the case if safe and record whether the phone is charging. Set a fixed, recorded brightness. Disable Low Power/Battery Saver unless testing that mode intentionally.
2. Record starting battery percentage and a subjective temperature baseline: cool, warm, hot, or too hot to hold. Avoid claiming a Celsius measurement without an instrument.
3. Start a valid calibrated session. When the field is live and the performance HUD has populated, say `TEN-MINUTE RUN START` and note the video timestamp.
4. At elapsed 0, 2, 4, 6, 8, and 10 minutes, read aloud or capture a clear still of pipeline mode, FPS, p95, pose ms/rate, segmentation, DPR, and quality tier.
5. Continue normal swings throughout. Include at least one tracking-loss/recovery trial **before or after**, not during, this uninterrupted timed interval.
6. At exactly ten minutes say `TEN-MINUTE RUN END`, then record battery percentage and temperature description immediately.
7. Continue for 30 seconds and verify quit/menu remains responsive.

Provisional performance thresholds for triage, not population claims:

- Green: mostly 55+ FPS, p95 at or below 20 ms, no blank/frozen frame, no WebGL loss, and no sustained quality collapse.
- Investigate: repeated 40–54 FPS or p95 20–33 ms, progressive DPR/tier degradation, delayed bat onset, or clearly increasing heat.
- Fail: sustained below 40 FPS, p95 above 33 ms, camera/render freeze, forced reload, OS thermal warning, WebGL context loss without recovery, or controls becoming unresponsive.

The screen recording itself adds workload. Report that limitation; do not subtract a guessed overhead.

## Annotation and defect format

Use one row per meaningful action or state transition:

| Start–end | File | Action | Expected | Observed | TP/TN/FP/FN/N/A | Latency | Recovery | Score/state | Accessibility | Severity |
|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | |

For every defect, include:

- concise title;
- exact review deployment URL and deployment ID;
- device/OS/browser;
- source video filename and timestamp range;
- preconditions;
- minimal reproduction steps;
- expected versus observed behavior;
- reproducibility count, for example 3/3;
- user impact and P0/P1/P2/P3 severity;
- whether recovery was possible without reload;
- a short original-quality defect clip if available.

Small personal samples must be reported as observations from those sessions, never as population-level recognition accuracy.

## Baseball acceptance decision

Baseball passes this round only when:

- permission denial has a working retry-to-grant path;
- valid calibration completes and invalid stance does not falsely calibrate;
- the bat visibly follows slow, normal, and fast swings through a clear continuous path;
- no P0/P1 false contact or non-response remains;
- tracking loss, occlusion, out-of-frame return, background/resume, and rotation recover without state corruption;
- every currently exposed mode completes and can restart/exit;
- the uninterrupted ten-minute run remains responsive with recorded performance/thermal evidence;
- the second session works without stale streams or state;
- absent Derby/Practice modes are explicitly accepted as out of scope or opened as product work.

After Baseball, execute the existing matrix in this order: Form Dual Phone, Tennis, Slicer, ASL, Jiku Fitness, then Orbitap.
