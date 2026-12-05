# Boxing exchange candidate — October 18, 2026

The new playable candidate is **boxing-exchange-2026-10-18-r1**, commit **fac05ff4c84982954a9ff102a0c5c32bc0dc09a1**, branch `codex/boxing-exchange` in:

`/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-exchange-2026-10-18/candidate`

It succeeds d18a2f0 in a separate nested repository. Original normal rounds, the accepted gloves and the October 15 approved minimum remain recoverable. Baseball, tennis, root website work and production aliases were not edited or deployed. No phone acceptance or Wii Sports equivalence is claimed.

## What should feel different

- **Less stopping between punches.** A measured full recoil can prepare the next extension during the return. It still requires two independent inward measurements over the original 90 ms preparation period, a return to the same face/forearm guard, elbow recovery and actual wrist movement. Strike-recognition branches and thresholds are unchanged. This recovery policy is enabled only in stationary normal shadow rounds; trainer keeps its existing path.
- **One coherent response.** The score, coach instruction, hand accent and compact contact response use the state after contact processing. The visible mitt owns its instruction, even during a director transition. Shadow mitts keep their hand color instead of implying a timing grade; PERFECT remains the opposite-hand guard bonus. The camera/glove geometry and accepted glove implementation are unchanged.
- **Less work at the first hit.** Existing particle color data, graphics programs and hit audio initialize during setup. A local first-contact stall was narrowed to shared audio-context allocation. iPhone audio unlock and all existing prerecorded clips are preserved. Shadow hit points and guard bonuses use a small HUD response, avoiding newly mounted 3D grade text at contact.
- **An understandable finish.** Completing combination → defense → counter earns an exchange acknowledgment within the same cadence. Recaps count these exchanges, retain true streaks and guard bonuses, suggest one next goal, and put another-round access near the result. Shadow result/share cards use score and observable achievements rather than presenting a kinetic game metric as force. A separate score PB key preserves the old stored impact PB.
- **Better evidence for the next phone session.** Diagnostics retain simultaneous contact blockers, intent/recovery details, sample/arrival/decision clocks, startup timing and actual HUD commits. Video media time and inference submission time remain distinct; neither is called a sensor exposure timestamp. Diagnostics remain opt-in and local until the player exports them.

## Evidence

All artifacts are under `.artifacts/sports-lab/boxing-exchange-2026-10-18/`.

| Check | Result | What it establishes |
| --- | --- | --- |
| Matched continuous double-punch sweep | Parent 54/120 complete pairs; candidate 118/120 | A specific recovery failure and improvement on synthetic geometry. Two sparse 15fps cases still fail. |
| Smooth-curve/frequency/phase holdouts | Pass | Additional synthetic shapes without a guard dwell. No labeled human holdout claim. |
| Existing recognizer assertions with recovery enabled | 198 passing | Existing recall and negative cases survive the enabled option. |
| Post-contact noise | 360 seeded cases, zero extra punches | Held extensions, partial recoil and recovered guard with image/shoulder/depth noise under controlled conditions. |
| Application tests | 339 passing | Unit and invariant checks. |
| Live-option boxing module corpus | 336 comparisons; no added parent regression; no required regression against approved minimum | Gesture behavior with the actual recovery option. Eight non-required baseline differences remain inherited. Input is synthetic and screen-recording proxy. |
| Three-sport module report | 648 pairs; 0 gate failures; BLOCKED by 28 missing evidence requirements | Broader regression comparison; original boxing adapter does not enable the new shadow option, so it is paired with the live-option report above. |
| Rendered suites | All 11 pass | Includes one-two, required hands, hooks/body mitts, real whiffs, tracking loss/reacquisition, duck-to-counter, projection/crop, 28-hit/7-defense play, all rounds/rests, game over and restart. One literal text assertion is explicitly adapted from RESET · HANDS UP to EXCHANGE ✓; gameplay/timing assertions remain. |
| Continuous rendered exchange | 9/9 hits, 2 defenses, distinct repeated-hand tokens | Actual renderer integration with controlled input. Score-to-HUD commits range 9.3–14.5 ms; first contact 12 ms versus the prior 156 ms local control. This is not camera-to-display latency. |
| Captured peak plus controls | Peak scores once; wrong hand, old cue, expired peak and idle score zero | Existing captured-input preservation survives. No unseen movement is reconstructed. |
| Compiled camera/model/audio | Both modes pass, no page/network errors or native TTS calls | Actual compiled MediaPipe/audio path with an earlier screen-recording proxy. It does not recover original phone packets or prove phone recall. |
| Vite build | Pass | Compiled application. |
| TypeScript | 162 inherited diagnostics, down from 177; no added diagnostic occurrences | Not a clean TypeScript pass. The final erased type declaration produces byte-identical compiled output to the rendered/compiled QA build. |
| Preservation | Gloves and strike branches byte-identical; dependencies, defense, cadence, queue, geometry, voice player and voice assets preserved | Exact checks in `preservation.json`. |
| Production aliases | All 100 public files across five aliases match, after retrying two timed-out model reads | Read-only audit; no promotion occurred. |

Failed experiments and source identities are retained in `EXPERIMENTS.md`, `rendered-v1/`, `rendered-v2/`, and the earlier exchange probes. Graphics-only warmup did not eliminate the first-hit delay; shared audio initialization was the remaining measured cause in this driver. Passing counts are not evidence that fun or sensing is perfected.

## Play and publication

Local compiled preview: `http://127.0.0.1:54204/?boxingTrace=1#dojo`. This is a desktop loopback URL, **not a phone link**. Restart with `node .artifacts/sports-lab/boxing-exchange-2026-10-18/local-preview.mjs` if its process has ended; use the printed port.

The new preview payload is staged at `phone-preview/`: **55 compiled files, 33,016,217 bytes**. Source SHA-256: `da1c3d7f6b2a3405073190ca1dbddd8d8c85e5696c0fc5d5a94ed8b0edfaa6cb`. Dist SHA-256: `72d5b86aafba5d3a19f49c2b4dfb54ab52c88ded64be1b9c0f1b14ba251e38c6`. The exact file manifest and destination are in `payload-review.json`. No recordings, diagnostics exports, source, maps or Git history enter that payload.

The user approved this exact new payload with “Approve preview upload.” The normal approval check then allowed publication. New anonymous HTTPS preview: **https://posture-fpvm1bilz-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo**, deployment **dpl_77VRcbKz7yaNuXMb56HBbDcvTNoF**. All 55 served files were verified: 52 exact files and three HTML pages matching after removing only the known Vercel feedback-script injection. The camera policy is `camera=(self), microphone=(), geolocation=()`. Both published game modes passed the compiled camera/model/audio smoke, including diagnostic download, with zero page/network errors and zero native TTS calls. Results use the same desktop proxy fixture and remain distinct from physical phone acceptance. No production promotion occurred. The old immutable previews retain their original code.

## Ordinary-play acceptance

Open the verified phone preview, select **Shadow boxing**, and play normally for one round. Include an easy one-two, a same-hand repeat when invited, and a slip into the counter. Hold a glove out briefly once; it should not keep scoring. A useful response is simply whether hits reacted when expected, anything scored without a punch, and whether another round felt appealing. No technical drill or new calibration questionnaire is required.

Still unproven: real iPhone cold/warm timings, camera recall/false-positive rates, sustained thermal behavior, comfortable human recoil generalization, and whether the user finds this candidate satisfying. Those require physical play and feedback. No commercial valuation is inferred from laboratory tests.
