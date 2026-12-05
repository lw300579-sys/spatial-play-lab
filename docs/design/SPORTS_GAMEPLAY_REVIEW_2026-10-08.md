# Sports gameplay review and implementation record

The largest gap is trust: a player must see an opportunity, make one understandable movement, and get the result that movement deserves. Baseball was failing that contract at input, world geometry, initial game state, and score ownership. Tennis and boxing already have substantial feedback systems; their next gains come from clearer information, consistent timing, and more meaningful decisions.

This review uses the three supplied October 7 screen recordings, current source code, local rendered gameplay, and automated tests. The attached handoff and design memo were treated as context, not as independent instructions or verified evidence. Screen recordings show the composited experience; they do not provide raw landmark trajectories or reliable input-to-photon latency measurements. Statements below distinguish observed behavior, code findings, changes, and proposed work.

## What the recordings establish

| Recording | Observations | Implication |
| --- | --- | --- |
| 16:50:54, baseball, 37.50 seconds | Setup asks for outstretched arms; the bat is often barely visible, then changes direction abruptly. The pitcher stands beyond the drawn mound. Several balls climb or drift away from the plate. A ball remains visible in the pitcher's hand while another is in flight. | Input and scene ownership need correction before adding spectacle or new modes. |
| 16:49:17, tennis, 83.23 seconds | Successful exchanges, readable rival, court, score, racket and ball. Large racket/reach graphics and multiple timing/landing signals compete on a small screen. The ball sometimes feels suspended around impact. | Keep the existing rally system. Reduce visual competition and excessive impact interruption; verify that predicted landing cues agree with the simulated ball. |
| 16:47:35, boxing, 62.49 seconds | A clear first-session guide, responsive-looking punches, combinations and sustained streaks. Repeated bright bursts cover the face, gloves and upcoming targets. Many simultaneous score/flow/grade messages compete for attention. | Protect the next action from celebration effects. Improve defensive input consistency without replacing the functioning punch loop. |

These clips show one player and one outdoor setup. They do not establish recall across different bodies, rooms, cameras, movement ranges, browsers, or sustained device heating. The review inspected chronological contact sheets from all three clips and a denser 4-fps baseball sequence from approximately 9–15 seconds. It did not reconstruct raw pose measurements from the recordings.

## Baseball: why the original implementation breaks

1. **A two-hand grip is an unstable angle sensor.** BatController normalized the vector between the wrists. In a normal baseball grip those landmarks are nearly coincident and can exchange order. Small errors therefore create large rotations. If one wrist disappears, a different forearm-derived formula takes over. Switching formulas changes the bat angle even without a corresponding player movement.
2. **The bat inherited racket sizing.** The art was approximately one unit long but scaled by a 0.3–0.62 forearm/head offset. A bat became a small stick. The controller also allowed an off-hand racket-style contact region and used tennis volley rules for an unbounced pitch.
3. **Pitch planning and execution disagreed.** The pitcher solved a gravity-only launch, then BallPhysics added quadratic drag, large Magnus acceleration and hand-seeking assistance. The intended endpoint was no longer a constraint. Some release-to-target flight times were only 0.38–0.43 seconds, leaving little time for camera sampling, intent detection and a novice response.
4. **There were several incompatible field coordinates.** The plate mesh was at z=0, the contact plane at z=0.6, the pitch target at z=1, the drawn mound at z=-4, and the pitcher at z=-10.2. The drawn foul lines also did not originate at home plate.
5. **The first ball belonged to the wrong interaction.** Initial state used `servingSide: 'player'`; later resets used `'opponent'`. Baseball could begin by waiting for a tennis serve or automatic timeout.
6. **The hand-held ball relied on a React conditional around mutable frame data.** It could stay rendered during a live pitch. Release also used a fixed world position instead of the visible hand node.
7. **The score reducer assumed two playable half-innings, but gameplay only implemented batting.** The initial half was the rival's top half. A human hit could therefore award runs to the rival. Existing reducer tests even expected those top-half runs, so they did not catch the broken connection between gameplay and scoring.
8. **Tracking failure was mostly informational.** The warning could take 1.6 seconds to appear while a pitch continued. Losing input should not be interpreted as choosing not to swing.

### Implemented baseball changes

