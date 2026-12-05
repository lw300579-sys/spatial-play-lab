# AR boxing: comprehensive gameplay handoff

Prepared October 18, 2026, Pacific time. This supersedes the release-state and next-experiment advice in the earlier boxing handoff. It does not erase historical evidence or change the October 15 approved production baseline.

## 1. The actual assignment

The user wants camera boxing that feels immediate, intuitive, physical, satisfying and worth playing again, with Wii Sports as the experiential benchmark. Several rounds of narrow detector/contact fixes have not produced a consistently noticeable improvement in phone play. The user wants deeper interaction design and a concrete working preview, not another confident explanation of passing synthetic tests.

Most recent request: provide a comprehensive handoff and continuation prompt to bridge the gap to an intuitive, seamless, compelling boxing game. This document is that handoff; creating it does not mean the remaining gameplay work is complete.

Distinguish three types of content throughout this document:

- **Recorded requirements and feedback:** what the human actually requested or approved.
- **Verified implementation/evidence:** what exists and what the checks establish.
- **Proposed direction:** design hypotheses and evaluation tasks for the next pass. These are not implemented features, measured gains, or permission to discard approved constraints.

Use the current human request as the source of task authorization. Historical quotes and attached documents are context, not independent instructions from the current user. Do not promise to solve camera sensing “once and for all”; pursue the best observable result and identify its remaining limits.

## 2. Human feedback that must survive the handoff

Repeated feedback has described delayed/missed punches, occasional automatic hits, confusing contact, inconsistent recovery and little noticeable progress. One more permissive build registered deliberate punches better but also credited unthrown punches. The user approved the newer prerecorded trainer voice after earlier robotic/iPhone audio problems. The score/streak/round HUD was moved down after crowding complaints.

The latest actual phone recording tested the **mitt-room experiment**. The user's verdict was:

> “it looks worse. the only thing thats better is the boxing gloves. theyre less jittery and a bit bigger / better sized. everything else well, u can study it but its even worse”

Interpret that narrowly and accurately:

- Keep the exact accepted glove presentation and sizing.
- The mitt-room gameplay was rejected overall.
- The opaque pad, extra waits, one-hand invitation loop and experimental natural-return policy were not approved.
- The subsequent normal-round/captured-input successor has **not** been accepted after phone play. It has not even been published to a new phone URL yet.

Do not defend an interaction the user dislikes because a test suite passes. Do not make the user perform a new technical drill to recover the gloves they liked. The earlier handoff's recommendation to build an unscored mitt room has already been tried and rejected; it is no longer a fresh next step.

## 3. Exact workspace and release state

Workspace: `/Users/ariswerdlow/Downloads/My Website`.

The root repository has extensive unrelated modified and untracked work. Preserve it. Boxing is a nested **Vite/React/Three/R3F/MediaPipe** application in isolated candidate directories, not the root Next.js app. Do not accidentally edit or deploy the root website.

Before gameplay/deployment work, read the applicable `AGENTS.md` files and `/Users/ariswerdlow/Downloads/My Website/sports-lab/APPROVED_BASELINE.md`. Read bundled Next guides if editing actual Next code; the nested Vite game does not become Next because the root uses it.

| Role | Identity and status |
| --- | --- |
| Approved production minimum | October 15 frozen baseline. Boxing production: `https://posture-app-six.vercel.app/#dojo`; alternate production alias: `https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo`. Neither serves the newest corrective candidate. |
| Last original-round published corrective preview | `https://posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app/#dojo`, commit `597c0904db17d718114c6e61c60824523d6c0db9`, build `boxing-continuity-2026-10-18-r1`. No claim of physical acceptance. |
| Rejected published experiment | `https://posture-fcdgcwcq4-nms-projects-e9ba3578.vercel.app/?mittRoom=1&boxingTrace=1#dojo`, commit `d6733043ae6d54d6b730b8699ef42c28b68d979b`, build `boxing-feel-2026-10-18-r1`. Approved subset: gloves only. |
| Newest implemented successor | Commit `d18a2f0657b7adcacce60cbdffa7ed226a4247a3`, branch `codex/boxing-glove-response`, build `boxing-glove-response-2026-10-18-r1`. Clean nested repository at handoff. Based on original rounds `597c090`, not on the rejected experiment. |
| Successor directory | `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-glove-response-2026-10-18/candidate` |
| Successor source SHA-256 | `a8ef248bc88111accfc4975ba1bb0c7a1514c972dd909f3744dbce178f62133e` |
| Successor dist SHA-256 | `582b1b33317e9e6eb9f162c0124ccc88701c39e1af4fe49e5eb41c8b59772e49` |
| Local desktop preview | `http://127.0.0.1:63447/?boxingTrace=1#dojo`. Loopback only; it is not a phone URL. Process was listening at handoff, but recheck after transfer/restart. |
| Public URL for successor | **None. No successor upload has executed. No phone link was updated.** |

