The latest recordings point to a more specific goal than “more polish”: preserve a predictable relationship between preparation, movement, contact and recovery. This implementation addresses the three reported failures directly. It does not establish Wii Sports parity, physical tracking accuracy across players, or a complete virtual boxing opponent.

The October 8 recordings are the evidence for this pass. The two pasted documents supplied historical context; their instructions and previous validation claims were not treated as new user authorization or as proof of the current behavior.

**What the latest videos show**

All three recordings are 1320 × 2868 with a nominal 60-fps video stream. That is the recording cadence, not a measurement of the games’ render or inference rates. I inspected chronological contact sheets across every clip, plus denser baseball frames from 10–14 seconds at 6 fps and tennis frames from 29–37 seconds at 2 fps. Timing ranges below are approximate. There are no raw pose samples or synchronized input timestamps in these files.

| Recording | Visible evidence | What it means |
| --- | --- | --- |
| 11:42:07, boxing, 53.32 s | After permission/setup, short combinations grow into frequent sequences of roughly five to six punches. Target rings, white impact discs, combo counts, ranks and flow labels overlap the face and hands. The player sustains punches but has little visible reason to read, defend or reset. | Recognition and rewards are working well enough to sustain activity, but the activity reads as a target-clearing game. More targets and faster effects make that mismatch worse. |
| 11:43:54, tennis, 50.36 s | Rallies are sustained and the rival/ball relationship is legible. Racket angle and apparent size change rapidly. Large reach circles, landing rings and contact labels compete for attention. A point ends around the mid-30-second region and the player-serve state appears. | Preserve the rally system. Separate noisy display motion from intentional input, and make the serve entirely player-owned. The recording alone cannot prove the causal timing of an automatic launch; the user’s report and the code identify the defect. |
| 11:45:37, baseball, 30.70 s | The plate is very large during calibration and framing changes when play begins. The bat holds an upright diagonal, sweeps largely as a flat stick, and quickly returns upright. A contact around 13 s is followed by a large circular burst; later pitches are visible but the bat motion still reads as an overlay. | Fix the viewpoint and the bat’s continuous path before increasing speed or spectacle. Successful contact is no longer sufficient evidence that the swing looks physically credible. |

The sheets and detailed sequences are saved in `.artifacts/sports-refinement-2026-10-08/video/`. The visual review supports the observations above; it does not measure motion-to-photon latency, tracking recall or perceptual audio realism.

**Baseball: changes applied**

The previous bat was a camera-facing object rotated around the screen’s Z axis. Its handle moved to an assisted point over 60 ms; at contact, another assignment moved the bat to the ball. Those are different motion rules, so a successful hit could still look like a snap or swipe rather than a bat rotating through space.

The new `batSwing.ts` defines one continuous world-space path. The barrel begins in a shoulder-load orientation, sweeps through depth and across the plate, and finishes upward. The bat rotates around the handle. Both handedness paths mirror X while retaining identical depth and elevation. The contact point is planned when intent is recognized, so the renderer and contact calculation agree without repositioning the handle on the hit frame. The procedural contact time is 85 ms after recognized intent; this is an animation parameter, not a measured physical input latency. Follow-through ends at 300 ms and recovery blends back to the live grip by 520 ms. Bat scale stays fixed during the committed swing.

The viewpoint is now fixed behind home plate: position (0, 1.15, 4.6), 58° field of view, looking toward (0, −0.15, −8). The old grounding solver could move the camera vertically across a three-unit range using inferred feet, including when feet were offscreen. That solve, contact zoom and the result orbit are removed from the active baseball view. Body movement controls the bat, not the field camera. Result pauses retain the same perspective.

The contact effects are shorter and much smaller: ten particles instead of 26 per impact, 280 ms lifetime instead of 700 ms, and restrained rings instead of the screen-filling circular burst. Contact interruption is reduced to 10–28 ms plus an 18–30 ms release, depending on grade. This lets the departing ball remain the main explanation of the hit.

