# AR boxing handoff — October 18, 2026

## Start here: the user is not experiencing enough progress

The user wants camera boxing that feels immediate, intuitive, physical, satisfying and compelling enough to play repeatedly, with Wii Sports boxing as the experiential benchmark. Several successive previews have improved narrow test cases, but phone feedback keeps returning to inconsistent registration, timing and occasional automatic hits. Passing more synthetic checks has not produced a clearly noticeable improvement for the user.

Latest request, after delivery of the newest preview:

> “summarize this chat for handoff. i need u to be more creative. this isnt working we are not progressing at least not noticeably. think long and hard how we can perfect this and make it intuitive and addicting and real and up to wii sports level or beyond i will attatch the updated gameplay video with the next handoff summary chat so i want to move seamlessly from here take this as far as it can possibly go”

**The next gameplay video has not been supplied or reviewed yet.** The latest published build below has not received physical phone acceptance. Do not describe the previous recording as a test of the new build. Treat the next recording and the user's lived experience as the primary feedback, with laboratory checks supporting the investigation.

This document is a factual handoff plus proposed next experiments. Sections describing a new interaction model, calibration, rendering alternatives or game design are **recommendations, not implemented features or proof of a diagnosis**. Follow the current user's request and repository instructions when continuing. Do not turn speculative ideas here into claims about the recording.

## Exact current release and workspace

Workspace: `/Users/ariswerdlow/Downloads/My Website`.

**Newest preview:** https://posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app/#dojo

**Same build with local diagnostics:** https://posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo

These are new addresses. Refreshing an earlier immutable preview does not fetch this build. The diagnostic version adds **Save diagnostics**; exported data can accompany a recording. Recording stays in local memory until export; there is no automatic trace upload.

| Identity | Value |
| --- | --- |
| Build ID | `boxing-continuity-2026-10-18-r1` |
| Commit | `597c0904db17d718114c6e61c60824523d6c0db9` |
| Branch in isolated candidate repository | `codex/boxing-continuity` |
| Parent, latest build actually tested in the last supplied video | `bac3002d0c3dab926efd9edb8d5f374ebc267868` |
| Candidate directory | `.artifacts/sports-lab/boxing-continuity-2026-10-18/candidate/` |
| Source SHA-256 | `fc123bb14d956655c61749849652d2684aa9f6cba08e59863cb60cf44be60ef8` |
| Compiled dist SHA-256 | `6767b423fa6817286a6d4d6ba8015eb6d9ce8881998f13fd9963b73c4493fd1a` |
| Vercel deployment | `dpl_8uQghd7ngy3aTQYWg4M9xxbv1ZR9` |
| Existing Vercel project | `posture-app`, `prj_m33sWN1BPmk465brRT7d8MVkbULd` |
| Publication | Preview only; READY; no production promotion |
| Payload | 55 compiled static files, 33,007,354 bytes |
| Physical phone acceptance | **Pending** |

The candidate repository was clean after its final commit. The root workspace contains extensive unrelated dirty/untracked work; preserve it. This game is a nested Vite/React application, not the root Next application. Dependencies are unchanged; the candidate's `node_modules` points to the existing boxing dependency installation. Do not edit the root website instead of this candidate or deploy the root project accidentally.

Before code or deployment work read `sports-lab/APPROVED_BASELINE.md` and applicable `AGENTS.md` files. Root AGENTS also requires relevant bundled Next documentation before writing Next code; it does not make this nested Vite app Next. The frozen October 15 approved minimum must not regress. Use an isolated successor candidate for experiments; keep the exact current release recoverable. Do not overwrite its dist or rewrite its evidence while exploring.

Key handoff records:

- `docs/BOXING_OPTICAL_CONTACT_2026-10-18.md`: full latest implementation, validation and limitations.
- `.artifacts/sports-lab/boxing-continuity-2026-10-18/completion.json`: exact release, publication checks and recovery hashes.
- `sports-lab/phone-checkpoints/boxing-continuity-2026-10-18.json`: current phone checkpoint, explicitly unaccepted.
- Beside completion: `continuity.patch`, `boxing-continuity.bundle`, `boxing-continuity-source-and-build.tar.gz`, `boxing-continuity-harness.tar.gz`.

## What the user has said across this conversation

Initially the user requested comprehensive polish: explain that shadow-mode PERFECT is an opposite-hand guard bonus; useful break recaps; honest hook/body guidance; stable hand identity during fever; readable progression before expanding combinations. They explicitly asked to preserve combination pacing, cue ownership, hand restrictions, token consumption and swept collision.