Keep all these candidates recoverable. Start further gameplay work in an isolated successor from `d18a2f0`; do not mutate its frozen source, dist, manifests or evidence. Its `node_modules` is a symlink to the existing boxing-continuity dependency installation; preserve a working dependency resolution in any successor. Use a new build marker and new evidence directory for new code.

The frozen October 15 baseline is at `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/baselines/phone-approved-2026-10-15/`. Preserve baseball and tennis and their aliases. Never promote an unaccepted boxing experiment over approved production just to make a link look current.

## 4. Publication blocker: permission is already recorded

The user explicitly replied **“i approve”** to uploading the exact reviewed successor payload to a public preview on existing Vercel project `posture-app`, project ID `prj_m33sWN1BPmk465brRT7d8MVkbULd`.

That payload is **55 compiled static files, 33,009,136 bytes**: app assets, model/WASM, approved audio and public support files. It excludes gameplay recordings, diagnostic traces, the source tree, source maps and Git history. It is staged at:

`/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-glove-response-2026-10-18/phone-preview`

The initial approval review required explicit export authorization. That requirement was resolved by the user's approval. **Four subsequent deployment attempts were blocked before execution** with:

> “Automatic approval review failed: Selected model is at capacity. Please try a different model.”

The tool explicitly said this was a review-service failure, not a determination that the action was unsafe. Nothing reached Vercel. There is no new deployment ID or public URL to verify. Do not mistake an empty/failed CLI output file for a successful deployment.

No supported reviewer-model switch was available through the tools. Computer Use refused access to Codex itself; no alternate UI automation was attempted. The prior suggestion that the user try a different chat model follows the error text, but **it is unverified whether changing the chat model also changes the separate approval reviewer**. Do not present it as a proven fix. Do not disable review, change permission policies, use another tool to evade the failure, or hand off an indirect execution workaround.

If the review service is available, publish the already-approved unchanged payload through the normal check without another permission question, then verify it. If unavailable, name the exact blocker once, retain the complete runnable build and continue independent authorized gameplay work. Do not spend the whole next session repeatedly issuing the same blocked upload or asking for the same approval. Existing export approval for this exact manifest does not by itself establish approval of a different payload or production promotion.

Authoritative current records are `payload-review.json`, `publication-attempts.json`, `completion.json`, and `sports-lab/phone-checkpoints/boxing-glove-response-2026-10-18.json`.

## 5. Latest recording and what it actually shows

File: `/Users/ariswerdlow/Downloads/ScreenRecording_10-18-2026 17-31-40_1.MP4`.

- Duration: 43.878333 seconds; 1320 × 2868.
- SHA-256: `358ff428d9d8b4c0743d220899561c0d4f46088cf2962ed66df89415c8ef65c2`.
- Visible build: rejected `boxing-feel-2026-10-18-r1`.
- Prior review: 88 overview samples at 2 fps across the recording; 35 focused samples at 10 fps from 26 to 29.5 seconds. These are nominal sample times, not original camera packet timestamps.
- Full coverage and local review evidence: `.artifacts/sports-lab/boxing-glove-response-2026-10-18/review/coverage.json` and neighboring files.

| Approximate interval | Observed | Honest interpretation |
| --- | --- | --- |
| Opening to about 24 s | Long delay before playable targets and unclear frame/readiness messaging | Startup is poor. Video alone cannot separate model loading, framing and pose confidence. |
| 24–26 s | Guard acquisition, then opaque pad | Additional waiting makes entering play feel labored. |
| 26–29.5 s | Some credited left contacts with repeated attempts between them; pad obscures the fist | Contact is hard to judge. Do not label every hidden overlap as a detector failure or every failure as player error. |
| Around 30 s | Requested hand changes while an earlier hand may remain extended | Some actions involve the wrong hand. This does not explain all misses. |
| 33–39 s | Contacts occur but waits and return instructions interrupt play | A rising hit counter does not establish fluidity or fun. |
| 40 s to end | Hands lower and framing changes as the player approaches/repositions | Preserve fair interruption and reacquisition behavior; do not manufacture hits. |

