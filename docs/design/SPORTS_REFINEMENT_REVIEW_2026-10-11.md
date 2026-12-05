# Sports gameplay refinement — October 11, 2026

Implemented in the three original application folders and subsequently published to all three Vercel sites; see the follow-up publication record below. No commit, push, or repository reset was performed. The pasted handoff was treated as historical context, not publication authorization or current verification.

## Recording review

Reviewed chronological frame sheets from all three supplied phone recordings:

| Recording | Sport | Duration | Observations |
|---|---|---:|---|
| `ScreenRecording_10-10-2026 15-27-34_1.mov` | Boxing | 61.93s | Score rises during near-stationary guard; shadow cues cycle rapidly; trainer has overlapping feedback. |
| `ScreenRecording_10-10-2026 15-29-05_1.MP4` | Tennis | 72.42s | Racket changes size and direction sharply; large changes appear around arm foreshortening and contact. |
| `ScreenRecording_10-10-2026 15-30-36_1.MP4` | Baseball | 31.40s | Loaded barrel does not consistently lean toward the player; pitcher sits low beneath unused upper space; field is muted and sparse. |

Recordings support visual observations, not raw pose reconstruction or an end-to-end latency measurement. Frame sheets are saved under `.artifacts/sports-refinement-2026-10-10/video/`.

## Boxing

The previous detector measured three-dimensional wrist speed, including noisy monocular depth; proximity could bypass the main punch gate. A moving hand could be credited again on later frames. Anatomical intent existed only as telemetry. Shadow sequencing treated disappeared/missed targets as completed punches.

- Added a pure `PunchIntent` detector shared by both modes. It measures body-relative image motion in shoulder-width units and excludes inferred depth.
- Requires a settled guard, coherent movement across at least two moving samples, meaningful displacement, and departure from the guard position.
- A punch opens one short contact window. A hit consumes it; the hand must return to its guard position and settle before another punch.
- Correct left/right hand is required. Removed proximity-based bypass and arbitrary nose-proximity misses.
- Rejects low confidence, large discontinuities and tracking reacquisition. Both modes pause on tracking loss.
- Shadow mode presents one stationary mitt for up to 4.5 seconds, followed by a recovery beat. Misses repeat the exchange instead of advancing.
- Guard reset is at least 1.8 seconds, with 450ms of guard. Defense gets up to 2.6 seconds. Hits in shadow mode reward maintained guard rather than a rushed reaction to target appearance.
- Increased cue text size, reduced mitt size and suppressed the trainer timing pulse in shadow mode. Instructions now explain single punches and returning to guard.

This is still a guided shadow drill, not simulated reciprocal sparring. A nearly pure depth-axis punch with little visible image motion can be under-recognized. Thresholds require physical-phone validation across different users and camera conditions.

## Baseball

- Resting barrel direction now derives from the actual grip-to-torso relationship. It leans inward above the shoulder line and back toward the camera; a handedness-only sign is insufficient for mirrored/turned stances.
- The continuous swing begins from that measured resting direction while retaining shared barrel/contact geometry.
- Swing direction comes from the observed loading side, with handedness only as a midline fallback. Requires a short settled reload, rejects backswing direction, and prevents recovery motion from repeatedly triggering swings.
- Fixed camera tilts down further, placing the pitcher higher in portrait while keeping the plate visible. It remains independent of live pose noise.
- Added brighter turf and clay, grass cuts, a grass infield, home dirt circle, colored pennants and a 120-instance crowd rendered in one instanced draw.
- Updated instructions to explain the settled reload.

Batting remains assisted and timing-based. It is not physical six-degree-of-freedom bat reconstruction. Existing simulated rival offense and other scoring/fielding limits remain.

## Tennis

