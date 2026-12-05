# Camera boxing: mitt-room interaction experiment — October 18, 2026

The new recording confirms a perceptual problem, not a measured phone detector diagnosis: several deliberate-looking punches visibly pass through a mitt before the game responds. This candidate tests a different invitation/contact/recovery rhythm. It does not claim the camera tracking is perfected or that physical punch accuracy has been measured.

## Reviewed evidence

Recording supplied as `/Users/ariswerdlow/.Trash/ScreenRecording_10-18-2026 17-07-26_1.MP4`, 51.78 seconds, 1320×2868, SHA-256 `4c1209825b88af3adf882606ca4ada4e7ebbeddfb8cd6ecabcdc4643351b1d9e`. Its visible URL is the latest handoff preview, `posture-3x1zitbf8-nms-projects-e9ba3578.vercel.app`, build `boxing-continuity-2026-10-18-r1` / commit `597c090`. Reviewed all 104 overview frames at 2 samples/second and focused samples at 10/second for 27–30 and 36–38 seconds. Coverage and images are in `.artifacts/sports-lab/boxing-feel-2026-10-18/review/`.

| Recording interval | Visible action and result | What is known / uncertain | Intervention tested | Negative control |
| --- | --- | --- | --- | --- |
| About 8–25 seconds | Round opens, then remains on loading body tracking while the player settles into view | Startup readiness is visibly slow. Recording cannot separate download, model initialization, compilation, or inference causes | No guessed pipeline rewrite; room waits fairly for fresh tracking | No elapsed round time or missed mitt while unavailable |
| 27.0–27.8 | Opening left jab earns a hit; next hand is requested | A successful exchange exists alongside failures | Retain working recognition and fresh cue ownership | Idle overlap earns no credit |
| 28.1–29.7 | Several right extensions overlap the purple mitt before a later attempt earns credit | Requested hand and visible overlap are apparent. Original confidence, recognition, recovery and cue timing are unavailable | Hand-ready invitation; a fully measured return may prepare the next extension without another low-speed dwell | Held or partially returned arm cannot mint another hit |
| 30–35.5 | Slips and several strikes earn visible responses | Do not explain the whole clip as universally broken tracking | Preserve existing defense and raw punch paths | Defense cannot be skipped by a punch |
| 36.2–37.4 | Repeated left counter attempts reach/overlap the ring; a later attempt earns GOOD | The screen alone cannot establish which internal gate rejected earlier attempts | Remove expiry pressure from the experiment; direct measured glove and visible pad share geometry | Wrong hand, pre-cue motion, duplicate token and off-pad motion cannot score |
| About 42–46.5 | Punches continue during the duck cue; a later lowered posture comes near/after the defense window ends | This includes an instruction/action mismatch, not only an unexplained punch miss | Five short exchanges build to one explicit slip and counter | A real measured slip is required before the final pads |
| About 49–51.8 | Player approaches/repositions the phone; framing is lost and round pauses | Visible loss of framing is expected | Fair pause, then new invitation and fresh preparation | No catch-up hit on reacquisition |

A local 30fps CPU re-inference of 24–50 seconds is retained as a **diagnostic proxy**. Its outputs differ from the recording's displayed scoring; cropping, overlay pixels, mirroring, re-encoding, model delegate and sampling all differ from the original phone pipeline. The original phone trace was not supplied. The natural-return variant produces additional unlabelled recognition events; these are **not recall or accuracy improvements**. `proxy-cycle-comparison.json` retains both event lists, including ambiguous extras. This uncertainty is why the experiment is unscored and separate from the round modes.

## Concrete change

The start guide offers **Mitt room · new**. The preview query `?mittRoom=1` selects it. The real app camera pipeline remains in use; no synthetic input is compiled into the release.

The room has five small exchanges: three left pads, three right pads, a one-two exchange, left/right doubles, then a slip with two counters. Sixteen pad contacts finish the drill. There is no score, countdown, automatic target expiry, persistent achievement or replacement of the existing rounds.

A single solid pad holds its position for the invitation. The visible pad radius is the scoring radius and is bounded to remain fully on the phone screen. Only raw measured swept contact can land it. A confirmed contact produces pad compression/recoil and the existing impact sound from one monotonic event timestamp. A quieter motion whoosh can acknowledge recognized movement without awarding a provisional hit.

The next invitation waits for the requested hand's readiness. `RecoilPunchIntent` subclasses the unchanged recognizer and changes only what follows an independently observed complete arm return: it removes the additional low-speed settling requirement. Existing return witnesses, recognition thresholds, one-extension token, raw sweeps, confidence, required hand and presentation fence remain. Partial recoil, held extension, depth alone, invalid tracking and stale packets cannot use this path. This variant is installed **only in the mitt room**.

