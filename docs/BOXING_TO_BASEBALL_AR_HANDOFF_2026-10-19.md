# Boxing → Baseball AR handoff — October 19, 2026

## Objective and current decision

Continue the camera sports project in `/Users/ariswerdlow/Downloads/My Website`, with baseball gameplay source historically at `/Users/ariswerdlow/Downloads/ARBaseballGame`. Confirm the actual checkout and its local instructions before editing. The portfolio repository is a Next.js site; the sports implementations are separate projects. Preserve unrelated dirty work. Read `AGENTS.md`, `sports-lab/APPROVED_BASELINE.md`, the sport's local instructions, and relevant implementation before changing code.

The user wants the intuitive control, readable cause and effect, seamless flow, polish and urge to play again associated with Wii Sports. Treat that as the quality ambition. It is not an established sensing equivalence or a commercial guarantee.

Boxing has reached a strongly preferred phone-play checkpoint. The user said: **“it looks pretty awesome to me. nearly perfect and mastered. remember this”.** Preserve it. The next requested direction is to bring that same rigor to baseball AR. This handoff does not begin baseball tuning or authorize a new deployment.

## Exact boxing state to preserve

- Build: `boxing-hook-control-2026-10-19-r1`.
- Preferred preview: https://posture-9avs6mpvc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
- Deployment: `dpl_36zske8f8TaDNXLfNLg6nDig7Uat`.
- Source: `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-hook-control-2026-10-19/candidate`.
- Branch/commit: `codex/boxing-hook-control`, `0bd8c49ab4929e8c9f60e7e4603df6e235b046a9`.
- Source SHA-256: `4c20aa68e77c82b668948bfbd6640a68a5fbc2879e5e63d57b54122a1605edfd`.
- Dist SHA-256: `a0f90a48fc87556d45463162c80300775c947bace3337c2b5fc000b22f4847dc`.
- Durable pointer: `sports-lab/boxing-preferred-baseline.json`.
- Human feedback/history: `sports-lab/BOXING_PREFERRED_BASELINE.md`.
- Detailed checkpoint: `sports-lab/phone-checkpoints/boxing-hook-control-2026-10-19.json`.
- Technical report: `docs/BOXING_HOOK_CONTROL_2026-10-19.md`.
- Recovery in the evidence directory: `boxing-hook-control.bundle`, `boxing-hook-control-source-and-dist.tar.gz`, and verified `recovery-final/` extraction. Recovery hashes are recorded in the pointer/checkpoint.
- Accepted-play recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-19-2026 15-27-36_1.MP4`, SHA-256 `97668d13b711ee69d7537bb0db7f425feda5db2477c2cfe97fa75936c8eab70d`.

The latest recording was identified and hashed when saving the user's preference; no new frame-by-frame or numerical review of it was claimed. Qualitative phone acceptance is recorded. Formal physical accuracy certification remains separate.

The preview is current and verified. **Boxing production still serves the frozen October 15 release.** No production promotion occurred. Earlier Fluency, Control and Double Jab previews remain recoverable. The final chat recommendation was to leave accepted gameplay alone, test with first-time players on varied phones/lighting, and promote the exact accepted artifact only after appropriate validation and authorization.

## What happened in this chat

The user initially requested extensive iteration on timing, tracking and enjoyable flow. Repeated phone recordings then narrowed the work:

1. Fluency was described as potentially the best version yet. Remaining concerns were occasional unthrown punches and slips feeling too brief or overshadowed by the next target.
2. Control received positive feedback, with a specific duplicate-credit problem on consecutive jabs.
3. Double Jab improved return-motion handling, but the user suspected minor automatic left-hook credits.
4. Hook Control separated an upward folded guard raise from a deliberate hook, and corrected a separate short-gap recoil-context failure. The user then gave the strong positive feedback above and explicitly requested that this version be remembered.

The final implementation follows guard preparation without minting an attack. Horizontal hooks, elbow drive and visible unfolding remain eligible immediately. A broad prototype that lost 144 previously recognized compact hooks was rejected. Original strike thresholds and normal recoil behavior were preserved.

Brief input gaps invalidate attack tokens while retaining only bounded, recent, non-scoring guard geometry. Both the detector and its outer pause/discontinuity handlers needed the same contract; a detector-only fix did not cover the real integration. Session resets still fully reset. This is an important baseball lesson: inspect the complete capture → controller → animation → contact path, including lifecycle resets.

Evidence for the final boxing build includes 355 maintained tests, 198 inherited punch/contact assertions, eleven rendered suites, focused parent/candidate reproductions, and 336 replay comparisons with no parent or required October 15 regressions. Across 1,458 synthetic guard raises, false events fell from 912 to zero. All 2,146 hooks recognized by the parent in a 2,916-case matrix remained recognized. Immediate double-jab, return, noise and shifted-guard controls also passed.

Public verification covered all 55 compiled files: 52 exact responses and three HTML files differing only by the verified Vercel feedback-script injection. Both compiled modes passed camera/model/audio integration, results, sharing, diagnostics and replay. A 65-second post-replay desktop run delivered 575 fresh poses and completed naturally. Existing production and earlier preview pages were preserved.

These are scoped results. Forty large-jitter, 15fps synthetic automatic events and 770 inherited unrecognized hook cases remain. Typechecking retains 162 inherited diagnostics. Approximate re-inference of the earlier hook recording did not reproduce its exact suspicious phone event. Synthetic matrices and desktop camera proxies do not prove phone accuracy, physical latency, enjoyment or commercial success. Keep these limits visible without undermining the user's real positive preference.

## Baseball starting point

The October 15 phone-approved three-sport baseline remains the minimum. Baseball's two independent production projects must stay synchronized:

| URL | Approved deployment |
| --- | --- |
| https://ar-baseball.vercel.app/ | `dpl_GsV4aBUSQXuiv2QGtG3Qh5Ge8Qji` |
| https://ar-baseball-phone-test.vercel.app/ | `dpl_Hpa8Uo8Sq2uKTr2XT48sH9hJmLjY` |

Approved baseball source SHA-256: `e18001d0ee5f69716eba1a3d85464d5422fad0817daab298ed1bb534e2cd6dbf`.
Approved dist SHA-256: `a8ef4e0778aa6c71bc3b321be43b818bd98535a74af2cba8a88f36878d281e4a`.
Frozen baseball snapshot: `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/baselines/phone-approved-2026-10-15/baseball`.

Confirm the current editable source and public files against those identities before choosing a parent; this handoff has not audited every subsequent baseball edit. Do not blindly replace a newer positively reviewed implementation with an older source.

Protect the existing prompt takeaway, capture timestamps, depth-driven batting, cached torso handling, settled reload requirement, bounded approach assistance, forgiving contact, handedness, shaded characters, connected grip/arms and continuous barrel path. The approved right-handed batter occupies the left batter's box. Preserve declared hand/anatomy and mirror/crop consistency. Read `docs/SPORTS_PHONE_REFINEMENT_2026-10-15.md` and `docs/SPORTS_BACKTEST_AUDIT_2026-10-16.md`; the earlier backtest strategy is a proposal superseded in part by the completed audit.

## The baseball experience we want

**A first-time player should understand when to swing, move naturally, see the bat respond promptly, understand the resulting contact, and be ready for the next pitch without fighting the tracker.** Reliable, understandable control comes before additional effects or mechanics.

| Area | Required behavior and evidence |
| --- | --- |
| Deliberate intent | Natural compact, large, lateral and depth-driven swings register within the supported play envelope. Idle stance, loading, waggle, clothing adjustment, body sway, follow-through and return do not become new swings. Test positives and negatives together. |
| Immediate response | The bat/arms begin responding to meaningful swing onset. Do not dilute onset with a long stationary history or hold the initial takeaway to wait for a pitch. Measure visible response independently of detector timing and eventual contact. |
| Timing and contact | Pitch flight, plate crossing, barrel path, grading, sound and outcome agree on one timeline. Use capture-time input and explicit clock mapping. Fast contact between render frames needs continuous/swept treatment. Assistance must stay bounded and understandable; no ghost hits, retroactive hits or arbitrary teleports. |
| Continuous control | Bat, hands and arms remain connected and plausible through loading, acceleration, impact and follow-through. Smoothing must reduce idle noise without delaying onset or erasing fast motion. Check actual render-time movement, correction jumps and player-visible framing. |
| One action, one outcome | A physical swing cannot score twice, leak into the next pitch or retrigger during reload. Follow-through and stale packets remain harmless. Rearming supports a natural reload without a new arbitrary waiting ritual. |
| Tracking failure | Missing/occluded wrists, implausible jumps, late/out-of-order results, worker stalls and backgrounding cannot fabricate contact. Retain only justified bounded geometry; obsolete action ownership must expire. Recovery to the next genuine swing should be quick and predictable. |
| Clear game loop | Readable pitch release and ball flight, visible plate/contact opportunity, immediate coherent feedback, understandable misses, timely next pitch and reliable results/replay. Tracking loss must not silently punish the player. Preserve accepted pacing before experimenting. |
| Fairness and reach | Test handedness where supported, varied size/distance/framing, compact motions, ordinary lighting and realistic phones. Assess each supported condition; aggregate improvement cannot hide a newly lost accepted action or unusable subgroup. |
| Repeat play | Players can learn from an early/late/missed result and voluntarily replay. Observe unaided first-time play and comparative phone sessions. A green detector suite cannot establish this outcome. |

## Quantitative floor and evidence standard

Existing `sports-lab/policy.json` is the authoritative policy, not a declaration that these targets have been achieved. It currently requires:

- Intent recall ≥95%, precision ≥98%, zero observed false positives in the required reviewed negative coverage.
- At least two holdout sessions per sport, 20 holdout events per required action kind, and 120,000ms reviewed negative time per sport.
- Detection p95 ≤250ms; zero recall regression, zero additional false positives, and no matched-event latency regression beyond 25ms.
- A physical device session ≥600,000ms, frame-time p95 ≤50ms, tracked fraction ≥0.85, and evidence age ≤168 hours.
- Required baseball browser cases: bat continuity, visible response, tracking loss, pitch contact and pitch cue. Required mutations include delayed takeaway and dropped world depth.

These are minimum lab rules. They are insufficient on their own to certify a premium experience. Zero observed false events in a small corpus does not prove a zero population rate. Label usable-input coverage for the actual playing hand and required anatomy; a non-null face pose is not usable batting input.

A further proposed responsiveness goal is to make the first visible bat response feel immediate, investigating a ≤100ms p95 target where the supported phone pipeline can sustain it. This is an unachieved research goal, not an existing policy threshold. Report observed p50/p95/tails and the supported device envelope before adopting a formal new requirement. Existing detection budgets and synthetic scene-transform budgets must never be relabeled as physical motion-to-display latency.

Keep three measurements separate: deliberate swing recognition; contact success conditioned on a real eligible ball/barrel opportunity; and visible/physical latency. Record uncertain action onset intervals. A deliberate early swing can be recognized correctly and still properly miss the pitch.

## How to work next

1. Establish an exact-source, exact-build baseline and inspect the actual live controller. Re-run existing tests and mutations first. Version any harness change and run the untouched approved build through it before attributing new failures to a candidate.
2. Capture a current baseball session with the user's specific symptoms, plus original camera/landmark diagnostics when available. Use opt-in local capture. Retain source/arrival/render clocks, normalized/world joints, confidence, chosen hand, pitch/ball phase, swing ownership, bat transforms, contact, score and feedback. Identify which timestamps are actually measured.
3. Review and label deliberate swings, preparation, follow-through, reload, negative windows and uncertain/unusable intervals independently of detector output. Split development and holdout by participant/session, including all descendants of each capture. Repeated transformations are stress coverage, not independent human samples.
4. Reproduce failures through the real controller and rendered contact path. Save minimal cases with sufficient warmup/history, source identity, seed, clocks, traces and comparison video. Do not build a simplified second controller merely to make tests green.
5. Sweep amplitude, speed, lateral/depth motion, load position, pitch timing, confidence, crop/mirror, sensor cadence and phase. Include bursty delivery, missed apex, duplicate/stale frames, occlusion, suspension and recovery. Start with physically plausible cases. Keep exploratory adversarial findings distinct from required human-action labels.
6. Change one causal issue at a time. Pair approved/candidate outcomes for every accepted action and reviewed negative. Reject broad fixes that stop false swings by making ordinary real swings difficult. Preserve failed prototypes and counterexamples; never weaken assertions to hide a regression.
7. Verify the exact compiled artifact with actual camera/model/audio paths, readable ball/plate, full innings or the implemented round structure, results, replay and lifecycle recovery. Prove the suite rejects delayed takeaway, missing depth and double-consumption failures. Existing mutation support is a starting point; do not assume every proposed case is already implemented.
8. Run real iOS Safari and representative Android play, at least the policy's ten-minute session. Record thermal/frame degradation, lost-input intervals and recovery. Use an external high-speed reference containing player motion and the display for physical latency. A mobile desktop viewport or re-inferred AR screen clip is not a physical holdout.
9. Ask first-time players to play without coaching, compare builds in varied order, and observe readiness, understood misses, completed rounds and voluntary rematches. User preference and quantitative correctness are separate evidence streams; require both to improve.
10. Publish only the reviewed compiled assets under the applicable authorization. Keep private recordings, traces, source and environment files out. Verify every served asset and both baseball projects separately after an authorized production update. Preserve rollback and all preferred previews.

The next useful deliverable is a measured baseball diagnosis and a small set of reproduced, ranked issues with paired evidence. Avoid speculative retuning of accepted behavior. Carry the work through implementation and verification when the user asks to begin it; this message requests a handoff only.

## Ready-to-paste continuation request

Continue baseball AR from the exact latest approved implementation. Read this handoff and the mandatory baseline records first. Preserve the accepted boxing Hook Control build untouched. Bring baseball toward the same effortless, trustworthy feel: immediate visible bat response, natural deliberate-swing recognition, harmless preparation/recovery, coherent pitch/contact timing, one swing per outcome, readable feedback and seamless replay. Study current natural phone play, reproduce failures through the full live controller, test positive recall and negative rejection together, and measure visible response separately from recognition/contact. Use continuous replay, plausible cadence/occlusion stress, known-bug mutations and held-out real-phone play. Reject any fix that makes genuine play harder or regresses the approved baseline. Keep evidence claims scoped, private media local, both baseball production aliases synchronized when publication is authorized, and exact rollback artifacts recoverable. Do not claim perfection, physical latency or Wii-level enjoyment from synthetic tests.
