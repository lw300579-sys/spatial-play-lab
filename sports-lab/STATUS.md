> Current handoff: [October 16, 2026](HANDOFF_2026-10-16.md). All three games have an [October 15 phone-approved baseline](APPROVED_BASELINE.md); preserve it. The historical status below predates that approval.

> Latest audit: [October 16 backtesting implementation and evidence](../docs/SPORTS_BACKTEST_AUDIT_2026-10-16.md). Approved game sources/public releases preserved; 102 infrastructure tests, 280 application tests, 13 rendered cases, five rejected known-bug mutations, 1,706 paired replays and 1,200 diagnostic surface comparisons. Final gate: zero implementation failures, 17 independent-evidence blockers. Boxing rebuild CSS differences and incomplete full-controller/real-device coverage remain documented.

# Vercel updates and handoff — October 13, 2026

At the user's explicit request, the current tennis and boxing source builds are now published to their existing production Vercel projects. Tennis is `dpl_9KyfqtCjZw14egzZEVSjCX6aezPu` at `https://artennisgame.vercel.app/`; boxing is `dpl_4CBQeLiV36t6hetzhBkN7MVZZ47g` at `https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo` (also `https://posture-app-six.vercel.app/#dojo`). Tennis's 74 tests and boxing's 71 tests passed, and both local/cloud builds passed. Tennis's 5 served JavaScript/CSS assets match the tested build exactly. Boxing's 17 cloud-built assets, page, and 5 MediaPipe files returned HTTP 200; its font and comparable stable files match local bytes. Both production entry screens load unsigned-in without captured console errors.

Boxing required one packaging fix: copy the existing SpaceMono font into `src/assets/fonts/SpaceMono-Regular.ttf` and import it from within the web source root. The initial cloud build failed on the previous parent-directory import; the second succeeded. Tennis and boxing's deployed source/build snapshots are in `.artifacts/sports-lab/deployed-sources-2026-10-13/`; deployment logs and live reports are under `.artifacts/sports-lab/`. Current links, deployment/rollback IDs, saved baseball progress, paths, and remaining work are in [HANDOFF_2026-10-13.md](HANDOFF_2026-10-13.md).

Baseball's latest version remains at `https://ar-baseball-phone-test.vercel.app/`, saved as commit `c2234a2` and positively tested by the user. Its original `ar-baseball.vercel.app` address and portfolio launch link still serve/reference the older production version. Fresh phone playtests of the newly updated tennis and boxing sites remain necessary; no independent evidence gate was marked passed. Earlier entries below record historical states, including periods when changes were local only.

# Baseball phone swing response — October 13, 2026

The user tested the durable phone URL and reported that gameplay is “finally half decent,” then asked to save this progress. The exact deployed baseball source is preserved in `/Users/ariswerdlow/Downloads/ARBaseballGame` on branch `codex/baseball-phone-playtest-2026-10-13`, commit `c2234a2`, annotated tag `baseball-phone-playtest-2026-10-13`. The deployment is `dpl_8TamQqLaugF1dPoKCsB6JnRyxHo6` at `https://ar-baseball-phone-test.vercel.app/`. The 45-second phone video was copied to `.artifacts/sports-lab/phone-playtest-2026-10-13/ScreenRecording_10-13-2026 17-08-11_1.MP4`; its SHA-256 is `ce31cae3d87e5820dca580ec6aec201da0158770cdfd4d10e2a43ddc2a9f3d30`. A verified full-history Git bundle is at `.artifacts/sports-lab/phone-playtest-2026-10-13/baseball-source.bundle` (SHA-256 `e4a527b50ea53b306c2f7496e3944ea837919deec6762b78d12332e006e0b613`). The baseball repository's `PLAYTEST_CHECKPOINT_2026-10-13.md` records the rollback details. This is a positive interim playtest, not final swing-tracking acceptance.