Successive phone tests then reported:

1. Gameplay became worse and should register as soon as a punch is thrown.
2. A later version looked much better; the top was crowded, and some direct punches still missed. Score/streak/round moved to the bottom.
3. A more permissive version registered real punches better but also credited some unthrown punches; possible glove jitter.
4. Trainer voice worked on Mac but not iPhone and sounded robotic. The newer prerecorded voice was explicitly liked and approved.
5. Multiple October 18 versions still had timing/contact problems; one was clearly called worse. Another was “maybe a little” better but still inconsistent.
6. The newest feedback is that iteration is not producing noticeable progress and needs a more creative, deeper approach.

User approvals earlier in the conversation included concrete corrective preview publications. They do not establish physical acceptance of later gameplay. The last corrective preview publication completed successfully under the ongoing authorized workflow. Do not repeatedly ask permission for local reversible investigation and fixes. Respect actual approval review if a future external action is blocked; do not invent an approval requirement from this handoff.

## What the newest build actually changed

1. **Additional optical short-punch recognition.** Some camera-facing punches have little lateral fist travel and unreliable inferred depth. The new path combines prepared guard, outward wrist motion, independently visible elbow drive/lift, and forearm image compression. A strong first interval can qualify; slower movement needs corroborating samples. Existing successful paths keep their previous onset/recovery behavior. Optical-only hits require corresponding arm recovery before another token. This does not verify boxing technique.
2. **Measured curved-path contact.** Recognition now retains a polyline of measured outward samples for that recognition packet, instead of replacing the path with its endpoint chord. The next new camera packet clears that historical path. This prevents missing an actually crossed point or crediting an unvisited shortcut. Straight two-point behavior is equivalent; no lingering old sweep is introduced.
3. **Hook targets agree with inward instructions.** Shadow hooks are placed 35% across the shoulder span toward the opposite shoulder, rather than outside the throwing shoulder. Trainer mode and other target families retain placement.
4. **Hand identity and rejection explanation.** Mitt labels spell LEFT/RIGHT in stable cyan/lilac accents. An otherwise eligible fresh opposite-hand contact briefly explains which hand to use in the existing cue detail; it earns no points and consumes nothing.
5. **Defense cue presentation.** READ/DEFEND immediately shows the active defense instead of temporarily retaining the previous punch label. Existing detailed knee-visibility guidance is preserved once populated.

Changed modules are `src/boxing/punchIntent.mjs`, `coordinates.mjs`, `contactGuidance.mjs`, `coaching.mjs`, `trace.mjs`, relevant tests, and `src/components/BoxingGamification.tsx`.

Exact byte preservation was checked for `src/App.tsx`, `cadence.mjs`, `defense.mjs`, `contact.mjs`, `shadowDirector.mjs`, `coachVoice.mjs`, `BoxingHud.tsx`, `BoxingHud.css`, dependency lockfile and all 23 approved trainer MP3s. Pacing, sequence rules, hand restrictions, cue fences, token consumption, 270 ms live tokens, collision radius, glove filtering and round progression were preserved this release.

Prior work already includes elapsed-time inference cadence corrections, first-interval punch paths, guard-recovery fixes after stance changes, capped glove prediction, immediate committed-sample glove display, ownership fences, unique tokens, duck/slip continuity, break summaries and the approved voice. Do not assume these features are absent or indiscriminately add another layer of the same fix. See earlier `docs/BOXING_*2026-10-18.md` reports.

## What the tests establish, and what they do not

- 323 application tests pass.
- All 11 frozen-source rendered suites pass, including full rounds/rests/reset, natural one-two scenario, ownership, guard recovery, idle/duplicate protection, defenses, contact guidance, projection and hook placement.
- A controlled flat-depth case scores both hands on the first delivered peak at 133 ms packet spacing. The exact predecessor times out on that case. This proves that particular model-input failure is corrected, not general phone accuracy.
- The predecessor fails 25 of 32 new targeted optical/path checks; the remaining seven negative/equivalence checks pass as expected.
- Final compiled actual-model/camera/audio integration smoke passes. Anonymous public normal and diagnostic browser smoke passes; zero page/network errors and zero native speech calls. These use a desktop camera proxy.
- All 55 public files verified: 52 exact hashes, three HTML files with only the known verified Vercel injection.
- 654 baseline/candidate pairs across 27 sessions have no comparative failures. The separate physical-evidence gate remains **BLOCKED by 28 missing requirements**. It was not bypassed.
- Vite build passes. TypeScript has 177 inherited diagnostics, exactly unchanged; do not call this a clean TypeScript pass.
- All 100 production files across five approved sports aliases still match the frozen baseline.

