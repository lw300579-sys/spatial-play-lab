# Boxing cue ownership and tracking fix — October 16, 2026

An isolated candidate implements and tests the confirmed pipeline fixes. The original boxing project, all three approved source trees, exact approved builds, and production deployments remain preserved. This is a tested candidate, not a claim of phone acceptance or Wii Sports equivalence.

Candidate: `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-fix-2026-10-16/candidate`

Git branch: `codex/boxing-cue-ownership`. Approved source/configuration tag: `approved-source-before-boxing-fix` (`8283fa2`). Fix commits: `be9b043` and crop-edge refinement `6220c4f`. A portable Git bundle and binary patch are alongside the candidate. They include the before checkpoint; dependencies remain independently copied and the package lock is unchanged.

## Confirmed defects and changes

| Finding | Evidence | Minimal correction |
| --- | --- | --- |
| A live, unused opposite-hand token can clear a cue it predates | Actual approved controller reproduction scores two hits from the timed sequence. Right token minted at page time 9,988.2 ms; the cross scored at 10,059.8 ms. A separate controlled probe also demonstrates the 270 ms token lifetime. | Target records its first rendered-frame presentation fence in page-monotonic time. Contact accepts only a new token whose outward motion was first observed after that fence. Target cannot score before its mesh has participated in a frame. |
| Rendered and collision glove disagree | Approved controller's observation-only trace contains 27 contact checks and a maximum x/y disagreement of 0.31244 stage units. The code runs a second filter with acceleration and 140 ms compensation for collision, separate from the displayed glove. | Point overlap reads the actual displayed mesh. Raw pose still owns intent; raw swept contact remains available for crossings between camera samples. |
| Historical sweep persists | Actual-module tests show the old origin-to-current sweep keeps including an old crossing on later samples. | Initial recognition uses the coherent extension's sweep; subsequent packets use previous-to-current wrist segments. Duplicate display frames retain the same sample geometry. No outside/inside ring latch is introduced. |
| Camera crop is missing from boxing coordinates | App displays the mirrored video with centered `object-fit: cover`, but the boxing projection used the full-image normalized frame stretched to the canvas. A 4:3 input on a 390×844 display requires approximately 2.89× horizontal extent. | A shared `cameraStage` cover transform is used for boxing glove ingestion, raw collision points, target anchors, shoulder-scaled contact radius, and raw sweeps. Mitt x is bounded inside the visible arena when its tracked shoulder is in a cropped-off margin; a rendered test explicitly covers that condition. Anatomical intent remains in camera coordinates with camera aspect. Guard and defense use that same camera aspect. |
| Inferred depth changes apparent x/y | Glove world z was inferred wrist depth while target/contact is evaluated in the stage plane. Perspective magnifies x/y as z approaches the camera. | Boxing glove renders at z=0. Raw depth remains an anatomical intent feature. The deliberate 0.08 stage-unit wrist-to-fist offset remains. |
| One occluded hand hides both; reacquisition retains old motion | Rendered approved-source test loses both meshes when only the right wrist becomes invisible. Code filters and extrapolates without per-hand loss/gap reset. | Per-hand visibility and reset on invalid packets, gaps, or large jumps; reset velocity and filters, snap to the reacquired wrist. Existing visual visibility threshold (.2), scoring confidence (.45), filter constants and prediction horizon remain. Position interpolation preserves its 60 Hz feel while accounting for render delta. |
| Non-finite tracking can advance a target as if tracking were usable | Presence previously checked confidence without finite x/y. | Invalid body coordinates pause the existing round/target clocks; a rendered regression checks resumption. |
| Isolated rebuild loses approved styles | Earlier rebuild and initial candidate omit 232 approved CSS declarations. | Explicit utility coverage derived from approved generated CSS. Final CSS is byte-identical to approved: `index-BTaT4HXf.css`, SHA-256 `c699eb175793a1b017b4e497112e8d229e6919dfcd0a820c3f9844cb5044be2f`; 3,576 declarations, zero missing/added. The historical reason for the extra generated utilities is not proven. |