The user's 08:26 phone screen recording showed a right-handed bat frozen and leaning screen-right through the swing cue. It is a screen recording with the lab recorder off, so it establishes the visible failure but contains no original wrist landmarks. The baseball source now leans the loaded barrel screen-left, moves the rendered grip and avatar arms with tracked preparation, and detects smaller coherent lateral sweeps or forward wrist-depth motion. Paired-to-one-hand visibility changes no longer reset an otherwise continuous swing; brief shoulder occlusion uses the last measured torso for at most 350 ms. Calibration accepts a visible raised batting hand without demanding two hands together, and the on-screen guidance reflects that.

The follow-up pass tolerates pose intervals up to 350 ms and carries the body anchor through a still-visible shoulder, including during calibration. A four-pose-fps swing and single-shoulder body translation have regression coverage. The test preview now displays shoulder, batting-wrist, pose-rate and swing-recognition status even when recording is off, so another screen video can reveal where tracking failed.

The latest baseball build passed 86 tests and lint exited with warnings but no errors; the lab's 81 tests passed. The rendered browser suite passed 12/12 cases in `.artifacts/sports-lab/browser-bat-occlusion-final/`, including a new assertion that the actual right-handed barrel loads left, responds to a small hand movement and remains tracked through a 520 ms one-shoulder occlusion. The previous Cloudflare development tunnel expired. The updated baseball build is now on the dedicated public phone-test project at `https://ar-baseball-phone-test.vercel.app/`. An unsigned-in HTTP request returned the game HTML, JavaScript, and manifest, and a fresh browser session displayed the Step up to bat screen. The existing `ar-baseball` production project was not changed. The user's positive 17:08 phone playtest is preserved above; broader physical testing remains needed.

This is a concrete code and rendered-scene correction, not a claim of reliable natural-phone swing recognition. The dedicated phone-test URL serves the standalone game and does not contain the lab's **Record tracking** control. A new phone screen recording can show the visible behavior, but original phone landmarks still require a lab capture. The independent holdout and physical-device release gate remain blocked; the existing main game's production deployment was not updated.

# Baseball character art pass — October 13, 2026

The user correctly called out the placeholder quality of both player models. The local baseball build now renders an articulated batter with a shaped jersey, separate legs and cleats, gloves, helmet, back number, and connected shoulders/arms. The rival has a shaded uniform, skin, face, cap, glove, and clearer body proportions instead of a flat single-color silhouette. The stadium crowd is subdued so it no longer competes with the players, and low-density canvases use antialiasing. The final phone-size render is `.artifacts/sports-lab/browser-characters-oct13-release-candidate/baseball-contact.png` and the swing video is in the same run's `video/` directory. Baseball's 81 tests, production build, targeted rendering-file lint, and all 12 rendered sports cases pass.

This remains a local art iteration. It has been inspected at scripted portrait size but has not had a real phone performance or user playtest, and the earlier release scorecard predates it. The release evidence gate remains blocked; nothing was published.

# Right-handed batting correction — October 13, 2026

The rendered right-handed batter had been standing screen-right of home plate, which presents a left-handed stance from the behind-plate camera. The dominant-hand input remained right-handed, but the visual box mapping was reversed. The corrected local source puts a right-handed batter screen-left and mirrors the bat load, contact direction, avatar turn, and follow-through together; left-handed selection mirrors back. The hands now load toward the catcher and move continuously toward the pitcher through contact and follow-through, instead of reversing depth just before impact. The batter's shoulders are separated and the contact bat angles slightly toward the pitcher so its handle and both arms remain visible beside the head. Baseball's configured 81 tests and production build pass. The final rendered suite passed 12/12 cases in `.artifacts/sports-lab/browser-batter-contact-final/`, including a check of the actual right-handed box and barrel direction.

This is a geometry and scripted-render correction, not proof that the swing is biomechanically realistic or Wii Sports-level in hand. The previous scorecard below predates this correction. Real phone footage and player feedback remain necessary before making either claim or publishing.

# Gameplay refinement — October 13, 2026