- Racket scale uses shoulder width instead of foreshortened forearm length, and holds scale when shoulders are uncertain.
- Corrected portrait aspect handling for racket roll. Holds orientation when the forearm has no reliable projected direction rather than amplifying tiny noise into a flip.
- One-Euro derivative uses consecutive raw inputs rather than accumulated filtering error.
- Velocity uses actual sample timestamps, independent of render scheduling. Added a small, bounded, quickly decaying correction on sample arrival.
- Reduced stale-input tolerance, damped tracking-loss coast and reset swing/serve intent on unreliable input.
- Reduced the contact size pulse from 24–40% to 4–8%.

These changes address identifiable sources of jitter and lag; physical camera latency and sustained mobile performance were not measured.

## Verification

| Project | Automated tests | Original production build |
|---|---:|---|
| Baseball | 60 passed | Passed |
| Tennis | 55 passed | Passed |
| Boxing and existing quickscan checks | 50 passed | Passed |
| **Total** | **165 passed** | **All three passed** |

Targeted lint passed for the changed baseball tracking, bat, field and new regression test files. Boxing's Vite build is not a full TypeScript-cleanliness claim. Existing tennis and boxing bundle-size warnings remain.

Chrome integration checks at 390×844:

- Boxing: 6.5 seconds of held guard plus depth noise produced zero hits in each mode. A deliberate jab scored once; holding the extension did not score again. Tracking loss paused shadow cues. Jab → cross → fresh slip → earned counter → reset completed with exactly one defense credit.
- Baseball: first pitch is an opponent delivery; tracking loss freezes the pitch without a strike; stable reacquisition resumes it; Help preserves the current pitch; a deliberate paired-hand swing makes contact and launches the batted ball.
- Bat orientation: observed loading positions on both sides produced inward barrel directions. Unit tests also cover both handedness settings and camera mirroring.
- Tennis: neutral pose waited 22 seconds without serving; tracking loss/recovery did not serve; a fresh deliberate swing did. Foreshortening the elbow-to-wrist segment neither shrank nor flipped the racket.

These checks use synthetic landmarks in desktop Chrome. They do not constitute physical-phone acceptance or Wii Sports parity.

## Files and preservation

Original projects:

- `/Users/ariswerdlow/Downloads/ARBaseballGame`
- `/Users/ariswerdlow/Downloads/ARTennisGame`
- `/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build`

17 source/test files were applied after checking every original against its preserved pre-edit SHA-256. Unrelated preexisting changes were preserved. Candidate-only test harnesses and build configuration changes were not applied.

Evidence: `.artifacts/sports-refinement-2026-10-10/` contains `before/`, `candidates/`, `source-manifest.json`, `gameplay.patch`, `applied.json`, browser scripts/results, screenshots and original build logs. The artifact directory retains October 10 because work began with those recordings; final application/verification completed October 11.

## Next physical acceptance

Before claiming release quality, test on the user's phone:

1. Boxing: hold guard for 20 seconds with zero scores; throw ten deliberate punches with ten credits; test short jabs, hooks, returns and missed cues.
2. Baseball: confirm barrel direction in both batting stances; take five pitches without swinging; verify setup/backswings do not fire; compare deliberate contact and early/late feedback.
3. Tennis: hold and rotate the forearm toward the camera; check scale/orientation stability, quick reversals and tracking recovery; verify serves remain intentional.

The implementation pass initially stopped before publication. The follow-up publication is recorded below.

## Follow-up publication — October 11

After the user clarified that the public Vercel sites must be updated for phone testing, all three verified builds were deployed and promoted:

- Baseball: https://ar-baseball.vercel.app/
- Tennis: https://artennisgame.vercel.app/
- Boxing: https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo

All 57 public files match the staged SHA-256 hashes (14 baseball, 14 tennis, 29 boxing). Uploaded HTML was also checked before explicit promotion. Deployment identities and the previously live rollback releases are saved in `.artifacts/sports-refinement-2026-10-10/vercel-release/release.json`. No physical-phone acceptance is implied by publication.

Live Chrome smoke checks passed for baseball and tennis onboarding/camera-denial exits at 390px, and boxing mode selection/round launch at 390px and 320px.