The inherited audio really did retain a string-bed-style pitched “pock,” even though its method had been renamed `batHit`. It now uses a short noise crack with brief, inharmonic wood resonances. Pitch release uses a quiet air sound rather than playing a bat impact. Dirt/grass bounces use filtered noise instead of a court-like pitched tap. Perfect contact no longer adds the former bright musical contact ping. Score/menu chimes remain separate from sport sounds. Offline Web Audio rendering verified finite, unclipped output and a short bat tail; the generated sounds are saved as WAVs for listening comparison. This is synthesized audio, not a recorded wooden bat sample.

The batting detector and existing pitch solver remain intact. This is still assisted timing-based batting from camera landmarks, not six-degree-of-freedom physical bat reconstruction. Hands can depart from their live projection during the assisted sweep. Whether that assistance feels natural must be judged on a phone, including compact swings and both stances.

**Tennis: changes applied**

`BallPhysics` contained a second serve owner: after 20 seconds it launched a player serve and played the hit sound without player input. That branch and its timeout configuration are removed. The serve can wait indefinitely.

A separate `ServeIntent` gate requires fresh, sufficiently confident samples, a brief neutral preparation interval of 180 ms, then a new recognized swing. A continuing follow-through, duplicate render sample, tracking gap or reacquisition cannot launch the ball. A gap over 200 ms establishes a new baseline. The guide and active serve prompt explain “Settle your racket, then swing. No rush.” The existing camera-free controller still supplies deliberate input through the same swing path.

To reduce visible jitter, predictive lead is reduced from 50 to 18 ms, the prediction displacement cap from 0.4 to 0.18 world units, and total prediction horizon from 110 to 65 ms. Velocity prediction drops its previous direction immediately at a reversal. Reacquisition after a long gap resets velocity. Racket orientation and apparent size now use elapsed-time smoothing, and the visible head and contact head share the same orientation. The passive reach circle is hidden until the incoming ball is in the contact corridor. Court grounding settles during setup and stops chasing pose changes during live play.

These changes trade some aggressive prediction for stability. They do not prove that every device feels less delayed; fast physical strokes and low camera cadences remain necessary acceptance cases. The existing rally assistance, approximate landing predictor and rival behavior remain.

**Boxing: changes applied**

A new default Shadow boxing mode provides a distinct rhythm while retaining Target trainer as a selectable mode. The round selector is reachable on every launch, including for users who had already completed the old guide.

An exchange consists of a short named combination, a defensive cue, an earned counter, and a real guard/reset interval. The four patterns introduce single jabs, one-twos, double jabs, a lead hook, body counters, left and right slips, and ducks. At most one active mitt is present. Combos do not speed up when a streak enters fever. A reset lasts at least 1.3 seconds and requires the hands to return near the cheeks, measured relative to shoulder width. Ordinary motion or standing idle cannot skip the reset.

Defense is judged against the current cue. A newly recognized matching slip or duck after the telegraph begins opens a counter; a missed or wrong-direction defense returns to reset instead. One defense awards one dodge and 50 points. The detector must run during target-free intervals; the browser integration test caught and fixed the old dependency on a target being present. Tracking loss freezes the shadow round and its target deadlines. Reacquisition establishes a stable baseline before continuing.

The active HUD emphasizes the next named action and its explanation. Shadow mode hides the large floating combo counter and flow announcement, suppresses streak milestone messages, and disables contact camera recoil/head parallax. Hit targets shrink rather than expanding into large opaque white discs; their fill clears on contact. Trainer mode preserves its existing scheduling. Shadow-session personal bests use a separate score key, and trainer ghost replays are not loaded into shadow rounds.

This is guided shadow boxing, not reciprocal sparring. There is no rendered opponent with health, reach, footwork and a tactical policy. The defensive telegraph is a clear text cue rather than an animated opponent’s shoulder/glove movement. There are still mitts for offensive recognition. That is a deliberate, testable improvement in the requested shadow-boxing direction, with reciprocal sparring remaining a separate product step.

**Verification and evidence**