**Current release decision: BLOCKED on 17 missing real-world evidence items; zero absolute failures. The changes are local and have not been published.**

The current scorecard is [`../.artifacts/sports-lab/runs/refinement-oct13-final/index.html`](../.artifacts/sports-lab/runs/refinement-oct13-final/index.html). The user's 21:02 baseball recording is retained as a screen-recording visual reference under `../.artifacts/sports-lab/refinement-oct13/`; it is not original camera data or a holdout.

- Baseball: a planted batter now holds the bat and turns through the swing. The bat starts near the shoulder, travels through a continuous contact path, and recovers without jumping. The camera gesture controls the swing instead of moving the bat across the stadium. The visible barrel met the planned pitch within 4 cm in the rendered contact assertion. Practice pitches slow after misses, and timing feedback explains early or late swings.
- Tennis: sustained camera loss now pauses the ball, rival, racket input, and cue together. Stable tracking resumes the same rally without catch-up. At portrait edges, the racket head turns into the play area while the grip remains on the tracked wrist. Rendered tests check both pause/recovery and the head's on-screen position.
- Boxing: the shadow round enters from a natural guard sooner, accepts a wider comfortable guard, and names the punch to repeat after a miss. The setup and live cue explain one punch and one defense at a time.
- Verification: 81 lab infrastructure tests, 78 baseball tests, 74 tennis tests, 71 boxing/quickscan tests, 1,494 baseline/candidate comparisons across 24 sessions and 25 seeds, 12/12 rendered browser cases, 3/3 recorded-pixel production camera checks, and all three production builds passed. The three camera checks used the same cropped boxing screen-recording proxy; they verify pipeline operation, not baseball/tennis motion accuracy or phone performance.
- Gate: the 17 blockers are independent reviewed holdouts, required action and negative coverage, and physical-device acceptance for each sport. No release was staged or published. A real phone session is still needed to assess natural swing path, timing fairness, contact audio, comfort, tracking recovery, and sustained play.
- Lint: baseball and tennis changed-file lint exited with warnings. Boxing's focused director and start-guide files passed lint; `BoxingGamification.tsx` retains a large preexisting lint backlog (124 errors). The configured boxing tests and production build passed.

# Gameplay refinement — October 12, 2026

**Current release decision: BLOCKED on real-world evidence; zero absolute gameplay or regression failures. Nothing was staged or published.**

The final scorecard is in `../.artifacts/sports-lab/runs/refinement-2026-10-12-final/index.html` and `report.json`. The private visual review of the user's three October 12 screen recordings is in `../.artifacts/sports-lab/refinement-oct12/user-recordings-review.json`. These recordings remain screen-recording proxies, not holdout or original camera truth.

- Baseball: rebuilt the bat orientation as a continuous loaded, leveling and rising sweep with a wood material that responds to the scene lighting. The first-pitch banner now clears before the pitcher releases, and the action cue appears with roughly 550 ms remaining so a person can react before the 180 ms contact frame. A new rendered case asserts that timing.
- Tennis: restored explicit ball and halo visibility across ready, flight, bounce and reset; moved the serve-ready ball into the camera view; and moved the instruction card below it on short landscape screens. A new browser case checks actual lime ball pixels in both orientations through the whole rally lifecycle.
- Boxing: punches now require image-space hand or elbow motion, which removes false punches during stationary-hand slips and ducks. A held slip can rearm after settling into a new stance. The independently reviewed 10.1–10.7 second slip in the retained proxy now registers at 10.22 seconds.
- Verification: 81 lab infrastructure tests, 75 baseball tests, 72 tennis tests, 71 boxing/quickscan tests, 2,694 baseline/candidate comparisons across 24 sessions and 50 seeds, 11/11 rendered browser cases, 3/3 production camera checks, and all three production builds passed. The camera checks are desktop tests fed with a screen-recording proxy, so their frame times are not phone performance claims.
- Gate: zero absolute failures; 17 missing-evidence blockers remain for independent reviewed holdouts, action and negative coverage, and physical-device acceptance. `sports:release prepare` refused and created no release directory. Virality and natural-motion reliability cannot be inferred from these automated results.
- Lint: changed tennis and boxing detector files pass targeted lint, and the baseball repository's lint exits successfully with warnings elsewhere. Whole-repository tennis lint has an existing `prefer-const` error in `tests/recoveryBlend.test.ts`; whole boxing-app lint reports a broader existing backlog. These are outside this gameplay change and were not silently waived.