Synthetic motion, browser callbacks, re-inference counts and a growing passing-test total are not physical punch recall, false-hit rate, iPhone end-to-end latency or proof of fun. Some earlier runs failed or were unstable; the report retains them honestly. The final frozen source/harness passed. Use existing tests as regression controls, not as a substitute for the user's judgment.

## Last supplied recording and evidence limits

Last reviewed file: `/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 16-06-30_1.MP4`.

- 64.723333 seconds; 1320×2868; SHA-256 `337abf473414ae11014e73179dc1de948bf659e9f14b1b45aae04ca2f6346e5c`.
- It tested parent `bac3002`, preview `https://posture-87ykbbqpt-nms-projects-e9ba3578.vercel.app/#dojo`.
- Reviewed all 129 overview samples and 123 focused samples using native timestamps. Complete coverage at `review/coverage.json` under the newest evidence directory.
- Focused windows: 36.2–39.0, 44.5–47.1, 53.8–56.5, 59.8–62.8, 25.4–26.6 seconds.
- Some opening play is fluid. Ducks near 26.2 and 48.6 seconds receive credit. Repeated attempts remain around 36–39, 54–56 and 60–63. Some hook attempts use the opposite colored hand. Do not explain every miss as user error or every overlapping glove as a valid punch.
- Final displayed 29 hits/7 defenses is not an independently labelled accuracy score.

No original phone trace was supplied or found among matching Downloads files. A 1,569-frame local re-inference of the recording suggests a plausible saturated-depth failure, but desktop cropping, overlays, smoothing and sampling change model outputs. It cannot recover the phone's original recognition branch. Its mixed event totals must not be used as physical ground truth or an accuracy gain. New browser smoke screenshots also contain old screen-recording overlays in the camera input; distinguish those pixels from the running build's UI.

## Fresh direction: make the interaction easier to succeed at and understand

The present design stacks several independent obligations: move in a qualifying anatomical way, recover to a qualifying guard, use the required hand, start after the cue fence, overlap the screen target, and do all this while model samples and render frames arrive at different times. Each rule has a reason. Their intersection may still feel arbitrary even if each unit test passes. This is a hypothesis to test, not a finding that every gate is wrong.

The product target should be a clear causal promise: **I throw a deliberate punch with the requested hand, the glove follows me, the mitt reacts where I see contact, and a second deliberate punch works after a natural return.** Difficulty should come from combinations, decisions and defense, rather than learning invisible detector requirements.

Treat Wii Sports as the user's standard for clarity and enjoyment. Do not claim equivalent hardware sensing or benchmark superiority. Camera-only uncertainty must be designed around, not disguised with confidence-sounding labels or extra particles.

### First experiment: an isolated, unscored mitt drill

Build a small developer-selectable practice scene using the real camera pipeline, before changing the entire game. One coach-held mitt, one hand at a time, then easy alternating punches and same-hand doubles. Include a short idle interval and a defense-to-counter transition. Keep the default release and its rules intact.

Separate three observable questions in diagnostics: did the image/model see the arm move; did an intentional extension get recognized; did that extension meet the displayed mitt? Show this distinction in the developer replay, not as a persistent technical panel during normal gameplay. The player should get one short useful instruction at a time.

The drill must make it possible to compare three presentation/control hypotheses with the same input and rules:

| Experiment | Question | Constraint |
| --- | --- | --- |
| Raw measured glove versus current smoothing/prediction | Does a visually steadier glove cost too much apparent alignment or response? | Prediction alone must never create a punch or score. |
| Mitt stable during the deliberate extension versus current motion | Is the player chasing a target that moves relative to their sampled hand? | Experimental branch only; preserve cue ownership and current default pacing. |
| Small directionally honest aim assistance versus exact current placement | Does forgiving a genuine near miss make contact easier to understand? | Require real intent and correct hand; no idle overlap credit or invisible huge hit zone. |

Do not implement all three blindly. Select the first using the new recording and actual trace if available. An empty feature flag with no meaningful experiment is not progress.

### Investigate the whole punch lifecycle, not another isolated threshold

Current `PunchIntent` combines preparation, origin adaptation, several recognition paths, token lifetime, consumption and recovery. More independent OR conditions can improve one clip while making another harder to reason about.