Motion onset is an interval between two camera samples, not an invented exact physical time. If this interval straddles cue presentation, the candidate preserves ambiguity and allows it; motion already observed before presentation is rejected. The presentation timestamp marks the mesh's first frame participation, not a measured panel photon time. Detector submission, arrival, frame participation and wall clocks are kept distinct. No confidence increase, fixed post-cue waiting period, new global cooldown, broader radius, or anatomical detector rewrite was introduced.

Side restriction, coherent motion, elbow/depth corroboration, return-to-guard rearming, token lifetime/consumption, one hand per contact frame, canonical once-only target resolution, scoring formula, target expiry, cue director, round lengths and rests remain. The obsolete second predictor is no longer used by boxing collision; its exported legacy implementation remains available rather than being broadly rewritten.

## Pipeline and telemetry

`camera pixels → raw landmarks + sample/arrival/seq/aspect → per-hand PunchIntent → token + onset interval → cue ownership → visible point / raw sweep → side/confidence/objective/contact gate → consume → canonical resolution → score → director next cue`

`CyberSkeleton` consumes the same raw wrist packet, converts cover coordinates, filters once per packet, predicts between packets and publishes the mesh position used by point collision. Targets spawn before collision in the controller but remain ineligible until presentation and fresh intent. Shadow director advances from canonical outcomes; unresolved targets expire after 4.5 seconds. Guard, defense, rest, tracking pause and final game over are intentional non-spawning states, not an indefinite-spawn watchdog failure.

Enable with `?boxingTrace=1` before `#dojo`. Telemetry is local-only, disabled by default and bounded to 12,000 events; exports report dropped older events. `window.boxingTrace.download()` exports JSON; `clear()` starts a fresh case. It records:

- Raw landmarks, confidence, sequence, camera aspect, detector submission and arrival.
- Per-hand token ID, onset interval, mint/expiry, origin, prepared/recovering/consumed state, motion features, jumps/loss and rejection reasons.
- Filtered, predicted and displayed glove positions/velocity/visibility on each rendered frame.
- Target birth, first frame participation, cue fence, position/age, resolution, round/director state and tracking pause.
- Per-hand contact radius, point and swept distances, accepted/rejected reason, token consumption through the score event, target ID and exact score increment.
- Defense anchor mode, neutral, progress, latch/pending event and cue phase.

This is a rolling flight recorder. Export separate short cases to retain the beginning of a long session. Raw pose timestamps are detector-submission times, not measured exposure times. Existing HUD publication can trail the contact popup; HUD frames alone are not contact timestamps.

## Recording investigation