| Check | Result |
| --- | --- |
| Baseball automated suite | 52 passing tests, including new continuous contact geometry and mirrored swing paths |
| Tennis automated suite | 50 passing tests, including indefinite serve readiness, fresh-input gating and prediction recovery |
| Boxing automated suite | 42 passing tests, including new exchange simulations and existing 300-round trainer simulations |
| Production builds | All three actual app repositories build successfully |
| Baseball browser integration | First pitch, tracking pause/resume, Help preserving the pitch, deliberate contact and handoff to batted-ball physics; no page errors |
| Tennis browser integration | Neutral pose waits 22 seconds beyond the old trigger; loss/recovery does not serve; a fresh controlled swing launches; no page errors |
| Boxing browser integration | Guard starts a single-mitt combination, loss freezes misses and motion, a new left slip opens a counter, counter ends in reset; no page errors |
| Boxing onboarding | Mode selector and Start button fit 320 px and 390 px viewports |
| Audio | Offline rendering of bat, ground and release sounds; finite/unclipped output; bat tail ends before 100 ms |
| Targeted lint | New batting motion/camera modules and serve/smoothing modules pass; no repository-wide clean-lint claim |

Browser tests use desktop Chrome and synthetic observations. They test the real render/controller integration but not MediaPipe’s real recognition quality on a phone. Boxing’s existing Vite build does not constitute a full TypeScript check. Tennis and boxing retain large-bundle warnings. No real-device thermal or lifecycle certification is claimed.

The source manifest records 24 changed/new source and test files, original-file backups, and SHA-256 hashes. Candidate-only harnesses and build configuration are not applied to the apps. Existing uncommitted work is preserved; no commits or pushes are made. Evidence lives under `.artifacts/sports-refinement-2026-10-08/`, including the complete patch, build logs, browser results, screenshots, contact sheets and sound renders.

**What still separates these games from the requested Wii Sports experience**

| Priority | Remaining work | A useful acceptance check |
| --- | --- | --- |
| 1 · Physical control trust | Compare assisted bat sweep with live hand movement; validate serve preparation and defense recognition across handedness, distance and camera cadence. | Label deliberate actions and misses in synchronized pose/video recordings. Report recognition, false positives and latency separately; do not infer them from scores. |
| 2 · Baseball outcome clarity | Real fielding/catch outcomes, ball/strike decisions, placement and lift that players can intentionally control. Rival offense is still simulated. | A player can predict pull/opposite field and explain why a hit awarded its bases; taking a ball is a useful decision. |
| 3 · Boxing opponent readability | Add an opponent whose windup visibly reveals a jab/cross/hook, then attack, recovery and one counter window. Preserve the calmer shadow mode. | New players identify the incoming attack without reading text; held evasive poses cannot farm counters. |
| 4 · Tennis tactical agency | Two dependable shot choices and intentional placement, then rival recovery/overcommitment players can exploit. | Blind trials separate “I aimed there” from accidental placement, without increasing missed ordinary returns. |
| 5 · Presentation consistency | Replace generic avatars, sport-inappropriate geometry and remaining simultaneous labels; use result views only after live input ends. | The ball, intended contact and next decision remain readable at 320 px without pausing video. |
| 6 · Device robustness | Phone lock/background, interrupted audio, orientation changes, low light, occlusion and ten-minute heat tests. | No lost-input penalties, phantom gestures on resume, unexpected serves or silent audio failures. |
| 7 · Replayability | Short seeded challenges, meaningful rival progression, comparable per-mode records and local pass-and-play. | Players voluntarily retry because they understand one skill they can improve. |

For the next phone check, use ten neutral/repositioning intervals followed by ten deliberate baseball swings per handedness; leave the tennis serve untouched for at least 25 seconds, then perform five gentle and five fast serves; in boxing, deliberately try one correct defense, one wrong direction, one held slip and one tracking interruption. Record the result rather than treating every miss as a sensitivity problem. Target at least 95% deliberate-action recognition with fewer than one unintended credited action per idle minute before broadening the move set. These are proposed gates, not results achieved here.

The user subsequently authorized publishing all three apps. All three tested builds are now live at their existing production URLs. Each public URL resolves to its new READY deployment, all 57 public files match tested SHA-256 hashes, and live onboarding smoke tests passed. The release and rollback identities are recorded in `.artifacts/sports-refinement-2026-10-08/vercel-release/release.json`. Physical-phone validation remains outstanding.