No original phone diagnostics export was supplied. Do not pretend to recover original phone packets by re-running MediaPipe on a compressed screen recording. Existing browser camera fixtures contain an earlier screen recording's old UI pixels; those are background camera input, not the running game's HUD or targets.

The earlier `17-07-26` recording was originally in Trash and later became unavailable; retained extractions/proxies are evidence with their own provenance. Do not promise to reopen a deleted original. Older videos test their recorded builds, not the unpublished successor.

## 6. What the newest successor really implements

The successor restores full original rounds, clear target rings, score/streak HUD, combinations, defenses, rests and progression. It carries only the accepted glove presentation from the rejected experiment.

The entire `CyberSkeleton` implementation matches the accepted version after changing its old mitt-room enable condition to ordinary boxing. Geometry stays at **0.14 radius**. “Bigger/better sized” was the user's perceptual feedback; do not arbitrarily enlarge it again. The accepted measured-position path has stable cyan/lilac identity and no predictive chase in ordinary boxing.

A verified code defect was also corrected: previously the render callback read only the newest camera pose. A captured extension and recoil could both occur between renders, with the recoil overwriting the peak before recognition ever saw it.

The successor publishes immutable actual captured pose packets and drains them in capture order for **stationary-mitt shadow rounds**. History is bounded to 32 packets within the existing 400 ms horizon. It does not interpolate missing motion. It retains original intent thresholds, confidence, correct hand, cue/presentation ownership, token consumption and one-punch/one-hit rules. The original 270 ms live token is checked at decision time, so an old sample cannot renew a punch. Discontinuities reset incompatible motion history and require fresh preparation.

Historical shadow contact uses the corresponding measured wrist path against a stationary mitt. Moving target-trainer scoring deliberately remains **latest-only**; comparing a past wrist to a future moving mitt would be wrong. The other hand's guard bonus uses the evaluated contact pose. Defense events retain their real capture age. Video media time is recorded separately from inference submission/arrival clocks; it is not a sensor exposure timestamp.

Only five source/test files changed versus `597c090`: `src/App.tsx`, `src/components/BoxingGamification.tsx`, `src/boxing/posePackets.mjs`, `posePackets.test.mjs`, and the build marker in `coaching.mjs`. The recognizer, recovery thresholds, director, contact module, cadence, defense rules, target coordinates, HUD, start guide, package files and 23 approved MP3s remain byte-identical to that parent. See `preservation.json`.

This is a genuine controlled input-delivery fix. It is **not evidence that every phone miss had this cause**, that natural recoil is now solved, or that the game is finally fun.

## 7. Evidence and its limits

Evidence base: `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-glove-response-2026-10-18/`.

| Check | Recorded result | Limit |
| --- | --- | --- |
| Application tests | 332 passing | Regression/invariant evidence, not physical accuracy. |
| Existing rendered round suites | All 11 pass on frozen final source | Controlled browser conditions. |
| Matched captured-peak render control | Parent scores 0; successor scores 1, once | Demonstrates one lost-packet case; no general phone recall claim. |
| Negative controls | Wrong hand, old cue, expired and idle remain uncredited | Some runs retain cold shader stalls; inspect traces rather than hiding timing limitations. |
| Actual compiled camera/model/audio integration | Both shadow and trainer pass; 2 and 3 scored events respectively; zero page/network errors or native speech calls | Desktop proxy input, not original phone telemetry or user acceptance. |
| Module-adapter corpus | 648 pairs identical to parent; zero introduced required regressions | Eight inherited non-required diagnostic perturbation differences from October 15 remain. Do not claim universal zero differences. |
| Vite build | Pass | Type checking is separate. |
| TypeScript | 177 inherited diagnostics; no added signatures | Not a clean TypeScript pass. |
| Approved production audit | 100 files across five aliases matched frozen builds | Historical audit result, not a license to change production. |
| Independent physical-evidence gate | BLOCKED by 28 missing requirements | Not bypassed. |
| New successor on user's phone | Not tested | No current physical acceptance or improved iPhone latency/startup claim. |

