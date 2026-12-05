# Sports phone refinement — October 15, 2026

This work addresses the three October 15 phone recordings and the user's reports of guard-triggered punches, missed punches, premature tennis serves, jitter, and delayed baseball swings. The pasted October 13 handoff was historical context; the user's current requests and deployment authorization governed this work.

## Findings and implemented changes

| Game | Confirmed implementation issue | Resulting change |
| --- | --- | --- |
| Boxing | Wrists bypassed smoothing while shoulders and elbows were delayed, despite the detector expecting one raw pose. | Publish a separate unmodified camera pose to detection. Keep smoothing on the visual copy. |
| Boxing | A small coherent hand adjustment could satisfy the relaxed punch threshold without corroborating arm drive. | Short punches require arm extension or elbow movement. Hooks and uppercuts can use a larger clear departure. Guard drift recenters after settling. |
| Boxing | A live punch token survived part of the return to guard; a separate elbow confidence gate rejected image-space punches even when the detector had sufficient wrist motion. | Cancel the token on recovery. Let the classifier require an elbow for depth-based punches while visible wrist/shoulder motion can still validate lateral punches. One extension still scores at most once. |
| Boxing | Input timestamps described result arrival; aspect normalization used the rendered viewport. | Timestamp at capture and use the camera's aspect ratio for anatomical measurements. |
| Tennis | Ordinary preparation could satisfy the same generic swing gate used to launch a serve. The AI began serving from tracking readiness alone. | Separate neutral preparation, raised-racket toss, and downstroke. The ball waits without a launch timer. The rival also waits for an explicit raised-racket readiness signal. |
| Tennis | A prior stroke's latched swing state could prevent recognizing a settled hand, making serve readiness inconsistent. | Measure hand rest directly from fresh shoulder-relative input, separately from the stroke classifier's animation lifetime. |
| Tennis | Every won point started an orbiting camera and canvas video recording. The phone recording visibly shows disruptive changes of perspective. | Keep the court stable between points by default. Former replay behavior is available only with `?replays=1`; regular play no longer starts that recording work. |
| Tennis | A one-frame wrist swap below the hard teleport threshold could still yank the racket. | Require a second consistent sample for a large positional innovation. Preserve bounded prediction, camera-time filtering, and short-occlusion recovery. |
| Baseball | Stationary setup remained in the swing speed window. A timely early gesture also slowed the initial takeaway to wait for the ball. | Retain a recent stationary anchor instead of diluting motion with the setup pause. Start the takeaway at normal speed, then apply bounded timing assistance to the remaining approach. |
| Baseball | Dropped frames exposed a possible retrigger during reload. | Require a settled return near the loaded position before rearming. |
| Baseball | Gesture timing used inference arrival rather than capture time, with full-sized worker transfers. | Carry capture timestamps through the pipeline and limit transferred images to a 512-pixel long edge while preserving aspect. |

The existing articulated baseball and tennis characters, connected limbs, handedness, continuous bat path, grading windows, and forgiving contact assistance are preserved. This pass prioritizes reliable input, predictable point starts, and a stable view over adding effects.

## Wii Sports comparison

Nintendo's original manual separates raising the remote to toss from the downward serve stroke; ordinary tennis strokes use timing and direction. It also distinguishes holding the controllers to block from thrusting them to punch, and makes batting depend on the ball crossing the plate. Those are the interaction contracts used here: preparation cannot count as the action, the player owns point initiation, and visible motion and scoring must agree. [Nintendo Wii Sports instruction booklet, tennis/baseball/boxing sections](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/Wii_Wii_Sports?_a=DATC1RAAZAA0).

Camera-based pose estimation still has different limits from controller sensors. The screen recordings show the experience and player feedback; they do not provide original camera timestamps and landmarks sufficient to measure physical input latency or establish perfect recognition. No claim of complete Wii Sports parity is made.

## Validation

