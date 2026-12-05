# Boxing coaching and clarity refinement — October 17, 2026

Final implementation is isolated in `.artifacts/sports-lab/boxing-polish-2026-10-17/candidate-r2`, on `codex/boxing-diagnostic-startup`. The original polish candidate is preserved in `candidate`. It starts at the tested October 16 candidate (`6220c4f074fd52542070ab52cb0a4b95dd489883`), rather than an older production checkout. The original candidate remains clean. The October 15 user-approved checkpoint remains the minimum baseline; this revision is a candidate, not a new phone approval.

## Exact candidate

Commit: `99f16b2ec3d68384c805589d8bf5a64e412cba4d`. Source SHA-256: `6d40565db1d1c435d81b9e949388db8947f61b64fb8c5fcc9839fd60585d82b2`. Static build SHA-256: `e4d1b612a984c8d74c5c734fc926752d00e08d67b40af101093311832902a41d`.

The seven passing r2 rendered suites record this source fingerprint and stable inputs. The UI probes and camera smoke from the original polish pass remain historical evidence for unchanged UI; the final r2 delayed-camera test adds 74 paused startup frames, then resumed cue production with no errors. The corrected focused probes are in `polish-probes-complete/`; screenshots include the round recap and phone container layouts. The original candidate is clean, and all 100 checked public files across the five approved aliases still match the frozen baseline.

A patch and recoverable Git bundle are preserved as `boxing-polish.patch` and `boxing-polish.bundle`.

## Changes

- **Explain the reward.** Shadow mode retains its existing `PERFECT!` grade and points, with `GUARD BONUS` in the contact reward. Setup explains that the opposite hand must be near guard at accepted contact. The result screen and share card call these guard bonuses, rather than technique accuracy. Target hit rate explicitly uses hits divided by resolved mitts; it is not physical punch recognition accuracy.
- **Reward the break.** Each round has an independent journal of accepted punch hits, consecutive-hit streak, best streak, defenses, missed mitts and missed defenses. The break shows hits, best streak, successful defenses and exactly one goal, chosen from that round's facts. It retains the ten-second countdown and tracking-loss pause. A streak here means consecutive accepted punch-mitt resolutions without a missed mitt; a shield cannot inflate it. Defense outcomes are counted separately.
- **Teach the requested motion.** Hook mitts have a steady arc orientation, an inward direction hint and a stable hand label. Body mitts keep a steady square orientation. Each punch has specific motion/recovery guidance. The guide states that deliberate intent and hand ownership are recognized; hook technique is not independently verified. Neither new technique rejection nor target-position changes were introduced.
- **Stable hand identity.** Left gloves, trails and accents remain cyan; right gloves, trails and accents remain lilac. Fever adds brightness rather than changing both hands to the same color. Hidden/reacquired hands clear their old ribbon history. Trail resources are disposed on unmount.
- **Readable variety.** Eight short exchanges use the same four established punch IDs. The familiar four exchanges remain the initial vocabulary; the extended set unlocks after four successfully completed exchanges. At most one mitt remains active, and first/subsequent-cue delays, recovery rules, defense windows and natural jab/cross flow are unchanged.
- **Phone HUD.** Score/Impact, streak, defenses, round/time and coaching share one screen-space layout measured against the actual camera container. Exit and clip retain 44px touch targets in a reserved row. Unrelated navigation, coach launcher, mode badge and the irrelevant shadow ghost-capture label no longer crowd an active boxing round. The trainer's Impact metric remains visible in screen space.
- **Transparent impact.** Each compact ring fades per-instance alpha while retaining its color. Its thickness and maximum extent are reduced. It no longer fades its RGB toward an opaque dark ring over the separate HTML camera layer. Punch reaction timing and shadow hit-stop remain unchanged.
- **One startup instruction area.** During boxing, separate app/tracking and neural-link overlays no longer compete with the coach. Camera, model preparation, framing and guard are distinguished. Round clocks wait for the first valid guard as well as invalid tracking. Startup stage changes are traced.
- **Defense clarity.** Success identifies the earned counter. Timeout explanations survive the reset phase and clear when a new exchange begins. Progress is cue-specific: a lateral slip does not fill a duck indicator. Cropped knees and calibration state are named in diagnostics and receive an actionable framing hint.
- **Phone diagnostics.** `?boxingTrace=1` exposes a visible Save diagnostics button. JSON includes a build ID, session ID, monotonic event IDs, round checkpoints and an important-event summary. Bounded chunks retain up to approximately 72,000 detailed events, with explicit eviction counts. Snapshots copy mutable input objects so later tracking cannot rewrite earlier evidence. Everything stays in memory until a player downloads it; there is no automatic upload or storage.

## Mechanics preserved

`src/boxing/punchIntent.mjs`, `contact.mjs`, `coordinates.mjs`, `engine.mjs` and the trainer `director.mjs` are byte-identical to the prior tested candidate. So are `src/index.css`, `src/App.css`, `src/approved-utilities.css` and `package-lock.json`. See `preserved-contracts.json` in the evidence directory.

The shadow director adds presentation and progression; it keeps the current phase delays, one-mitt limit, required hand, cue ownership, single-use token consumption, raw swept collision and expiry/retry behavior. New HUD state updates remain inside the HUD component rather than reconciling the entire 3D scene every frame.