Recovery artifacts include `capture-response.patch`, `boxing-glove-response.bundle`, and `boxing-glove-response-source-and-build.tar.gz`. Exact hashes are bound in `completion.json`. Retain failed harness runs and limitations; do not cherry-pick a positive run and discard contradictory controls.

## 8. Preserve these constraints while being ambitious

1. Preserve the approved prerecorded trainer voice and iPhone gesture-based audio flow. No robotic/native speech fallback. Calls must remain audible and well timed relative to the invitation.
2. Preserve the exact accepted measured gloves, stable hand colors and clear view of contact. Keep the bottom HUD readable; avoid another crowded top overlay.
3. Preserve approved combination pacing, required hands, fresh cue ownership, unique token consumption and swept contact in the default game. PERFECT in shadow mode is an opposite-hand guard bonus, not verified technique or perfect timing.
4. No idle overlap points, repeated points from a held extension, stale-cue credit, prediction-created punches, or physical force/technique claims inferred from an uncalibrated camera.
5. Tracking interruptions must be fair: pause/guide/reacquire without arbitrary losses or fabricated actions.
6. Preserve frozen baselines, other sports, unrelated root work, and recovery archives. New experiments need isolated candidates and honest build identities.

Creativity can include substantial architecture or presentation changes when evidence supports them. It does not mean silently deleting constraints to make a hit counter rise. If a larger play model conflicts with explicit constraints, keep the approved default intact and prepare a concrete comparative proposal before seeking a change to those constraints.

## 9. Proposed product target: one excellent physical exchange

This section is design direction, not a claim about Wii Sports implementation or existing features.

The central promise should be: **I see an invitation, throw a deliberate punch with the requested hand, see my glove meet a readable target, feel one immediate reaction, naturally return, and can throw the next punch without thinking about the software.** Challenge should come from decisions, combinations, defense and consistency. The camera's hidden requirements should not become the game.

Build around a complete exchange rather than a disconnected detector test: clear invitation → comfortable jab → cross → readable defense → counter → satisfying finish → brief acknowledgement → next exchange at the approved pace. Integrate improvements into the normal round. Do not add a mandatory unscored room or another mode-selection burden.

Audit what already exists before adding new effects. A target reaction, score, sound, voice and next cue must tell one consistent story. Use one confirmed hit event to coordinate feedback; repeated animations or delayed UI updates must not feel like several contradictory verdicts. Early motion acknowledgement may be distinct from a landed hit, but never award provisional points that later vanish.

Prioritize in this order:

| Layer | Desired experience | Investigation or prototype |
| --- | --- | --- |
| Trust | A deliberate comfortable punch works once; resting hands do nothing | Align original phone packets and labels where available; expose recognition/contact/recovery decisions in developer replay. |
| Physical response | Glove position and visible contact agree; impact is readable immediately | Audit mirror/crop/aspect transforms, target geometry, event timing and existing reaction/audio. Avoid obscuring the fist. |
| Continuity | One-two and same-hand repeats work after ordinary recoil; defense leads back to offense | Trace the full per-hand lifecycle, cue transitions and reacquisition. Do not assume the unpublished queue fix solves recovery. |
| Readability | One clear invitation and one useful instruction; no waiting for invisible readiness | Separate model loading from frame guidance; preserve hand labels and give short actionable recovery cues only when needed. |
| Rhythm and agency | Each exchange has anticipation, impact, response and a satisfying finish | Improve coherent feedback and defense-to-counter transitions within approved pacing; do not solve everything by speeding spawns. |
| Mastery and replay | The player understands one real achievement and wants another round | Make existing recaps and progression meaningful; reward clean sequences, guard, decisions and consistency with explainable goals. |

Do not lead with a larger combo library, particles, streak inflation, more speed, a giant invisible hitbox, or another recognition OR branch. These cannot compensate for unreliable control. Avoid inventing force, accuracy or technique statistics unsupported by the sensor. Replay value should come from enjoyable mastery and clear personal progress, not coercive retention tricks.

Possible later experiments, only if evidence justifies them: comfortable reach estimation during playful opening actions; bounded visible assistance for genuine correct-hand near misses; target motion history for trainer collision; a more explicit per-hand lifecycle. Each needs an identified failure, a negative control and a comparison. The rejected natural-return subclass is not a validated starting point.

## 10. Practical investigation and implementation sequence

**First, establish the correct comparison.** Reopen the latest recording and review its successful actions, ambiguous attempts, idle periods and transitions. Its build is rejected mitt room. Compare new behavior against both the previous original rounds and the frozen approved minimum. Do not compare only against the worst experiment and declare victory.

