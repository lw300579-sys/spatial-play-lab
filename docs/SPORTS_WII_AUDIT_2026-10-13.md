# Three-game audit and Wii Sports refinement — October 13, 2026

The three games have a stronger local refinement candidate. Boxing accepts more comfortable deliberate punches, baseball has a wider contact window, and tennis has a shaded, connected athlete instead of a flat neon mannequin. Camera startup and recovery also received targeted fixes. The phone-tested baseball commit `c2234a2d506ac21733fa385fc5dcded0edbb53f4` and its tag remain intact. After the user explicitly requested live deployment for phone testing, all three candidates were published to the existing public game URLs. Prior deployments were recorded as rollback targets.

This is a source, automated gameplay, rendered visual and recorded-pixel pipeline audit. It does not establish that the games now equal Wii Sports on a real phone. The camera input, current rules and presentation still have differences described below.

## Reference study: what to preserve from Wii Sports

I read Nintendo's original Wii Sports instruction booklet and the four Wii Sports creator interviews. These are primary sources, rather than memories of how the game felt or tutorials for later Wii Sports Club editions.

- [Original Wii Sports instruction booklet](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/Wii_Wii_Sports?_a=DATAg1AAZAA0): tennis direction depends on stroke timing and players swing on the approaching side; baseball automates fielding/running and uses three innings and a mercy rule; boxing combines hand punches, guard and body shifting in three one-minute rounds. The manual recommends gentle swings. These are concrete reference behaviors, not measured timing thresholds.
- [Ground-breaking Games](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Wii/Iwata-Asks-Wii-Sports/1-Ground-breaking-Games/1-Ground-breaking-Games-217775.html): the developers iterated hardware and game prototypes together and kept each sport compact while retaining depth.
- [A Question of Realism](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Wii/Iwata-Asks-Wii-Sports/2-A-Question-of-Realism/2-A-Question-of-Realism-217824.html): simple caricatures support identification with the player; coherent character effects matter more than realism.
- [Serving an Imaginary Ball](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Wii/Iwata-Asks-Wii-Sports/3-Serving-an-Imaginary-Ball-/3-Serving-an-Imaginary-Ball--217876.html): intuitive sports gestures invited non-gamers to learn through playing and even mime actions that the game did not detect.
- [Fun to Watch as Well as Play](https://www.nintendo.com/en-gb/Iwata-Asks/Iwata-Asks-Wii/Iwata-Asks-Wii-Sports/4-Fun-to-Watch-as-Well-as-Play/4-Fun-to-Watch-as-Well-as-Play-217921.html): tennis depth includes spin, shot variation, skill progression and a precise rocket serve; boxing emphasizes dodging and earned counters; short training games encourage replay.

My design inference: make the first valid action easy, expose precision through outcomes, show a believable preparation/contact/recovery sequence, and keep failure explanations specific. Forgiveness should absorb uncertainty in setup, reach and camera sampling while preserving deliberate action. The tuning values below are this project's choices; Nintendo does not publish these camera-game thresholds.

## Scope and baseline preservation

Sources audited and updated:

| Game | Checkout |
| --- | --- |
| Baseball | `/Users/ariswerdlow/Downloads/ARBaseballGame` |
| Tennis | `/Users/ariswerdlow/Downloads/ARTennisGame` |
| Boxing | `/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build` |

I traced onboarding, calibration, pose freshness, gesture cycles, contact scoring, ball/pitch flight, opponent behavior, audiovisual contact feedback, pause/recovery, session progression, rendering/performance controls and release evidence. The major gameplay files, camera components, stores, pure rules, tests and existing sports-lab harness were inspected. This is not a security audit of every unrelated feature in the larger posture app.

Before editing, private baseline and candidate copies were created under `.artifacts/sports-lab/`. Exact before/after hashes and per-game patches are retained. The copied snapshots deliberately excluded environment files, Git state, dependency directories, deployment metadata and build output. A separate frozen lab baseline contains the source/dependency identities used for replay. Existing tennis and boxing edits were preserved; the update applied only 16 identified source/test files and checked every original file's starting hash before writing.

## Boxing

### Findings

The core deliberate-punch detector is already much better than a raw velocity trigger: it measures body-relative travel, coherent movement, actual hand/elbow image motion and guarded extension/recovery. Inferred depth alone cannot score. One token is consumed once. Defense uses separate sample-timed cycles and recenters after a held new stance. The default shadow round already follows a combination → defense → earned counter pattern, which aligns with Nintendo's emphasis on defensive play.

The unnecessary precision was in the guard radius, minimum lateral travel and post-detection overlap. A valid short punch could be recognized but miss a shoulder-anchored mitt. Display frames could also run out of the live token just before overlap. Making the whole detector indiscriminate would undo the prior body-shift false-positive fixes.

### Implemented

| Setting | Before | After | Purpose |
| --- | --- | --- | --- |
| Guard distance, shoulder widths | `<1.35` | `<1.60` | Accept the same relaxed chin/upper-chest guard advertised by setup |
| Guard vertical offset, shoulder widths | `<0.65` | `<0.85` | Give the hand more comfortable vertical room |
| Coherent lateral window travel | `0.20` | `0.17` | Recognize a shorter extension |
| Departure from prepared guard | `0.22` | `0.19` | Preserve actual extension while lowering its size requirement |
| Lateral speed floor, shoulder widths/second | `1.25` | `1.05` | Avoid demanding an unnecessarily fast punch |
| Live contact token | `210 ms` | `270 ms` | Absorb one or two display/camera intervals after recognition |
| Shadow mitt radius multiplier | `0.85` | `1.00` | Reduce precision demanded of mitt overlap |
| Trainer mitt radius multiplier | `0.72` | `0.82` | Add moderate trainer forgiveness |
| Radius lower/upper bounds, scene units | `0.32 / 0.85` | `0.36 / 0.95` | Keep overlap bounded across distance/framing |

The stationary-hand image-motion gate, coherence requirement, side matching, cooldown, natural recovery requirement, defense separation and one-token consumption remain. Holding an extended fist cannot hit the next mitt. Depth noise, ordinary jitter, body translation and stationary-hand slips/ducks retain their rejection tests.

An attempted higher recovery-speed ceiling made one jittered sequence recognize a punch 33 ms later. It was rejected, and the original `1.4` recovery ceiling was restored. The final seeded comparison has zero required replay regressions. Thirteen new tests cover short punches from a relaxed guard across both hands, portrait/landscape aspect ratios and 15/30/60 Hz, plus a negative jitter case.

### Remaining gap

This is still a shadow drill and target trainer. Wii boxing's opponent health, continuous blocking, knockdowns, judge decision and reactive opponent tactics are a larger new game mode. A cue director and score cannot honestly be described as that complete duel. The current stable punch/defense loop should become its input foundation; an opponent should visibly telegraph attacks and react to earned counters before health or knockout scoring is introduced.

The live app also smooths some body landmarks upstream while wrists remain raw. That mixing deserves original-camera negative tests during body movement before any further detector relaxation. Synthetic raw-landmark replay alone cannot prove how upstream smoothing behaves on a real player.

## Baseball

### Findings

The saved favorable phone baseline has the correct screen-left stance for a right-handed hitter, a continuous bat centerline and wrist roll, connected grip/arms, tracked preparation and clear articulated players. The current pitch path reaches a shared plate plane, and a single committed gesture owns one contact attempt. This architecture makes timing forgiveness safer to change than the detector or bat path.

The previous contact grade allowed ±170 ms, but animation retiming further constrained recognition to a pitch with 50–350 ms remaining. It rejected near misses that a casual player could plausibly feel were timed correctly. Perfect and great grades already offer a useful precision ladder.

### Implemented

- The outer GOOD grade expands from ±170 ms to ±220 ms. PERFECT remains ±55 ms and GREAT remains ±105 ms.
- The visible swing can meet the ball when the pitch has 30–400 ms remaining, compared with 50–350 ms. This increases the usable pre-plate range from 300 to 370 ms, about 23%. It still refuses a pitch already past the plate and avoids rewinding the ball for a retroactive hit.
- Timing-based spray is normalized across the wider GOOD window. This also softens placement penalties for near misses. It is an intentional candidate change from the phone baseline and needs phone comparison.
- A regression test checks that every previously accepted timing in the prior range retains its grade and contact delay, and that early/late whiffs remain whiffs.
- Camera permission and preview startup now have bounded deadlines, constrained-format fallback, generation checks, disconnect cleanup, canceled model retry timers and visibility-based loop restart. A late camera grant after timeout stops its tracks instead of leaving a hidden camera stream running.

The gesture thresholds, handedness, batter staging, prepared bat direction, follow-through path, pitch speeds and practice slowdown were preserved.

### Remaining gap

The game still simulates the opposing batting half rather than letting the user pitch. Regulation ties continue into extras and there is no verified Wii-style mercy rule in the current store. Those differ from the original game's compact match rules. Fielding presentation is less complete than Wii's visible automatic plays. Replacing the tested batting loop with a large rules/fielding rewrite would be a separate candidate; it should include draw/win/loss screens, pitcher control and outcome choreography tests.

Fresh real-phone checks should compare early, centered and late swings at comfortable effort, then verify low-light wrist blur and side-on shoulder occlusion. The added timing margin is not evidence that pose estimation itself became more accurate.

## Tennis

### Findings

The existing ball/halo visibility, deliberate serve initiation, inward-facing portrait-edge racket, continuous recovery and tracking pause are valuable and were retained. The rival makes one return decision per incoming flight; readable whiffs and reachable deliveries are preferable to rerolling outcomes every frame.

The graphical gap was specific: flat unlit head/body/limbs, a cylinder jersey, simple shoes, simplified arm connections, luminous aura and a filled racket face. Some joint smoothing, spark decay and leaning also depended on frame count. The opponent update clamped its elapsed time to 30 ms, reducing real running pace on slower displays.

### Implemented

- Rival-colored shaded fabric with a rounded jersey profile, neckline and hem trim, separate shorts, visible knee/calf/sock shapes and rounded shoes with soles/laces.
- Warm skin materials with deterministic rival variation, ears and nose, readable eyes/brows/mouth, and a rounded athletic cap. Existing facial reactions and gaze remain.
- Upper arm → elbow → forearm → hand connections on both sides, a wristband and a held racket. The racket has a separate grip, throat, frame and actual crossed strings.
- Stronger neutral/warm lighting and much softer colored rim light/aura. The rival's colors now belong to a uniform, rather than washing the whole character into neon.
- Joint smoothing, head following and spark decay use elapsed time. Lean derives from movement speed. Opponent movement uses a bounded 100 ms frame interval rather than a 30 ms cap, so a low display rate does not artificially reduce its running speed as sharply.
- Antialias behavior matches baseball: enabled by default on low-DPR screens, optional on high-DPR phones. The adaptive quality governor remains.
- Materials and canvas textures have explicit disposal lifetimes, including rival changes.
- The camera timeout helper now cleans up a late stream. Camera disconnect/failure clears stale tracking and attached streams; hiding the page clears pose state before resuming.

No new downloaded asset, model, font or network dependency was added for the character. Portrait and short-landscape rendered views were reviewed; the avatar remains across the far baseline and incoming ball/racket visibility tests pass.

### Remaining gap

This is an AR singles duel with five named rivals and generous reach assistance. Original Wii tennis uses different team/court conventions and a much larger opponent roster. A precise tossed-ball rocket-serve interaction is also different from this game's settle-and-swing serve. The existing serve should remain approachable; a rocket serve should be a clearly signaled optional mastery mechanic with toss visibility and non-automatic initiation tests.

## Shared quality review

| Area | Current assessment | Best next investment |
| --- | --- | --- |
| First action | Guided starts, warm-up and visible cues exist; boxing guard now agrees better with setup | Observe fresh players without coaching; measure time to first intentional hit |
| Motion agency | Deliberate cycles and one-contact consumption are covered | Original camera captures with independently marked intended actions and idle intervals |
| Contact readability | Bat/ball contact and punch feedback are linked to contact; tennis character has clearer shapes | Phone audio/animation timing review at natural effort |
| Loss/recovery | Baseball/tennis pause on sustained loss; boxing freezes cues; camera lifecycle strengthened | Lock/unlock, tab switch, app switch and permission dismissal on iOS/Android |
| Competition depth | Tennis has named rival profiles; baseball pitching is simulated; boxing is a drill | A boxing duel and controllable baseball pitching are the largest rule-level gaps |
| Repeat play | Warm-up, progress and party flows exist | Prefer quick rematches and a clear skill record over more currencies/UI |
| Portrait readability | Ball visibility and cue layout have dedicated browser assertions | Check small phones with real camera imagery, browser chrome and safe areas |
| Accessibility/comfort | Both hands, relaxed guard and gentle short gestures are supported by deterministic cases | Seated play, varied reach/body proportions and camera-free alternatives across all games |
| Performance | Lazy gameplay loading and adaptive governors exist; shaders stay simple | Ten-minute real-phone thermal test; desktop replay cannot certify this |
| Audio | Contact sounds, whooshes and cues are implemented | Device audio review; browser tests cannot establish audibility or preference |
| Maintenance | Changes isolated; baseline retained; font packaging fix untouched | Reduce duplicated camera/control infrastructure after behavior stabilizes |
| Publishing | Current links serve this candidate for the explicitly requested phone playtest | Bind natural-phone acceptance to this exact candidate before promotion |

The highest remaining ROI is evidence from normal play on the actual phone: it distinguishes missed intent from camera loss, excessive thresholds, poor timing cues or target placement. Increasing all tolerances blindly could conceal one symptom while making body movement score or reducing mastery.

## Verification and limits

The final saved checkouts pass 90 baseball, 77 tennis and 84 boxing unit tests (251 total), and all three production builds. The rendered suite passes all 12 cases: bat continuity, bat tracking loss, pitch contact, pitch cue, serve intent, ball visibility, rally tracking pause, racket recovery, shadow exchange, trainer punch, forward punch and flowing combination.

The stress matrix compares the exact pre-edit baseline against the candidate across 24 sessions, 25 seeds and simulated ten-minute soaks: 1,494 paired replays, zero final failures. The initial boxing latency regression was retained in a diagnostic report, then fixed. Severe perturbations and unreviewed proxy footage are diagnostic, not proof of population-level tracking accuracy.

All three actual vision/render pipelines pass a recorded-pixel smoke test using the same existing boxing screen-recording proxy. This checks startup, model/WASM loading, inference, rendering and capture without substituting scripted landmarks. It does not establish tennis/baseball accuracy from boxing footage, independent holdout coverage or physical-phone performance. Desktop frame timing is not reported as a phone performance improvement.

A concurrent tennis replay recorded a 150 ms desktop p95 frame time while other browser/camera jobs were active. An isolated rerun of the identical source and production-test build recorded 16.8 ms p95 with no runtime errors and 615 tracked samples. Both results are retained; this resolves the immediate reproduction check without establishing phone thermal performance.

Builds still report preexisting large gameplay/vendor chunk warnings. No new dependency was introduced. The final combined report has zero failures and 17 remaining evidence blockers, all relating to independent holdouts, labeled action/negative coverage and physical-device acceptance. Natural movement acceptance and sustained phone evidence remain incomplete, so the release gate is not passed. Browser, production-build and camera-pipeline evidence are bound to the saved sources.

Final private reports, patches, screenshots, hashes and rollback copies are under:

- `.artifacts/sports-lab/wii-refinement-2026-10-13/`
- `.artifacts/sports-lab/wii-refinement-baseline-2026-10-13/`
- `.artifacts/sports-lab/runs/wii-refinement-saved-2026-10-13/`

## Focused phone comparison

1. Boxing: use a relaxed chin/chest guard; throw short jabs/crosses; deliberately miss beside a mitt; hold extension; sway with quiet hands; perform a slip/duck and its counter. Confirm comfortable recognition and no extra hits.
2. Baseball: compare the preserved deployed baseline with the candidate; try modest early/center/late swings and intentionally too-early swings. Confirm the wider margin feels fair, and bat/ball still meet visibly.
3. Tennis: check the new rival's face/uniform/racket at actual phone scale; try a normal rally, aimed return, rival whiff and tracking interruption in both orientations.
4. All three: switch apps, hide/reopen the page, deny/dismiss then retry camera permission, and play for ten minutes with frame timing captured. Pair observations with original landmarks whenever available.

Current deployed references remain [baseball phone test](https://ar-baseball-phone-test.vercel.app/), [tennis](https://artennisgame.vercel.app/) and [boxing](https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo). The original `ar-baseball.vercel.app` alias was initially left older, then corrected to the same current build after the user caught the launch-path discrepancy. The existing portfolio link now opens that corrected build. See `TENNIS_PHONE_FIX_AND_BASEBALL_ALIAS_2026-10-13.md` for the subsequent tennis tracking fix and latest deployment IDs.


## Live phone-playtest deployment

On October 13, the user explicitly requested deploying all three games live as the easiest phone-testing workflow. The exact prebuilt production output was uploaded; all 58 checked files (including boxing’s second alias HTML) matched local SHA-256 hashes and returned HTTP 200 without authentication. All three aliases were independently inspected and point to the new READY deployments. No physical-evidence PASS was fabricated and the lab guard was not weakened.

| Game | Live URL | New deployment | Previous deployment / rollback target |
| --- | --- | --- | --- |
| Baseball | https://ar-baseball-phone-test.vercel.app/ | `dpl_6mnefUd4BmUwFiQb3wzV5rMoVDSW` | `dpl_8TamQqLaugF1dPoKCsB6JnRyxHo6` |
| Tennis | https://artennisgame.vercel.app | `dpl_2XWZJNjRbk5xtzWXQiPinCKwViG6` | `dpl_9KyfqtCjZw14egzZEVSjCX6aezPu` |
| Boxing | https://posture-app-nms-projects-e9ba3578.vercel.app | `dpl_7QxWLtVqqDVoy9k6LHCwT7uAvCpi` | `dpl_4CBQeLiV36t6hetzhBkN7MVZZ47g` |

The complete deployment manifests, before/after alias metadata, file verification, and exact rollback commands are retained under `.artifacts/sports-lab/wii-refinement-2026-10-13/live-deploy/`. Previous source snapshots and the favorable baseball Git checkpoint are preserved. Vercel can restore the previous production deployment; longer-term recovery can also use the saved sources if an old hosted deployment is removed by retention. See [Vercel rollback documentation](https://vercel.com/docs/cli/rollback).
