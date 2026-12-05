# Sports fluidity refinement — October 11, 2026

The evening recordings exposed motion and state-transition problems that the previous synthetic checks did not cover. This revision changes 20 source/test files across the three existing games. Existing unrelated project changes were preserved with a hash check before applying each file.

## Recording findings

- Baseball: the old barrel briefly flattened at contact, but the upright stance dominated the motion. The hand pivot lacked a convincing lead/release, and tracking loss discarded a committed swing. A visible white polygon during startup came from an instanced trail drawn before its matrices were initialized.
- Boxing: punches did register in the recording, but repeated defensive prompts ended without credit. Measuring the head against the shoulders canceled a natural torso lean. Requiring both hands to settle between mitts also interrupted combinations. A latched defensive movement could persist into a later prompt.
- Tennis: camera shake and FOV kicks on contact disrupted visual alignment; reacquiring a hand after loss could replace the displayed grip position immediately. The T-pose setup also imposed unnecessary friction.

The recordings were reviewed as chronological frame sheets and finer contact/movement sequences. Boxing pose landmarks were additionally re-inferred locally from a cropped recording for diagnosis. Those landmarks are a proxy from a composited screen recording, not original camera data or physical ground truth. The diagnostic replay and personal recordings are excluded from deployment.

## Changes

### Baseball

- 35° tilted swing axis, with the barrel 15° below horizontal at the planned contact instant, mirrored for either stance.
- The handle leads 0.22 world units toward the incoming pitch during the first 55 ms, then travels through a continuous contact path as the barrel releases.
- Contact occurs at 180 ms; the arc has nonzero, continuous barrel velocity through impact.
- Wrist rollover and a high follow-through finish at 500 ms, followed by 180 ms of positional interpolation and quaternion slerp back to the current hand stance.
- An already committed swing completes through tracking interruptions; scoring remains suspended during the interruption.
- The loaded grip follows a smoothed measured hand position; the recovery orientation follows the current stance.
- Ball, halo and instanced trails start hidden until initialized. The same startup correction is applied to tennis.

### Boxing

- A forward punch can be corroborated by elbow travel, opening and depth even when the fist points toward the camera and travels little in the image. Depth alone still cannot score.
- Natural hand retraction rearms the next punch without requiring an exact original pixel or elbow angle.
- The second mitt can appear while the first hand recovers. Both fists no longer have to settle together between a jab and cross.
- Slips use the pelvis when visible, preserving upper-body movement; the shoulders remain the fallback. Visible knees support detection of a knee bend. A fresh defensive prompt establishes a fresh neutral stance.
- Either lateral slip answers a straight attack; hooks require a duck. The defensive response window is four seconds.
- Defensive rearming is specific to the direction of the movement, so a change in standing height cannot permanently latch a lateral slip.
- Punch processing continues through decorative impact effects. Shadow exchanges no longer freeze or shake the camera on contact; trainer hit-stop is reduced to 8–12 ms.

### Tennis

- Removed contact-induced camera displacement, FOV kick and global hit-stop; local racket effects, audio and haptics still convey contact.
- On reacquisition, the displayed grip blends back to the measured hand over 120 ms. The same displayed grip anchors contact, and the blend does not generate swing velocity.
- Setup accepts visible shoulders and the chosen playing hand in a comfortable ready stance, held for 650 ms, without requiring both arms to extend into a T-pose.
- Serve intent and duplicate-sample protection remain intact.

## Verification

- Baseball: 74 tests, production type check and build passed.
- Tennis: 72 tests, production type check and build passed.
- Boxing: 66 tests and production build passed.
- Browser verification at 390×844 checked actual mesh quaternions and positions, not only trajectory helpers: level contact, high finish, continuous recovery, and mid-swing tracking loss.
- Baseball browser checks covered pitcher delivery, tracking pause/resume, Help pause/resume, deliberate contact and handoff to batted-ball physics.
- Boxing browser checks covered stationary/depth-noise rejection, one score per extension, short forward jabs in both modes, tracking pause, complete exchanges, a one-two with the first fist explicitly outside guard, and a torso slip with the head and shoulders moving together.
- Tennis browser checks covered 22 seconds without an automatic serve, loss/recovery without serving, a deliberate serve, and a large hand relocation that blended back without a teleport or camera movement.
- Local source changes and production output hashes are recorded in `.artifacts/sports-fluidity-2026-10-11/`.

The existing large-chunk build warnings remain. These automated and browser checks establish the tested behaviors; they do not establish universal camera accuracy, physical realism on every phone, or superiority to Wii Sports. Physical feel on the user's phone still requires hands-on evaluation.

## Publication

Production builds are staged from the original projects, with 57 public assets total. Only those outputs are uploaded. Previous deployment metadata is retained for rollback. Final deployment identities and live-file verification results are stored in the release artifact directory.

Publication is complete. All 57 live files match the production build hashes. Live mobile launch checks passed for baseball and tennis, and for boxing at 390 px and 320 px viewport widths.

- Baseball: https://ar-baseball.vercel.app/ — `dpl_GaP9L6mszeDuuMWfzxtyxHuq5kCY`
- Tennis: https://artennisgame.vercel.app/ — `dpl_4NdJubjhbbwsCALYXW2teFogZiTF`
- Boxing: https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo — `dpl_CVQorSXZJziiNtwacYJz6HHapRfN`