Original recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-16-2026 15-48-53_1.mov`, SHA-256 `a35b9579bd32a0af2ff16939405cdb4e2d941e6b6acf181301a71f07b7cda75b`. The earlier dense frame/PTS review is in `docs/BOXING_RECORDING_REVIEW_2026-10-16.md` and `.artifacts/sports-lab/boxing-recording-2026-10-16/`.

Two full diagnostic reinferences use the actual lite model at 30 fps: original displayed orientation and a horizontal flip, since the app explicitly mirrors its video. Each contains 893 tracked frames. Actual approved/candidate PunchIntent and DefenseTracker event sequences are identical on each identical proxy input in both consume-on-recognition and leave-unconsumed diagnostic modes. Those consumption policies do not reconstruct the original game contacts.

The 13.56 s window contains a recovery followed by another outward movement. The 26.98 s window also contains a short outward movement. Neither is a certified mandatory no-hit negative. Repeated jabs and comfortable short forward punches remain positive regressions. Both windows have saved per-sample proxy detector states; 30 fps resampling is not exact original-frame replay. Mirroring changes inferred anatomy and hand IDs, which further demonstrates why original phone hand ownership cannot be recovered reliably from AR screen pixels.

The missed-cross and duck windows remain diagnostic cases. For example, the unmirrored proxy remains on a hips defense anchor throughout 15.8–16.7 s and produces no defense there; its maximum progress is approximately 0.9904. In 21.5–25.9 s the right tracker reports recovering on 111 of 132 samples, armed on 14, jump on four and minted on three. This supports investigating rearm/arm evidence and body framing, but does not prove the phone's internal state. Without visible knees, a rigid head/hip descent can be underrepresented by a head-relative-to-hips detector. Broadening a duck threshold or rearming a held extension from these proxies alone risks false positives, so those anatomical rules were preserved.

## Validation and evidence

All evidence is under `.artifacts/sports-lab/boxing-fix-2026-10-16/evidence/`; `completion.json` binds the finished results and file hashes.

- 123 candidate tests pass (all 88 original tests plus cue ownership, fresh sweep, interval ambiguity, camera projection and additional camera-aspect coverage). The original 10–60 Hz intent positives and negatives remain passing.
- 102 sports-lab infrastructure tests pass.
- Rendered suites cover guard/depth jitter, short forward punches in both boxing styles, once-only scoring, natural one-two without both hands settling, tracking loss, defense/counter progression, old opposite-hand token rejection, single-hand occlusion/reacquisition, point/visual equality, invalid coordinates, expiry/retry, repeated punches, double jabs, hooks, body cues, round rest/continuation and restart. A recognized off-ring punch and subsequent fresh re-entry are tested through the controller, not only a pure distance function.
- The final seven rendered suites pass against an unchanged source and harness (`verified-final-browser/boxing-browser.json`). The continuous rendered exchange test earns 28 unique punch outcomes and seven defenses, with one deliberately expired target. Both following rounds resume cue production, game over stops scoring, and reset emits new cues. Round/rest wall-time advancement is controlled by the test; this is not a three-minute physical endurance claim.
- 100,000 shadow-director frames emit 1,005 cues, resolve 862 hits/143 misses, and cover failed emission, tracking gaps and missed defenses. Longest ready/guarded empty interval is 1.117 seconds. Trainer tests separately cover 17,614 cues across 300 modeled rounds and 100,000 scheduler beats. These are simulations, not extra independent players.
- Paired corpus/soak replay: 654 comparisons across 27 sessions, zero detected failures. Its overall release gate remains BLOCKED because independent holdout/device evidence is missing; this adapter evidence alone does not exercise the rendered resolver.
- Approved/candidate positive browser checks passed before and after. The ownership negative fails on approved source with two hits and passes on candidate with one, then accepts a fresh cross. The baseline remains deliberately unfixed.
- Projection tests use independent CSS pixel geometry over portrait/landscape dimensions and 4:3, 16:9 and portrait camera ratios. Rendered marker checks include opposing inferred depth; marker z is zero and x/y agrees with cover projection within the recorded tolerance. Physical display latency is not established by this test.
- The exact non-instrumented production static build also passes a 30-second fake-camera replay of the supplied recording (explicitly unmirrored). It captures 1,434 raw pose events, presents seven targets, resolves four misses and two unique punch scores, with zero JavaScript errors. Desktop render-frame p95 is 33 ms and maximum interval 65 ms in this run; neither is a physical phone latency measurement. Source/build fingerprints stay unchanged. The input includes old AR graphics and therefore cannot serve as an uncontaminated camera holdout. Earlier instrumented replay attempts invalidated by harness changes are retained as superseded diagnostics and are not counted as passes. The final runner is `production-smoke.mjs`, with evidence in `production-static-smoke/production-smoke.json`.
- Production build succeeds. Final CSS equals the approved bytes. Preservation hashes confirm all three original and frozen sources and frozen production builds unchanged. No production deployment was made.

First-impact cold shader/FX compilation produced a roughly 203 ms desktop interval in one diagnostic run and triggered the existing 200 ms freshness pause. Timing-sensitive ownership reproduction explicitly warms its initial effect, resets, and excludes that warm-up. Cold-start behavior and actual phone load still need device evidence; desktop frame p95 is not proof of phone or camera-to-photon latency.

## Run and reproduce

Desktop camera preview (dependencies already present):

```sh
cd '/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-fix-2026-10-16/candidate'
npm run dev -- --host 127.0.0.1 --port 5188 --strictPort
```

Open `http://127.0.0.1:5188/?boxingTrace=1#dojo`, allow the camera, use the normal boxing setup and start the round. Omit `boxingTrace=1` for normal uninstrumented play. Mobile camera access needs a trusted HTTPS origin; a plain LAN HTTP address is not an equivalent phone test. A reviewed HTTPS preview can be built from this candidate after local review; no live alias needs replacement to test it.

