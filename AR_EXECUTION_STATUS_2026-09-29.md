# AR Portfolio Execution Status — 2026-09-29

This is the authoritative closeout for the source-hardening and deployment phase. Every public AR/game app now has a verified production revision. That is not the same as physical-device acceptance: current-build camera, thermal, rotation, and real-body tracking evidence is still required and is tracked separately in [AR_PHYSICAL_ACCEPTANCE_MATRIX_2026-09-29.md](./AR_PHYSICAL_ACCEPTANCE_MATRIX_2026-09-29.md).

The operator-ready handoff and exact first device run are in [AR_HANDOFF_AND_BASEBALL_RUN_2026-09-29.md](./AR_HANDOFF_AND_BASEBALL_RUN_2026-09-29.md).

## Executive result

- Form's post-consent capture lifecycle is explicit, bounded, recoverable, and verified through start, stop, restart, and a second session in all browser-testable capture modes.
- Tennis now has a playable touch/keyboard fallback, Help/background pause-resume, camera recovery, and renderer/WebGL watchdogs.
- The missing AR Slicer source was recovered from the exact immutable Vercel deployment, committed locally with provenance, hardened, tested, and redeployed.
- Baseball's swing/calibration/framing work is live, and the three scoring defects are now fixed in the actual linked production repository rather than only in an alternate source copy.
- Jiku no longer invents Quick Scan measurements or rewards from absent body data.
- Orbitap no longer equips the score-five skin at score zero.
- ASL treats missing hands as a normal retry rather than a system fault.
- All seven production shells pass the portfolio browser release gate.

The remaining P0 is physical-device evidence, not an unshipped source fix.

## Verified production revisions

| Product | Production URL | Deployment ID | Source/build gate |
|---|---|---|---|
| AR Baseball | https://ar-baseball.vercel.app | `dpl_CrYm3BdLfNTu5P56cm9gyth14ZHp` | 19/19 tests, lint 0 errors, TypeScript and Vite build passed; 250,000-outcome rules backtest passed |
| Jiku Tennis | https://artennisgame.vercel.app | `dpl_HWEGinACayrP31Bu4TrUjS7TFBdc` | 40/40 tests, lint 0 errors, TypeScript and Vite build passed |
| Form / Pickleball Coach | https://pickleball-coach-three.vercel.app | `dpl_Hsj5ECknXdDcS81eQFx232VK5Zod` | 107 files / 699 tests passed, 6 skipped; typecheck, build, and 5/5 Chromium E2E passed |
| AR Slicer | https://ar-fruit-slicer-orpin.vercel.app | `dpl_H1GRnTuXw9JeKMh1eMi6rsmqAbKf` | 5/5 regressions, lint and build passed; production dependency audit 0 vulnerabilities |
| Orbitap | https://arcadegame-kappa.vercel.app | `dpl_5Xs4QC4PiagPyfs7Jkn1aQ4pqWdD` | lint and production build passed; 10,000-seed, RNG, daily-seed, and scoring properties passed |
| ASL Hero | https://asl-web-fawn.vercel.app | `dpl_AJQU9vEXTph4fQMjVP58oDmyrxAq` | 205 gesture cases, stress matrix, 38 server checks, decision guards, lint 0 errors, and Next build passed |
| Jiku Fitness | https://posture-app-nms-projects-e9ba3578.vercel.app | `dpl_5vPD15B8WCKqSEwYDZvR3SExgwnG` | 18/18 Quick Scan rules tests and production build passed |

The release gate reloaded the production aliases above, verified HTTP success, built assets rather than raw source, visible product identity, an interactive surface, the published Baseball menu-mode contract, both new Baseball fieldwork downloads, and no blocking console/page errors. Result: **21/21 checks passed** across portfolio routes/assets/APIs and all seven product shells.

The expanded gate was re-run against the final portfolio build and all seven production aliases on 2026-09-30.

## Baseball closeout

The linked `ARBaseballGame` source now owns the complete production behavior:

- pre-game live-body calibration and explicit tracking state;
- lower-latency swing onset and grip-anchored bat motion;
- camera start deadline, retry, and exit recovery;
- reduced sky/jumbotron area and larger usable play field;
- top-half runs credited to the opponent and bottom-half runs to the player;
- walks advance only the forced runner chain;
- a tied bottom of the third continues to extra innings;
- accessible camera and control names.

The real-store regression suite now contains normal passing assertions for the three former expected failures. The deep suite passed all 10 tests, including 250,000 seeded Baseball outcomes and 1,000 complete Tennis matches. Production rebuilt and reran all 19 Baseball tests before alias promotion.

## Form closeout

The browser capture layer now models permission, stream startup, model warmup, readiness, recording, recovery, and teardown rather than inferring readiness from component presence. Important behavior includes:

- failure-closed camera startup with bounded deadlines;
- track-ended and visibility/background recovery;
- cleanup that prevents stale streams and duplicate permission prompts;
- sequential model warmup to reduce startup contention;
- no surprise microphone prompt;
- restart and second-session coverage for Side View, Court Cam, and AR Wall Target in Chromium with a deterministic fake camera;
- accessible names and pressed states added to remaining reviewed icon controls.