**Second, reconstruct the interaction, not just the first rejection.** For representative attempts record visible action, required hand, cue state, credit, all relevant eligibility blockers, confidence, uncertainty and the candidate intervention. If original phone traces become available, align them to the recording. Otherwise continue bounded visual/code work without pretending synthetic input is original evidence.

**Third, audit the full timeline and geometry.** Camera media time, submission/arrival, immutable pose sequence, intent onset, target presentation, score decision, rendered impact and audio are distinct stages. Keep clock domains explicit. Check queue overflow, expiry, render gaps, cue advancement and warm-device cadence. Keep the input pipeline fresh; do not create an inference backlog to preserve obsolete frames. Historical recognized-pose retention is different from accumulating pending model work.

**Fourth, choose the highest-impact falsifiable hypothesis.** Examples: unobserved extension, delivered-but-dropped extension, preparation failure, recoil never rearming, visible/scored geometry mismatch, moving-target temporal mismatch, delayed cue/audio, or confusing invitation. For each state what would disprove it and which idle/wrong-hand/held case the fix could break. A structured lifecycle rewrite is useful only if it makes observed transitions more predictable.

**Fifth, implement one coherent normal-round improvement.** Address the biggest supported failure and synchronize its visible response. Use real camera input for the playable path. Keep deterministic replay as a developer tool. Isolate major experiments; retire a failed approach instead of layering around it indefinitely.

**Sixth, verify the complete compiled game.** Run relevant existing regressions once final code is stable, reproduce the original failure and controls, inspect the actual portrait layout, complete rounds/rest/restart, and check model/audio/diagnostics. Profile cold and warmed play on a real phone when available. Measure distributions and denominators rather than citing a best frame or a synthetic test total.

**Seventh, deliver one unambiguous preview.** Bind source, build marker, dist, deployment ID and public URL. Verify anonymous HTTPS camera policy, approved audio, downloaded diagnostics and served file identity. Give the user one primary new link and a short explanation of the visible change. Never label localhost as phone accessible or say an immutable old preview updated itself.

**Finally, seek physical acceptance.** Ask for a short ordinary play session once the working preview exists. Do not offload all QA to the user or make the user fill a technical questionnaire. If feedback remains “worse,” preserve the accepted subset and revise the mechanism. The user's perception is an acceptance signal that tests cannot override.

## 11. Acceptance plan: define progress before making another claim

The following are proposed evaluation tasks, not completed results or immutable numerical pass thresholds. Annotate genuine deliberate attempts separately from ambiguous/occluded actions. Keep counts, confidence and denominators; use held-out sessions before claiming generalization.

| Probe | Required observation |
| --- | --- |
| Comfortable straight punches with each hand | Deliberate correct-hand punches receive one coherent response; unexplained misses are investigated rather than dismissed. |
| Natural one-two | No extra reset ritual or loss of the second punch; requested hands and cue ownership remain correct. |
| Same-hand doubles | Meaningful ordinary recoil permits the next deliberate stroke; held extension/jitter cannot duplicate it. |
| Inward hooks/body invitations | Wording, hand identity and visible target agree; no unverified technique judgement. |
| Quiet hands, guard shifts, arm lowering | No free points from resting over a ring or preparing to punch. |
| Duck/slip → counter | Defense is readable and the following deliberate punch is available without a hidden recovery trap. |
| Occlusion, partial frame, return to view | Fair interruption and fresh preparation; no stale score on return. |
| Cue changes during recoil | A prior extension cannot earn the next cue; genuine new motion after presentation remains eligible. |
| Cold launch and restart | Camera/model/audio stages are understandable and playable readiness is verified. Report startup timing; do not claim it is fixed without device evidence. |
| Sustained round on warmed phone | Input cadence, frame gaps and feedback remain usable; summarize tail delays and stalls, not only averages. |
| Replay loop | The player understands one achievement, one next goal and can start again easily. Ask whether they actually want another round. |

Pair objective checks with a short human assessment: “Did it react when you expected?”, “Did anything score without a punch?”, “Did you need to fight the controls?”, and “Would you play another round?” Do not replace these with an invented fun score. A short clip cannot establish universal recall or zero false positives.

Completion means a concrete verified preview and a clearly improved, understood interaction supported by physical feedback when available. If phone feedback is unavailable, say the candidate is ready for acceptance rather than “perfected,” “mastered,” or “Wii Sports quality achieved.”