The default glove view follows the latest measured camera point directly in the room. **Compare** offers the previous response and previous smoothing independently, using the same room/camera. Changing punch response starts a fresh drill. With `boxingTrace=1`, Compare includes **Save diagnostics**. Diagnostics are bounded in local memory and exported only on a player action; there is no upload.

The approved trainer voice and all 23 MP3s are byte-identical. Cyan/lilac hand identity stays stable. Shadow PERFECT remains an opposite-hand guard bonus in the unchanged round HUD. Existing combination pacing, target trainer, scoring, cue ownership, token rules, raw swept collision, defense and progression remain in their original modes.

## Isolation and recovery

Successor repository: `.artifacts/sports-lab/boxing-feel-2026-10-18/candidate/`, branch `codex/boxing-feel`, based on exact latest handoff commit `597c0904db17d718114c6e61c60824523d6c0db9`. The previous candidate and October 15 approved source/build/dependency snapshots are untouched. All unrelated root working-tree changes are preserved.

Final build marker: `boxing-feel-2026-10-18-r1`. Preview files are staged from this candidate's compiled `dist`, never the root Next site. Production promotion is not authorized by this experiment and is not performed. The laboratory physical-evidence gate remains blocked by missing independent phone evidence; no seal or gate is forged or bypassed for production.

## Verification and limits

See `.artifacts/sports-lab/boxing-feel-2026-10-18/completion.json` for final source/build identities, evidence paths, publication identity and recovery files.

- Application unit checks cover early complete recoil versus the predecessor, partial recoil and held extension, guard noise, body translation, depth noise, tracking loss, idle and wrong-hand contact, pre-cue ownership and narrow-phone pad geometry.
- A real rendered room driver completes all sixteen unique contacts, both doubles, the required slip/counter, restart, tracking loss/reacquisition and comparison controls. It checks that impact audio is requested in the confirmed-contact frame.
- Existing rendered suites cover both round modes, sparse/axial response, full rounds/rests/reset, defenses, hand ownership, guard recovery, guidance, projection and genuine whiffs.
- The actual compiled app is exercised with the MediaPipe model, camera API, approved decoded trainer sample/calls and diagnostic download. Its camera input is a cropped screen-recording proxy; old UI pixels within that camera image are distinct from the running build's overlay.
- Byte preservation includes `App.tsx`, all original detector/contact/defense/director/cadence/voice/coordinate/presentation modules, round HUD, package files and trainer audio. TypeScript retains the same 177 inherited diagnostics, with no new diagnostic signatures; it is not a clean TypeScript build.
- Comparative corpus checks remain regression controls. They do not exercise the new unscored interaction or establish physical accuracy. All five approved production aliases are independently hash-checked.

Earlier development attempts are retained in logs, including a DOM portal integration error caught by the initial renderer test, a comparison test whose checkbox assertion ran after the menu closed, and runs marked unstable because source edits overlapped them. Only final frozen-source evidence is used for release claims.

Phone acceptance is pending. The next useful test is one full mitt-room exchange using ordinary straight punches and natural recoil, including briefly holding a hand out. Compare can change one response option at a time. A recording plus Save diagnostics can reveal the phone's actual lifecycle and contact decisions. This preview does not establish a general punch accuracy gain, reduce the observed cold startup on iPhone, verify boxing technique, or demonstrate Wii Sports equivalence.

## Published preview

[Open the mitt room](https://posture-fcdgcwcq4-nms-projects-e9ba3578.vercel.app/?mittRoom=1&boxingTrace=1#dojo). Keep **Mitt room · new** selected and start the round. **Compare** exposes the earlier response/smoothing and **Save diagnostics**. [Unchanged round modes on the same build](https://posture-fcdgcwcq4-nms-projects-e9ba3578.vercel.app/#dojo).

Publication is a preview only: `dpl_88e6M7g5ufWgBkHh7yxknHhf7Yeb`, commit `d6733043ae6d54d6b730b8699ef42c28b68d979b`. All 56 public files verified, with 53 exact hashes and three HTML files containing only the verified Vercel feedback injection. The camera permission policy is preserved.

The frozen full round run passed ten suites; its duck suite missed the first synthetic jab during 315ms/338ms renderer gaps. The retained trace has no minted token for that unsampled opening stroke. An isolated retry on the same source and harness passes through nine hits and three defenses. `round-regressions.json` binds both outcomes; the original failed run remains retained. This is an observed test setup stall, not evidence that phone cadence has been fixed.

Final anonymous public camera/audio checks pass for both the mitt room and existing rounds on the frozen build, with zero page/network errors and zero native speech calls. Approved decoded trainer sample and jab cues play, and the exported diagnostics contain the expected build marker and camera landmarks. The final smoke source/build are stable and match the public file verification. Recovery archives and exact hashes are recorded in `completion.json`. Phone acceptance remains pending.