This closes the reproducible post-consent inert-state defect at the automated browser layer. Dual Phone still requires a real two-device acceptance run because it cannot be proven by the single-browser fake-camera scenario.

## Tennis closeout

- Camera denial/start failure offers retry and a real touch/keyboard fallback.
- Fallback input drives the racket and match rather than only bypassing the camera dialog.
- Help is a true pause and resumes the same match state.
- Backgrounding pauses work and returns through a known state.
- Pose/camera startup is bounded and track-ended recovery is explicit.
- A render heartbeat and WebGL context-loss watchdog recover without silently discarding match state.
- Trajectory prediction cannot return an impact after its declared deadline.

The source gate passed 40/40 tests. The randomized suite completed 1,000 matches and 163,630 points; the longest match was 308 points and every match terminated.

## AR Slicer recovery

Sixty-six-plus source files were recovered from the exact Vercel immutable deployment source manifest into `/Users/ariswerdlow/Downloads/AR Fruit Slicer`. Recovery provenance is recorded in `RECOVERY_PROVENANCE.md`; the local repository was initialized and captured at commit `1359150`.

Hardening changes ensure camera, hand worker, and WebGL are mounted only during calibration/play; stale retry callbacks cannot replace a newer session; warning state clears across recovery/navigation; the zero-second drain state reads `FINISHING…`; and drain completion is bounded to three seconds before stale objects are deterministically cleared.

## Deterministic and recorded-data evidence

- Baseball: 250,000 generated outcomes; all structural and targeted rule invariants passed.
- Tennis: 2,000 trajectory properties passed; 1,000 complete matches / 163,630 points all terminated.
- Form: 1,000 rally traces and 160,000 state transitions passed; full frontend suite passed.
- Form recorded detector evidence from the earlier audit remains 120 outdoor frames through the shipping ONNX detector. The current replay command requires the original video path and was not rerun because that input was not present at closeout.
- ASL: 64 recorded human landmark captures replayed; seven improved, none worsened, and all five explicitly human-confirmed positive examples pass.
- Orbitap: 10,000 seeds, 640,000 RNG values, 366 daily seeds, and a 10,000-step scoring trace passed.
- Portfolio: Next 16 production build and TypeScript checking passed; 21/21 release-browser checks passed.

## Evidence boundary

Automated checks establish deterministic state behavior, source/build integrity, synthetic camera lifecycle recovery, and production shell health. They do **not** establish population-level recognition accuracy, perceived swing latency, sensor behavior on all mobile browsers, thermals, battery use, or long-session frame stability.

The supplied Baseball recording documents the old failure—no pre-game calibration, a visually fixed bat, and excessive sky—but it predates the current deployment. The originally named file is no longer available at its supplied path, so it cannot be used as current-build acceptance evidence. No app is marked physically accepted until the matrix's current-build device runs pass.

## Remaining debt, ordered

### P0 — current-build physical acceptance

Record and test every app on real target devices using the linked matrix. Baseball should go first because perceptual bat latency/path quality is the central product risk; Form Dual Phone should follow because it needs two physical devices. Capture build URL, device, OS, browser, orientation, permission sequence, and timestamps.

### P1 — performance budgets

Current production builds are functional but several initial or gameplay payloads remain large:

- Form main application bundle: approximately 1.51 MB, plus approximately 23.9 MB of ONNX WASM assets before compression/caching effects.
- Tennis gameplay chunk: approximately 1.22 MB.
- Baseball gameplay chunk: approximately 1.20 MB.
- Slicer application chunk: approximately 1.30 MB.
- Orbitap application chunk: approximately 1.32 MB.
- Jiku's React Three Fiber vendor chunk: approximately 1.93 MB.

The next performance pass should measure real cold start, warm start, first usable frame, sustained FPS, long tasks, memory, WebGL loss, thermal throttling, and battery impact before choosing code splits. Bundle size alone is not a thermal diagnosis.

### P1 — repository integrity

- Jiku Fitness's deployed `assets/web-build` source is ignored by its parent repository and must become a tracked package or standalone repository.
- Baseball, Tennis, Form, Orbitap, ASL, and the portfolio contain substantial pre-existing/uncommitted work. The verified deployments exist, but durable release history requires the owners to review and commit coherent changes without sweeping unrelated work into one commit.
- ASL has multiple lockfiles/package-manager signals and Node engine warnings that should be normalized.
- The recovered Slicer repository is the exception: it is locally committed with provenance and currently clean.

### P2 — warning and accessibility closure

- Baseball: 0 lint errors / 12 warnings.
- Tennis: 0 lint errors / 11 warnings.
- ASL: 0 lint errors / 34 warnings.
- Jiku Fitness: 933 lint errors / 35 warnings in the wider inherited source. Its targeted Quick Scan behavior is tested, but repository-wide lint is not close to release-grade.

The highest-value accessible-name defects found during this pass were repaired. A physical keyboard/screen-reader pass, focus restoration around every modal, reduced-motion review, contrast review, and live-region verification remain required on the deployed builds.

## Release posture

The source/deployment phase is complete and substantially stronger than the initial audit: the serious deterministic defects are repaired, recovery paths are bounded, Slicer is no longer source-less, and every production shell is reachable and interactive. The portfolio should be described as **source-verified and deployed, awaiting current-build physical-device acceptance**—not yet seamless or perfect.