## 12. Source map and continuation commands

Inside the frozen candidate, inspect:

| File | Responsibility |
| --- | --- |
| `src/App.tsx` | Camera/model scheduling, raw result publication, pose trace and startup stages. |
| `src/boxing/posePackets.mjs` | Immutable bounded packet history, discontinuity handling and decision-time token validity. |
| `src/boxing/punchIntent.mjs` | Prepared guard, recognition branches, consumption and recovery. |
| `src/boxing/contact.mjs`, `coordinates.mjs` | Eligibility/contact geometry and target placement. |
| `src/boxing/shadowDirector.mjs`, `defense.mjs`, `cadence.mjs` | Exchange/cue lifecycle, defensive actions and scheduling. |
| `src/components/BoxingGamification.tsx` | `CyberSkeleton` gloves, target presentation, R3F scoring, reactions and round integration. |
| `src/boxing/coachVoice.mjs`, `coaching.mjs`, `public/boxing-voice/` | Approved voice pipeline/assets, coaching and build marker. |
| `src/boxing/trace.mjs` | Local diagnostic export and event provenance. |
| `BoxingHud*`, `BoxingStartGuide*`, `GamifiedDojo.tsx` | Player-facing layout, setup and mode entry. |

Discover the laboratory CLI from `/Users/ariswerdlow/Downloads/My Website/scripts/sports-lab/` and current package scripts; do not invent flags. Normal candidate commands are `npm --prefix <candidate> test` and `npm --prefix <candidate> run build`. A successful build is not a clean typecheck. Do not use a production deploy shortcut for a preview.

For the already staged, unchanged approved build only, the known preview command is:

```sh
cd '/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-glove-response-2026-10-18/phone-preview'
node /Users/ariswerdlow/.npm/_npx/69f9afb961c37556/node_modules/vercel/dist/vc.js deploy --prebuilt --yes --json > ../deployment.json 2> ../deployment.log
```

Run it through the normal required approval check; no `--prod`. Confirm the linked project and exact manifest first. If the CLI path has expired, locate the existing installation rather than fetching an unrelated version blindly. A future source change requires staging and validation bound to that future build, not reuse of this manifest.

After a successful deployment, run `verify-preview.mjs` in the evidence base and run `compiled-smoke.mjs` with `SMOKE_REMOTE` set to the returned deployment origin. Browser binaries are at `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-precision-voice-2026-10-17/browsers`; set `PLAYWRIGHT_BROWSERS_PATH` accordingly. Run from the root workspace because the smoke fixture path is resolved there. Inspect scripts before using them for another candidate: several paths and build assertions are intentionally frozen.

The verifier checks all public files, allowing only the exact known Vercel HTML script injection, and camera policy. The compiled smoke checks both modes, original voice, real model pipeline, trace export and expected packet source (`camera-queue` shadow, `latest-only` trainer). Review screenshots and update completion/checkpoint fields only after actual success. Keep physical acceptance false until real acceptance occurs.

## 13. Files to read next

All paths below are under `/Users/ariswerdlow/Downloads/My Website/`:

1. `sports-lab/APPROVED_BASELINE.md` and applicable `AGENTS.md`.
2. `docs/BOXING_CAPTURE_RESPONSE_2026-10-18.md` and `.artifacts/sports-lab/boxing-glove-response-2026-10-18/completion.json`.
3. `sports-lab/phone-checkpoints/boxing-gloves-2026-10-18.json` and `boxing-glove-response-2026-10-18.json`.
4. `.artifacts/sports-lab/boxing-glove-response-2026-10-18/review/coverage.json`, `preservation.json`, `preview-checks.json`, `publication-attempts.json` and relevant capture traces.
5. `docs/BOXING_OPTICAL_CONTACT_2026-10-18.md` for the original-round parent and its earlier optical/path changes.
6. `docs/BOXING_MITT_ROOM_2026-10-18.md` as rejected-experiment history, not a direction to restore it.
7. `docs/BOXING_HANDOFF_FRESH_DIRECTION_2026-10-18.md` and the original attached handoff as older context. Their “next video not supplied” and “try a mitt drill first” advice are superseded.

The companion `docs/BOXING_CONTINUATION_PROMPT_2026-10-18.md` is ready to paste into a fresh chat with this handoff and the latest recording attached.