# Initial release audit — October 12, 2026

**Framework implemented; gameplay release FAIL. No gameplay tuning or publication was performed.**

The full evidence is in `../.artifacts/sports-lab/runs/release-audit/index.html` and `report.json`. The private corpus, recordings and reports remain ignored by Git.

| Verification | Result |
|---|---|
| Infrastructure/unit tests | 81 passed |
| Baseline/candidate replay | 2,694 paired comparisons across 24 sessions and 50 randomized seeds |
| Simulated 600-second detector timelines | Six action/idle cases completed; no misses or unexpected events in these six cases |
| Rendered browser acceptance | 9/9 passed |
| Recorded-pixel production camera pipeline | 3/3 passed; no page errors |
| Original production builds | 3/3 passed, including their configured checks and boxing tests |
| Normal deploy commands without a seal | 3/3 refused before invoking deployment |
| Prepare current failing candidate | Refused; no release directory created |
| Gameplay source | Unchanged in all three repositories, verified against the initial snapshot |

## What correctly prevents release

Four absolute contract failures:

- Engineered boxing slip-left with stationary hands: 24 unintended events.
- Engineered boxing slip-right with stationary hands: 24 unintended events.
- Engineered boxing duck with stationary hands: 12 unintended events.
- Independently reviewed screen-recording proxy: one visible slip between 10.1 and 10.7 seconds was missed in continuous detector replay. Only the 9.5–11.3-second defense interval was reviewed; this is a proxy regression case, not a general recognition-accuracy measurement.

Seventeen missing-evidence items cover real holdout sessions, required action-class labels, reviewed negative intervals and physical-device acceptance. No user/device evidence has been filled in on the user's behalf.

The baseline and candidate currently contain identical gameplay. These are existing acceptance failures, not changes caused by this framework. Keep these cases visible when the next gameplay tuning begins; do not regenerate labels from detector output or waive failed assertions to obtain a PASS.

## Scope of the passing results

The browser assertions cover barrel leveling, follow-through/recovery continuity, tracking loss, pitch contact, serve intent, racket recovery and scripted boxing exchanges. They do not establish natural movement reliability or sound preference.

Camera tests replay the same cropped boxing screen recording through each application's production-bundled camera pipeline. Baseball produced 194 tracked samples, tennis 483 and boxing 99. This proves those smoke runs operated; it does not establish baseball/tennis movement accuracy. The input remains labeled `screen-recording-proxy`. Desktop timing is not phone performance.

The six long timelines are simulations. Their perfect engineered-input recognition is not a population accuracy claim. The report's holdout accuracy remains **not measured**, rather than displaying a fabricated 100%.

## Implementation locations

- `scripts/sports-lab/`: CLI, production-source detector adapters, corpus validation, metrics, perturbations, snapshots, browser/camera harnesses, recorder, review workbench, reporting and release verification.
- `sports-lab/policy.json`: explicit acceptance policy; `schemas/session.schema.json`: interchange contract.
- `.github/workflows/sports-lab.yml`: infrastructure CI, explicitly not gameplay approval.
- Each companion game: `scripts/sports-release.mjs` and its `package.json` deploy command now require a passing seal.
- `README.md` in this directory: commands, labeling rules, capture/review process, evidence limitations and release workflow.

The deployment wrapper protects the normal local workflow. It cannot prevent a credential holder from using a separate Vercel CLI/dashboard/Git deployment path. No account-wide protection settings were changed.