If evidence points to lifecycle failure, prototype an explicit per-hand cycle—preparation, outward commitment, contact opportunity, recoil, ready again—with transition reasons and bounded history. Compare it against current behavior on the same labelled phone packets. The value would be predictable transition behavior, not a rewrite for cleanliness.

Natural recoil deserves special attention. The player should not need to find one exact old guard position or visibly pause after every jab. Conversely, a held extension or small wobble must not produce another punch. Learn whether a fresh outward stroke after observed meaningful recoil can identify the next cycle reliably without requiring an exact guard reset. Preserve the one-extension/one-token invariant. Any changed recovery policy is an explicit experiment with negative controls, not an unnoticed relaxation.

A fixed 90 ms settling requirement, 220 ms timing boundaries, 120 ms tracking-loss reset, variable packet intervals and the live token window can interact. These constants are code facts, not proof of delay in the latest video. Measure transition traces before changing them. At sparse cadence, one missed reversal can matter more than a nominal threshold adjustment.

### Audit one shared timeline and one visible contact geometry

Recognition uses raw landmarks and measured sweeps; point contact can use the displayed glove, which has smoothing and bounded prediction. Targets have render-driven presentation fences and their own motion. Audit these together. A screen recording showing apparent overlap is not enough to know which geometry the scorer used.

Record camera media timestamp when available, submission time, result arrival, pose sequence, target presentation, recognition commitment, contact resolution and visible feedback. Maintain explicit clock-domain conversions. The existing `performance.now() - wristData.t*1000` metric is a partial pipeline metric, not physical camera-to-photon latency.

Ask whether samples, target position and contact are evaluated at compatible times. If a moving mitt creates real temporal mismatch, consider measured relative-motion collision using bounded target history. Do not compare a past wrist sample to a future target without understanding the error; do not invent unsampled motion, reuse old contact history on a later cue, or bypass onset ownership. Current ownership deliberately allows an onset interval that straddles presentation but rejects motion already observed before it. Preserve that property.

Provide one coherent contact response. Test a tiny mitt compression or glove reaction at the confirmed contact, followed by sound and score, using a shared event timestamp. Motion acknowledgement before confirmed contact may be useful, but it must look different from a landed hit and must not award provisional points that later disappear. “More responsive” must not mean automatic fake punches.

### Adapt to the person and phone only where observation supports it

An optional brief “touch these two mitts” setup could estimate comfortable reach, neutral guard range, image-space movement and input noise per hand. It should feel like the first playful exchange, not a technical questionnaire. Body scaling already exists; identify what it fails to normalize before adding calibration.

Use high-confidence samples, robust bounds and a reset path. Do not silently train on missed swings or progressively lower thresholds until everything scores. If the phone cannot see the hands reliably, give one actionable framing suggestion or pause fairly, rather than counting a tracking failure as a player miss.

Profile actual phone cadence and frame stalls, including sustained warm-device play. Determine whether model work, rendering, DOM effects, recording or scheduling is the bottleneck. Keep the freshest usable camera data and avoid backlog. Change worker/model/render architecture only if measured evidence supports it, and test browser/device support before replacing the working pipeline. More prediction cannot recover unseen physical motion reliably.

## Make it compelling after the core interaction is trustworthy

Keep the approved trainer voice. Use short calls early enough to act on, concise confirmation, and breathing room. Avoid piling praise over the next instruction. Keep stable cyan/lilac hand identity and the bottom score HUD. Shadow PERFECT must stay understandable as a guard bonus, not claimed timing or verified technique.

Potential product direction after dependable contact: a coach whose mitt offers a clear invitation, visibly absorbs a hit and returns; a short readable opponent telegraph; a defense that opens an obvious counter; and compact exchanges with a satisfying finish. This can create agency and physical rhythm without making the player read more text or punch faster. Prototype one excellent exchange before building a larger opponent system.

Keep two goals distinct: comfortable everyday play should be easy to control, while mastery can reward cleaner sequences, retained guard, decisions and consistency. An approachable play variant could be explored separately if strict targets remain frustrating. Do not silently remove required hands, cue fences or other explicit user constraints from the current game.

Between rounds, give the existing recap meaning: celebrate one real success and one achievable next goal. Prefer goals like a clean one-two or a successful defense-to-counter over speculative force/technique claims. Rewards and personal bests should follow interpretable accomplishments. Add combination variety after contact is trusted, not as a distraction from it. No particle expansion or speed increase is the answer to inconsistent registration.