Reproduce the full rendered suite from the website workspace (choose a fresh output directory):

```sh
cd '/Users/ariswerdlow/Downloads/My Website'
SPORTS_BROWSER_CHANNEL=chrome node scripts/sports-lab/browser/boxing-fix-suite.mjs \
  --root .artifacts/sports-lab/boxing-fix-2026-10-16/candidate \
  --out .artifacts/sports-lab/boxing-fix-2026-10-16/evidence/my-new-browser-run
npm --prefix .artifacts/sports-lab/boxing-fix-2026-10-16/candidate test
node scripts/sports-lab/boxing-css-audit.mjs \
  .artifacts/sports-lab/baselines/phone-approved-2026-10-15/boxing \
  .artifacts/sports-lab/boxing-fix-2026-10-16/candidate /tmp/boxing-css-check.json
```

For a clean recovery copy, clone `boxing-candidate.bundle` into a new directory. To inspect the approved source, check out `approved-source-before-boxing-fix` in that recovery clone. To undo these changes in the candidate, revert `6220c4f` followed by `be9b043`; do not reset the shared website or overwrite the frozen baseline. Candidate dependencies can be restored from the unchanged lock with `npm ci` if needed.

## Strongest next acceptance method

1. Record the original camera stream without AR overlays, synchronized pose packets/arrival/render events and the new decision trace during labeled cue-response trials on the actual phone. Keep an independent view of physical hands. Correlate video callbacks without claiming they identify the exact inference exposure; measure true camera-to-display latency separately with an external high-speed view and visible clock/flash marker.
2. Pair baseline/candidate trials by device, framing, person, hand, technique, seed and input. Replay identical raw poses for logic isolation; replay identical original pixels through the pinned model/worker/GPU pipeline for model isolation. Use optical phone replay only as another diagnostic layer, then validate natural live play.
3. Pre-label intended hand/target and extension interval independently of score, with separate ambiguous labels. Use two blinded reviewers for disputed motion. Include comfortable short straights and fast doubles as positives, as well as recoil, guard adjustment, pointing, scratching, torso translation, off-ring motion and occlusion negatives. Do not convert unresolved video events into negative labels just to improve a metric.
4. Hold out people and complete recording sessions from tuning. Vary camera aspect/orientation, distance, lighting, clothing/background, occlusion, 10–60 Hz input, thermal load and interruptions. Count independent attempts and report per-hand/technique recall, false scores per negative minute, duplicate/wrong-cue scores, recovery time, spawn continuity and latency distributions. Bootstrap by person/session rather than treating adjacent frames or augmented copies as independent users.
5. Preserve the exact approved positives as regression requirements. Set physical acceptance margins before reviewing candidate results. Verify cold start and at least one long thermal session, all round transitions and rematch. The expected standard includes exactly one score per intent/target and zero pre-cue/wrong-hand scores in deterministic cases. Human recall, comfort, addiction and Wii-level feel require real playtesting; the current evidence does not certify them.

Remaining material limits: original phone pose/confidence/cue traces are unavailable; exact causes of all recorded missed crosses and the knees-occluded duck are not verified; real iPhone/Safari rendering, haptics, cold-start and thermal latency are untested; non-boxing modes sharing CyberSkeleton have no new physical acceptance. No test proves literal endless rendering, but cue production is tested through long simulations, misses, pauses, every round and restart while preserving the intentional final game-over state.