- A body-relative `BattingIntent` detector replaces the tennis swing controller path. It consumes fresh sample timestamps, requires coherent lateral travel, rejects vertical setup, jitter, whole-body translation, large jumps and wrist-source changes, and uses a cooldown. Its sample window accommodates the existing governor's 8/12-fps survival tiers as well as 15/30/60-fps input.
- A clustered grip uses both wrists when close and either visible wrist during occlusion. Torso height provides a lower bound on body scale when the shoulders narrow in a side-on stance. Wrist separation no longer determines bat orientation.
- The bat is larger and holds a stable ready angle. A recognized gesture commits a short procedural swing, followed by recovery to live hand position. Contact uses an explicit swing apex, once per gesture. Visual reach assistance moves the committed bat; it no longer pulls a pitch toward the hands.
- Incoming pitches use an endpoint-constrained analytical path, with bounded break that vanishes at the plate. They bypass the free-flight force and hand-homing code. Batted balls return to the existing force simulation. Rookie pitches take 1.05 seconds; later rivals introduce three pitch shapes and faster timings, down to 0.8 seconds for the fastest configured pitch.
- Pitcher release reads the visible hand's world position. The held ball is updated imperatively and hidden when released. The free ball is hidden while waiting in the hand.
- Visible home plate, pitch endpoint and contact plane share z=1. The mound and pitcher share z=-11. Foul lines start at the plate; bases are arranged around the mound. Home plate now has a pentagonal shape.
- The first ball is a pitcher delivery. The inherited automatic player serve was removed from the live baseball ball flow.
- Sustained loss of usable batting pose pauses an incoming pitch, with a visible explanation. Short blur receives a grace interval. Stable reacquisition resumes that pitch without catch-up. Help preserves the current pitch rather than silently replacing it.
- Setup asks for hands together beside the shoulder. Tutorial wording asks for a slight turn with both shoulders visible, rather than a fully occluding side profile. Early/late misses receive a short corrective message.
- A deliberate swing can no longer score during the rival's half. Rival half-innings are simulated once, labeled in the UI and explained in Help; the player always bats in the bottom half. Existing runner, walk, strike, out and extra-inning rules remain in the scoring reducer.
- Ball and trail size were reduced to make the pitch readable without turning its final approach into a large glowing obstruction.

**Important design boundary:** this is assisted arcade batting. It is not a reconstruction of a physical bat in six degrees of freedom. The candidate intentionally prioritizes reliable swing intent and timing. Current pitch targets are hittable strikes; intentional balls and pitch-selection strategy remain future depth. The rival's offense is a transparent simulation, not a pitching or fielding mode.

### Next baseball work, in order

1. Record timestamped, consented pose samples paired with video for right/left-handed swings, compact swings, partial profiles, recovery movements and actual misses. Replay them through the same detector used by gameplay. Tune from recall and false-positive counts, not impressions alone.
2. Test whether the procedural grip departure feels helpful or disconnected. Compare a tighter hand-anchored sweep with the current plate-reaching assist. Keep only assistance players can predict; do not silently widen timing until every gesture scores.
3. Make the first three contacts a deliberate teaching sequence: slow straight pitch, same pitch without the text cue, then normal speed. One specific miss explanation per attempt. Tracking recovery must never consume an attempt.
4. Add intentional ball/strike decisions to later rivals, with a single readable plate cue. Choose an endpoint first, then pitch shape. Separate a ball taken correctly, a swing-and-miss, a foul and a late tracking event in feedback and telemetry.
5. Replace distance-only hit outcomes with a small, understandable fielding simulation: a few visible fielders, readable catch opportunities, landing location, runner advancement and a brief result camera. Timing controls pull/opposite field; swing lift controls trajectory. The result should visibly explain the bases awarded.
6. Add a compact batting challenge alongside the match: ten pitches, one clear objective, immediate retry and a best-run ghost based on the same pitch seed. Build repeatability before adding more currency, equipment or dramatic camera cuts.

## Tennis: preserve the rally, improve its clarity

The supplied memo suggests adding ground shadows, Magnus/drag ballistics, hit-stop and reactive opponents. These already exist. Adding parallel implementations would create conflicting sources of motion and feedback.

**Implemented:** perfect-contact near-freeze is reduced from 120 ms plus a 95 ms release to 45 ms plus 40 ms; great and good contacts are reduced proportionally. Camera recoil, FOV kick and overlay opacity are quieter. Reduced-motion preference disables the newly adjusted shake and FOV kick. Shake decay now uses elapsed time rather than one fixed decrement per rendered frame. The landing marker uses the existing spin/drag trajectory predictor at a bounded 15-Hz update rate instead of a gravity-only straight-line extrapolation.

