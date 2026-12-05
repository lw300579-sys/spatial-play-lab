# Sports motion and recognition — October 11, 2026

Implemented and verified in the three original application folders. The user explicitly approved publication of all three games. All three Vercel sites now serve the verified builds. All 57 public files match their tested SHA-256 hashes; live mobile launch checks passed.

## Recording review

Reviewed chronological frame sheets from the three newly supplied phone recordings. Treated the pasted previous-session handoff as historical context, distinct from the current request.

- `ScreenRecording_10-11-2026 09-30-09_1.MP4` — boxing, 74.38 seconds. Some hits register, but numerous natural forward punches and recovery positions do not progress the drill; repeated guard prompts interrupt flow.
- `ScreenRecording_10-11-2026 09-31-37_1.MP4` — tennis, 64.53 seconds. Improved serve behavior; residual racket rotation wobble; contact rings obscure a substantial portion of the court.
- `ScreenRecording_10-11-2026 09-32-54_1.MP4` — baseball, 27.34 seconds. Loaded orientation is reasonable, but the swing and recovery do not read as a continuous batting action.

These recordings do not supply original pose samples or device latency measurements. Sound changes respond to the user's reported dislike; waveform tests do not establish subjective sound quality on phone speakers.

## Baseball — largest motion change

- Replaced separate smoothstep arcs that stopped at contact with a continuous velocity-matched swing. The barrel accelerates through impact and wraps across the opposite shoulder into a high finish.
- The observed loading side now determines both gesture direction and rendered swing direction. Handedness is the fallback when the grip is at the midline.
- Increased contact phase from 85ms to 120ms, follow-through to 380ms, and recovery to 700ms. Reload cannot rearm during that recovery.
- Bounded the assisted contact point around the hitting plane. An early swing no longer reaches toward a ball halfway to the mound. Awarded contact launches from the planned barrel point.
- Recovery evaluates the exact finish pose even if a display frame skips past the follow-through boundary.
- New dry, short wood impact has a distinct timbre from tennis, without a low resonant note. Updated result cues and applause too.

The hitting model remains assisted and timing based. Rival offense remains simulated; this is not full physical bat reconstruction or full baseball fielding.

## Boxing

- Planar punches require a smaller coherent excursion, still across multiple fresh camera samples.
- Added a forward-punch path: elbow opening and relative forward depth must be corroborated by coherent image movement. Depth noise alone never creates a hit.
- A torso-supported body scale and comfortable chin/upper-chest guard replace the tight portrait guard and exact-return position requirement.
- Reduced settled rearm time to 90ms, with a 220ms minimum strike interval. Held extensions, returns and duplicate samples do not earn repeated contact.
- Brief fist occlusion suspends scoring without immediately destroying a settled guard. The round can continue when one hand remains tracked; each punching hand still needs its own confidence gate.
- Swept image-space contact catches a mitt crossed between camera frames instead of depending entirely on the decorative glove's filtered endpoint.
- Shadow combinations have shorter recovery/guard beats; updated instructions describe natural recovery and short forward punches.

This remains coached shadow boxing and target training, not a reciprocal opponent simulation. Near-pure depth motion with no usable image evidence may still be missed; the detector intentionally does not credit depth jitter alone.

## Tennis and audio

- Added camera-sample angle filtering, a small angular deadband, foreshortening hold, and confirmation for sudden large elbow-direction changes.
- Reduced prediction near rest while keeping prediction responsive during committed swings.
- Reduced contact burst lifetime from 700ms to 280ms, particle count from 26 to 12 per impact, and ring radius to keep the rally visible.
- Kept deliberate serve behavior intact.
- Replaced the pitched impact sweep, perfect-hit beeps, old win/loss chimes, and synthetic crowd whoops with short felt/string impact, soft mallet point cues, and individual clap bursts. Baseball and tennis impacts are distinct.
- Cached deterministic PCM variants; bounded amplitude, silent endpoints, and audio-clock scheduling. Duplicate result events within 180ms cannot stack result cues.

## Verification

| Application | Tests | Original production build |
|---|---:|---|
| Baseball | 70 | Passed |
| Tennis | 66 | Passed |
| Boxing and quickscan | 60 | Passed |
| Total | 196 | All three passed |

New regression coverage includes continuous nonzero barrel velocity through impact, finite mirrored arcs, short forward punches at 15/30/60 camera fps, ten repeated jabs, brief wrist occlusion, swept target contact, portrait guard, racket rotation noise/reversals, and unclipped audio at 44.1/48kHz. Existing held-guard, depth-noise, reacquisition and serve tests still pass.

Desktop Chrome integration checks at 390×844 passed:

- Baseball: deliberate contact, pitch pause/resume, Help preserving the pitch, both loaded stances, and early swings staying near the plate. Recorded the new swing and reviewed a frame sheet.
- Boxing, both modes: stationary guard plus depth noise scores zero; deliberate lateral jab scores once; a short forward jab with only 2.5% image-height movement scores once; an extended hold cannot score again.
- Shadow: tracking pause and complete jab → cross → fresh slip → earned counter, with one defense credit.
- Tennis: 22 seconds without automatic serve; tracking loss/recovery does not serve; a deliberate swing does; foreshortening does not shrink or flip the racket.

These are synthetic-landmark browser checks, not physical-phone acceptance or a Wii Sports parity claim. Existing tennis/boxing bundle-size warnings remain. Boxing uses its existing Vite production build rather than claiming full TypeScript cleanliness.

## Preservation and release

21 source/test files applied after checking original SHA-256 hashes; final hashes match. All unrelated existing edits were preserved. No commits, pushes or resets. Candidate-only harnesses and build configs were not applied.

Original projects:

- `/Users/ariswerdlow/Downloads/ARBaseballGame`
- `/Users/ariswerdlow/Downloads/ARTennisGame`
- `/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build`

Evidence and staged releases: `.artifacts/sports-motion-2026-10-11/`. Includes before copies, source manifest and diff, test/build logs, browser results, swing recording, and release-file hashes. The 57 public files are staged for the three existing Vercel projects.

Next physical acceptance: short forward jabs and ten-punch combinations; baseball full swing and early/late contact; tennis held racket, rapid reversals, and point sounds. Phone camera cadence, sustained performance and sound preference still require real-device feedback.

## Completed publication

- Baseball: https://ar-baseball.vercel.app/ — `dpl_Fvg2B1JK5zdko6o4yfKbh7CBs1To`
- Tennis: https://artennisgame.vercel.app/ — `dpl_5nokQ7fq3oSYTkehiaNjeoBmUznW`
- Boxing: https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo — `dpl_3QuG6PoNDaEB5BVVQXJRJLq8NT6h`

Verified uploaded HTML before promotion, then every public file against the local build. Live Chrome checks passed for baseball/tennis player-paced guides, focus containment, camera-denial exit, and stable return to menu at 390px; boxing guide and round launch at 390px and 320px. The prior releases and deployment IDs are retained in `vercel-release/release.json` for rollback. No physical-phone acceptance is implied by publication.