## Validation and artifacts

Evidence is in `.artifacts/sports-lab/boxing-polish-2026-10-17/`.

- 133 application tests pass, including recap/reset/rolling-history accounting, factual goals, bounded immutable diagnostics, all eight exchanges, persistent timeout feedback and cue-specific defense progress.
- The director's 200,000-frame simulation spans missed mitts, rejected emissions, tracking gaps and defense timeouts. It produces 1,919 mitts with a maximum ready-but-empty interval of about 1.117 seconds. Additional sequence lengths explain why the previous arbitrary 1,000-cue minimum over 100,000 frames was replaced with a longer run; phase timing was not accelerated to satisfy a count.
- 102 sports-lab tests pass.
- Paired corpus/soak run: 654 baseline/candidate comparisons across 27 sessions, zero detected failures. Its independent evidence gate remains **BLOCKED** by 28 missing evidence requirements.
- Chrome renderer suites exercise held guard/depth noise, short forward punches, natural one-two flow, fresh defenses, stale-token and wrong-cue protections, single-hand occlusion, reacquisition, projection/cover mapping, off-ring punches, expiry/retry, 28 consecutive scored cues and all three round transitions/reset.
- Focused UI probes exercise 320×480, 390×660, 430×760 and 844×390 containers; actual controller recaps; countdown and tracking-loss pauses; initial guard waiting; visible diagnostic download; and the actual transparent ring component over bright/dark HTML backgrounds.
- The actual static production build is exercised with the preserved screen-recording camera proxy through the real start guide, pose model and app shell. This is a smoke test, not original-phone tracing or physical-device acceptance.
- The production build succeeds. Type checking retains legacy errors: the baseline has 195 diagnostics; this candidate has 183, with no newly introduced diagnostic messages after normalizing line-number shifts. The new HUD passes its targeted lint check. Full project type checking is not represented as passing.

The failed exploratory runs are retained. They caught an incorrect ring update reference, a shader attribute redeclaration and the initial small-container reserved-area overlap. Corrected-source evidence is recorded separately; failed runs are not relabeled as passes. Running several Chrome/pose-model tests simultaneously can trigger the intentional tracking pause; countdown probes wait for tracked readiness before asserting advancement.

## Remaining device work

The cropped-knee duck blind spot is **not claimed fixed**. When head, shoulders and hips translate together with no reliable lower-body anchor, the available upper-body coordinates alone cannot distinguish that descent from equivalent camera translation. This revision makes uncertainty visible, preserves the proven relative detector and does not silently award a duck for an arbitrary screen-space drop. Intermittent knee visibility can still force recalibration. A future detector change needs paired original pose/video evidence, camera-motion negatives, and a separate phone holdout.

Hook technique, physical hand-to-feedback latency, audio latency/quality and physical haptics remain unmeasured. The provided recording and desktop camera proxy do not establish those measurements. Keep production aliases unchanged until real phone comparison supports promotion. Use the preview's diagnostic download when investigating a rejected punch or duck so decisions can be correlated with the original landmarks, cue and token.

## Publication status

The user approved the original payload with “i approve it”. That exact r1 static build was published to the existing Vercel `posture-app` project as preview `dpl_Cbr9MsTQVb5oEHYgh87qh7FmAef8`. All 27 non-HTML files match the tested build; the three HTML files differ only by Vercel’s single preview feedback script. All 100 checked production files across five approved aliases remain unchanged.

[Open the approved r1 preview in normal play](https://posture-g7w5l03tw-nms-projects-e9ba3578.vercel.app/#dojo)

Normal play at that URL was verified through anonymous HTTPS, camera setup and cue spawning with **zero page errors**, recorded in `preview-r1-normal-play.json`. Do **not** append `?boxingTrace=1` to r1: the published cold-start check exposed a diagnostic recorder error while the first camera pose was unavailable. Earlier local smoke tests did not exercise that startup interval. The failed published diagnostic check is preserved in `r1-publication/preview-browser-smoke.json`.

The repair is preserved separately in `candidate-r2` at `99f16b2ec3d68384c805589d8bf5a64e412cba4d`. Only recording serialization, the recorded viewport fields, the diagnostic regression test and the build ID changed. Snapshots are now immutable and JSON-safe; runtime helper functions, cycles and unsupported getter values cannot break the frame loop or diagnostic export. It passes 133 application tests, all seven renderer suites, 654 paired comparisons with zero failures, and the delayed-camera startup test.

Automatic approval review **rejected the repaired r2 upload** because it is a changed payload rather than the exact r1 output previously approved. No r2 deployment exists. The new reviewed payload is staged at `phone-preview/.vercel/output/`, with archive `boxing-polish-r2-preview.tar.gz` (SHA-256 `3f1802cb115f07cd1af0552e8b65a06e89b72e7010c98dbf720513517eb6a72a`). Intended destination remains the existing project `posture-app` (`prj_m33sWN1BPmk465brRT7d8MVkbULd`), target **preview**, with no production promotion. R2 static tree SHA-256: `e4d1b612a984c8d74c5c734fc926752d00e08d67b40af101093311832902a41d`.

Publishing r2 requires explicit user approval covering this repaired payload and destination. This approval is separate from physical phone acceptance, whose evidence gate remains blocked by 28 missing requirements.