## How to run the next pass without repeating this loop

1. **Review the newly attached video first.** Confirm the actual URL/build if visible, map attempted punches and credited hits, and separate wrong-hand, genuine whiff, ambiguous tracking and unexplained miss. Include successful punches and idle periods, not only failures. State uncertainty where video cannot show internal state.
2. **Use original phone diagnostics if supplied.** Align pose packets, lifecycle, cues, rendered glove and contact decisions to those attempts. If absent, continue useful visual/code investigation; do not block all work or present local re-inference as original data.
3. **Write a short failure table.** For each representative event, record visible action, game result, known decision/reason, uncertain cause, candidate intervention and a negative case it could break. A first-rejection label alone is insufficient: record all relevant blockers so “wrong-hand” does not conceal missing intent or off-ring position.
4. **Choose the largest perceptual failure and one falsifiable hypothesis.** Examples: valid movement never arms; recoil never re-enables; visible glove differs from collision; target moved during stale input; delayed result arrives after cue advancement; cue wording caused the wrong action. Do not assume every miss needs more permissive recognition.
5. **Build the smallest useful interaction experiment.** Prefer the real-camera mitt drill, temporal/geometry overlay or deterministic trace replay over a bundle of threshold edits. If the recorded error is already explained, fix it directly and show why.
6. **Evaluate real attempts and quiet periods together.** Count intended punches credited once, misses by cause, duplicate/idle hits, correct-hand rejections, recovery after defense, relative visual alignment and timing distribution. A short labelled clip supports only a bounded claim. Use more than one clip/session before claiming generalization; keep holdout cases.
7. **Run appropriate existing regressions and the actual compiled build.** New tests should come from independently observed failure or explicit invariants, not just constructed movement that mirrors new conditions. Preserve current and October 15 baselines. Do not grow the test count as the headline result.
8. **Publish one coherent preview and identify it clearly.** Supply the exact new link and build marker. Say what should feel observably different and what remains unverified. Preserve recovery archives and unrelated sports. The next phone response determines whether it feels better.

Useful behavioural acceptance probes: natural straight punches toward the camera; a comfortable one-two; same-hand doubles with ordinary recoil; inward hooks with the instructed hand; guard adjustments and idle hands over a mitt; movement after duck/slip; partial occlusion and reacquisition; a sustained round as the phone warms. These are proposed evaluation tasks, not already completed physical acceptance.

The success criterion is a noticeably clearer and more reliable punch-to-reaction relationship that the user enjoys. Do not call the game perfected, mastered or better than Wii Sports based on desktop tests. If a proposed architecture is not yet better, keep it experimental and explain the actual limitation plainly.

## Practical continuation commands and files

From the root workspace, inspect the candidate with `git -C .artifacts/sports-lab/boxing-continuity-2026-10-18/candidate status --short` and `git -C ... rev-parse HEAD`. Create successor work without discarding the frozen candidate. Unit/build commands are `npm --prefix <successor-candidate> test` and `npm --prefix <successor-candidate> run build`.

Harness sources are `scripts/sports-lab/`; discover entry points from its CLI and package scripts instead of inventing flags. The last release's `setup-evidence.mjs`, `prepare-preview.mjs`, `freeze-candidate.mjs`, `verify-preview.mjs`, `preview-browser-smoke.mjs`, `production-smoke-final.mjs` and `finalize.mjs` are examples bound to its own identities; adapt them carefully for a successor, never rerun a freeze over a published completion record. Browser binaries are under `.artifacts/sports-lab/boxing-precision-voice-2026-10-17/browsers/`.

Preserved production boxing URLs remain https://posture-app-six.vercel.app/#dojo and https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo. They are the approved minimum, **not the latest corrective preview**. Do not point the user at an older link for testing new work or promote a speculative experiment over production.

## Suggested first message for the next chat

“Continue the AR boxing work using this handoff and the attached new gameplay recording. Start from commit 597c090 in the isolated boxing-continuity candidate. The repeated incremental fixes have not produced a clearly noticeable improvement, so investigate the actual phone interaction and prototype a more coherent punch-to-contact experience instead of stacking more thresholds. Preserve the approved voice and current pacing, hand, cue and one-punch/one-hit rules in the default game; explore larger interaction changes separately and prove their value. Be creative, carry the work through to a concrete testable preview, and distinguish observed evidence from hypotheses. Do not claim perfect tracking from synthetic tests.”