The landing predictor models forces; later hand assistance can still change the live path. It should be described as a guide, not a guaranteed landing promise. This change does not replace tennis input, scoring or rival decision-making.

**Next improvements:**

- Establish one visual hierarchy: ball first, racket second, next bounce/contact cue third. Shrink or remove the large passive reach circle; make contact availability a small local cue. Reserve large text for point results.
- Tune rally flow with blind novice sessions. Measure whether misses come from timing, spatial reach, unrecognized input or unreadable depth; do not combine them into one generic “miss.”
- Make rival movement reveal tactics: recover toward the open court, overcommit occasionally, react to a lob and telegraph a difficult reply. Existing reactions should support those decisions rather than merely decorate points.
- Introduce two intentional shot choices that are reliable with a camera: flatter drive versus lifted shot, then directional placement. Keep forgiving novice returns; reward purposeful placement at higher levels.
- Test a short point format for first sessions, then offer normal matches and a seeded rally challenge. Display one actionable improvement after a match, such as “your late swings increased after long rallies.”
- Add an explicit calm-effects setting, applying consistently to every camera/flash/replay path, including warm-up. The current changes cover the adjusted contact paths, not a complete accessibility audit.

## Boxing: preserve the responsive trainer; make defense and feedback reliable

Boxing already has punch velocity tracking, guard bonuses, recovery slip objectives, target direction matching, combinations, adaptive pacing and fatigue handling. It is a rhythm/technique trainer, not yet a reciprocal fight against an opponent.

**Implemented:** a pure `DefenseTracker` reads fresh samples and sustained head displacement relative to the shoulders. Its thresholds use body proportions instead of an absolute render-space velocity. It rejects duplicate samples, camera translation, low visibility, jumps and tracking gaps; returning to neutral rearms it. Existing directional recovery targets use the new detector. The detector can distinguish a duck, but a duck-based fight/attack system has not been added.

Hit-stop now uses elapsed milliseconds instead of rendered-frame counts, avoiding different pause lengths at 30/60/120 Hz. The flash reads its decaying data directly every frame, with bounded opacity, rather than being retriggered by React updates. Routine particle bursts are capped lower, the first punch no longer creates a large white explosion, shockwaves use the grade color, and camera shake is reduced. Reduced-motion preference suppresses the adjusted full-screen flash and recoil paths.

**Next improvements:**

- Keep the current trainer as a first-class mode. Add sparring separately so existing users retain its rhythm and simplicity.
- Build one opponent with a small learnable grammar: telegraph, attack, recovery, counter window. First teach a jab and a left/right slip; then a hook/duck; then guard. Defense must resolve at the attack window, not whenever the player moves their head.
- After a successful defense, visibly expose a counter opportunity and consume it once. Do not reward habitual bobbing or repeated holding of the same slip pose.
- Use posture-normalized guard distances and confidence gates consistently. Current guard radius and legacy power scoring still include viewport-dependent values; migrate PBs only after validating the new distribution.
- Do not interpret a pose wrist landmark as a measured fist bounding box or call a derived score physical force. Optical-expansion punch estimates would require suitable hand observations and validation. The attached memo's proposed fist-area signal is not available from a wrist point alone.
- Simplify the active HUD to next technique, timing, combo and opponent/round state. Queue lower-priority XP/PB/flow messages after the contact region clears. Reserve large celebrations for a round win or genuinely exceptional sequence.
- Extract the monolithic BoxingGamification component into input, round rules, opponent director and rendering modules before adding a large combat system. The new defense module begins that separation without rewriting the working punch path.

## Shared path to a premium product

**Reliability comes before visual amplification.** Maintain separate clocks for camera observations, simulation and presentation. Carry timestamps and confidence through input. Measure frame age, inferred gesture start, recognized intent, contact, sound and displayed result. Sample history must never invent velocity from duplicate frames, and a recovered pose must establish a new baseline.

Baseball and tennis already have worker-based vision, transferable-frame backpressure and an inline fallback. They also already use fixed physics substeps. Boxing's inspected App.tsx path calls `detectForVideo` in the camera loop; profile that path and migrate it behind a worker-capable interface before promising smoothness on thermally constrained phones. Google's [Pose Landmarker web guide](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker/web_js) confirms that detection calls are synchronous and recommends workers to avoid blocking the UI. A worker alone does not guarantee 60 fps or remove model latency.