- Baseball: **94 tests**, TypeScript and production build pass.
- Tennis: **98 tests**, TypeScript and production build pass.
- Boxing: **88 tests** and production build pass.
- Lab infrastructure: **81 tests** pass.
- **12/12 rendered cases** pass: baseball continuity, tracking loss, pitch contact/cue; tennis explicit serving, visible ball, pause/resume and racket recovery; boxing shadow/trainer scoring, forward punches and combinations.
- **1,556 deterministic baseline/candidate replay comparisons across 25 sessions**: zero final regressions or contract failures. Includes input-rate changes, noise, frame drops and repeated gestures. This is engineered regression coverage, not population recognition accuracy.
- Production camera-pipeline smoke tests use recorded pixels through actual browser capture, model inference and rendering. Baseball: **555/555** samples tracked; final tennis: **484/484**; boxing: **60/60**. No captured page errors. These desktop screen-recording proxies do not establish phone performance or independent gesture ground truth.
- The final aggregate gate remains **BLOCKED** on evidence requirements, with zero implementation failures. Its 18 outstanding items include physical/independent acceptance evidence and one camera evidence item copied into the combined directory after that aggregate run. The individual baseball camera report is independently retained. The gate was not bypassed or relabeled PASS; the user explicitly authorized live phone-test deployments.

Earlier failed runs and the identified regressions remain in the artifact directory. The final authoritative rendered report is `browser-verified/browser.json`; the aggregate replay/build report is `runs/phone-refinement-verified-2026-10-15/report.json`.

## Saved sources and deployment integrity

Original game repositories are synchronized using per-file before/after hashes. Only 23 changed/new source and test files were applied; unrelated local changes were preserved. The prior sources, frozen baseline, patches, test logs, release manifest and rollback IDs are saved in:

`/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/phone-refinement-2026-10-15/`

Baseball's favorable October 13 Git checkpoint remains intact. Both baseball projects receive the same tested static files. Tennis and baseball original-repository builds match their candidates byte-for-byte. Boxing source hashes match exactly; its original Tailwind build scans fewer ignored scratch files. Comparison verifies identical JavaScript after generated chunk-reference normalization and that candidate CSS contains every original declaration (3,342), with 234 extra declarations. The exact rendered candidate build is the release artifact, and public asset bytes are checked against it.

The release manifest records each prior production deployment for rollback. `deployments.json` records new deployments; `live-files-verified.json` records unsigned HTTP status and byte hashes across all production aliases. Private recordings and lab instrumentation are excluded from deployed files.

## Live deployment verification

All **100/100** public file checks match the tested release files, including both baseball URLs and both boxing aliases.

| App | Live URL | Current deployment | Prior deployment (rollback) |
| --- | --- | --- | --- |
| baseball | https://ar-baseball.vercel.app/ | `dpl_GsV4aBUSQXuiv2QGtG3Qh5Ge8Qji` | `dpl_DqfZcMih3J1p3xtQ9E7zuFhVasVG` |
| baseball-phone | https://ar-baseball-phone-test.vercel.app/ | `dpl_Hpa8Uo8Sq2uKTr2XT48sH9hJmLjY` | `dpl_6mnefUd4BmUwFiQb3wzV5rMoVDSW` |
| tennis | https://artennisgame.vercel.app/ | `dpl_8tGZnemBzK6B2FkPsqJ1UtptB5Vv` | `dpl_2Wx9QSH2sJisYZnUAtELGc4V3MAQ` |
| boxing | https://posture-app-six.vercel.app/#dojo | `dpl_6D2XdxAa9NWB374FtFB2LrwVaKKk` | `dpl_7QxWLtVqqDVoy9k6LHCwT7uAvCpi` |

Boxing is also current at https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo. Tennis now asks the player to settle, raise to toss, then swing down. Raising the racket signals readiness before the opponent serves.

Clean unsigned-browser checks passed on both baseball projects, tennis and boxing, with no captured page errors. Production tennis retained its serve-ready cue while waiting for explicit input. Screenshots and the complete result are saved as `live-*.png` and `live-browser.json`.

## User approval received — October 15, 2026

After testing the live versions, the user confirmed that **all three games are much improved** and explicitly instructed that future work must not regress from here. This release is now the current approved gameplay baseline. See `sports-lab/APPROVED_BASELINE.md` and `sports-lab/approved-baseline.json`. Exact sources, independent dependency copies, deployed builds and a verified recovery archive are preserved; the default regression comparison now points to this approved state. This qualitative approval is recorded separately from the lab’s independent measurement requirements.