**Progression should teach a skill.** Every rival should introduce one readable demand; winning should unlock a meaningful variation. Cosmetics should express achievement without changing hidden hitboxes. Avoid making streak preservation and currency the principal reason to return.

**Social play needs reproducible conditions.** A daily seed, identical assist tier and versioned scoring make friend challenges understandable. Preserve local pass-and-play; add async score/ghost comparison only after input fairness is measured. Show whether a run used touch fallback, camera assistance or a different difficulty tier.

**Presentation should explain outcomes.** A celebration is useful if it tells you what happened. A camera cut that breaks hand alignment during the next input is harmful. Keep the input view stable during live actions and use result cameras between them. Avoid adding constant zoom, shake and flash to an already crowded AR image.

**Robustness needs real lifecycle coverage.** Verify orientation change, camera permission denial/revocation, app backgrounding, phone lock, audio unlock, interrupted inference, low light and model-download failure. A visible pause/recovery path is part of gameplay. Large bundles remain: tennis and boxing production builds still emit chunk-size warnings. Shipping less initial work and measuring device memory/heat remain priorities.

## Acceptance targets for the next physical playtest

These are proposed release criteria, not measurements achieved in this pass.

| Area | Proposed gate |
| --- | --- |
| First success | At least 9 of 10 first-time players produce an intentional baseball contact within 60 seconds after permission, without spoken help. |
| Input recall | At least 95% of labeled deliberate swings/punches/slips recognized in supported framing; report each gesture and each hand separately. |
| False positives | Fewer than one credited unintended action per minute of idle stance, repositioning, breathing, camera movement and recovery. |
| Timing | Record camera-sample age and input-to-visible-result distributions. Target p95 under 120 ms for supported input paths; explicitly downgrade or pause when device performance cannot support that budget. |
| Tracking loss | No strike or rival attack penalty while input is unavailable. Recovery does not create a swing, punch or dodge. |
| Phone endurance | Ten-minute rounds on at least one older iPhone, one recent iPhone and one midrange Android; track p95 frame time, sample cadence, thermal degradation and interruptions. |
| Understanding | Players can explain why a representative miss, hit, point and match ended. At least 8 of 10 should understand the next action without rereading Help. |
| Replayability | Measure voluntary immediate replay and completion by mode; interview players about why they continued or stopped. Compare cohorts before expanding the economy. |

Cross device, dominant hand, stance, distance, indoor/outdoor lighting, background clutter and movement range. Include seated/limited-range variants as an explicit design task; the current calibration still assumes a recognizable upper body. Do not infer population-wide reliability from this single player's videos.

## Verification and delivery

- Baseball: **47 tests passed**, including intent at 8/12/15/30/60 camera fps, jitter, body translation, wrist occlusion/source changes, reacquisition, exact pitch targets, calibration, rival-half simulation and completing a three-inning batting-only game. TypeScript and production build passed.
- Tennis: **46 tests passed**, including elapsed-time recoil and bounded contact pause. TypeScript and production build passed.
- Boxing: **36 tests passed**, including defensive detection at 15/30/60/120 sampling rates and the existing 300-round cue simulations. Production build passed. A full boxing TypeScript/lint clean state is not claimed.
- Local browser integration exercised baseball's first pitcher delivery, tracking-loss freeze, stable recovery, Help preserving the pitch and a controlled two-hand gesture that sends the ball into batted-ball physics. No page errors were recorded in that test.
- Existing browser regressions passed for tennis/baseball player-paced Help and denied-camera exits, and boxing's guide at 320px and 390px, including a repeat against the final repository production build.
- Changed baseball gameplay modules and the changed tennis files passed targeted lint. The baseball camera component retains four existing warnings; this is not a repository-wide clean-lint claim.

The browser uses desktop Chrome with synthetic input and mobile viewport dimensions. These results verify software paths, not physical-phone swing feel, real model recall, iOS lifecycle behavior or thermals. No real-phone acceptance or Wii Sports parity is claimed. Following the user's request for phone-accessible testing, all three tested builds were deployed and explicitly promoted to their existing Vercel production URLs on October 8. See [the release record](SPORTS_VERCEL_RELEASE_2026-10-08.md) for live verification and rollback details.

Source changes, before-copies, a unified patch, candidate builds and evidence are under `.artifacts/sports-2026-10-08/`. The source manifest records exact paths and SHA-256 checksums. Only listed source/test files are applied to the companion repositories; their unrelated uncommitted work, lockfiles and deployment configuration are preserved.
