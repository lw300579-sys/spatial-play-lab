# Hook/guard control refinement — October 19, 2026

This successor addresses two reproducible ways preparation/return movement can create an automatic credit, while preserving the latest Double Jab build and the earlier positively reviewed Control and preferred Fluency references. It does not claim every phone misfire is resolved: the original phone tracking diagnostics were not supplied, and approximate re-inference did not reproduce the specific suspicious hook event.

Build: `boxing-hook-control-2026-10-19-r1`.
Commit: `0bd8c49ab4929e8c9f60e7e4603df6e235b046a9` on `codex/boxing-hook-control`.
Source SHA-256: `4c20aa68e77c82b668948bfbd6640a68a5fbc2879e5e63d57b54122a1605edfd`.
Dist SHA-256: `a0f90a48fc87556d45463162c80300775c947bace3337c2b5fc000b22f4847dc`.

## What the recording shows

The 64.97-second recording was reviewed across nine 2fps contact sheets, with 15fps detail at 32–35 seconds and 12fps detail at 58–60.2 seconds. One hook credit appears while the left fist settles near the chin after a right cross. Later hooks show clear deliberate sweeps; double jabs visibly use distinct punches. The HUD reaches 31 hit/streak credits, seven defenses and 15,045 points before phone pickup. Those totals include possible unthrown credits and are not independently counted deliberate actions.

A local CPU run re-inferred 555 diagnostic frames from the recorded pixels. Crop, mirroring, projection, compression, overlays, cadence and runtime differ from the original phone pipeline. It did not reproduce the exact original suspicious event. Clear later hook detections remain available in the approximate replay, but the session stays diagnostic/unreviewed and is not a physical holdout or original pose trace.

## Focused changes

A folded low-elbow hand rising back toward the chin could satisfy the lateral detector. The new preparation check follows that upward guard raise and clears its old outward samples. A horizontal hook sweep, elbow drive or visible unfolding can still immediately earn a punch. No extra cooldown, mandatory still guard, stricter hook direction or smaller hitbox is introduced.

A broader prototype incorrectly rejected 144 compact hooks and was discarded. The final version removes 912 false credits in 1,458 guard-raise controls while retaining all 2,146 hooks recognized by the parent across a separate 2,916-case matrix, with zero regression rows. The other 770 inherited unrecognized cases remain. This is preservation of sensitivity, not perfect hook recall.

A focused rendered comparison confirms that raising guard can clear a hook mitt in the parent. This successor leaves the same mitt active and scores it once when the deliberate sweep follows.

Regression work also exposed an inherited short-gap failure: a 228ms delivery gap erased recoil context and allowed the remainder of a jab return to count again. Identical synthetic packets produce the same extra token in the untouched parent. The correction invalidates every old attack token while retaining only recent, non-scoring guard geometry across bounded gaps/pauses. Both the detector and its two existing pause/discontinuity call sites use this contract. Long gaps, anatomical jumps and session resets clear the context. The next fresh guard and deliberate punch remain available.

Maintained controls cover direct gap resumption and repeated outer suspension for both hands. The exact failing packet sequence now produces one token. The full rendered double-jab scenario leaves the second jab active after return and advances only for the fresh jab. A further 108 jab → return → upward preparation → immediate hook controls also pass.

## Validation and limits

All 355 maintained application tests and 198 inherited punch/contact assertions using actual shadow recovery pass. Synthetic families retain 2,592 one-jab returns with no extra credits, 2,592 immediate double-jab pairs, 512 shifted-guard holdouts and 360 held/partial-return noise controls. The 336 replay comparisons introduce zero parent regression rows and zero required regressions from October 15.

The harder 5,184-case guard-jitter family retains 40 automatic credits, versus 42 in the immediate parent, with no newly failing cases. All residuals use its largest tested jitter at 15fps. These ambiguities remain unresolved. Typechecking retains the same 162 inherited diagnostics with none added or removed; this is not a clean typecheck or formal release-policy acceptance. Desktop/synthetic evidence does not establish phone recall, latency, fun or commercial success.

Original strike thresholds, onset/token/lifetime behavior, swept contact and the normal recoil algorithm are preserved. The main component is byte-identical after normalizing its two explicit reset-to-suspension substitutions, preserving the full glove/character renderer, targets, effects and flow. Other source, cue/director pacing, defense confirmation, camera queue, voice, setup/results/replay, dependencies and assets are unchanged. See `preservation.json` and the retained rejected prototypes/failing traces in `EXPERIMENTS.md`.

## Recovery and phone feedback

Evidence directory: `.artifacts/sports-lab/boxing-hook-control-2026-10-19/`. Committed source and exact compiled build are preserved in `boxing-hook-control.bundle` and `boxing-hook-control-source-and-dist.tar.gz`. Private recordings, frames, diagnostic proxy video/poses, source and Git history are excluded from public staging. Existing preview links and October 15 production builds remain unchanged.

Final exact-source checks pass all eleven rendered suites, the focused hook and double-jab scenarios, five captured-pose controls, nine continuous shifted-guard hits with two defenses, and both compiled camera/model/audio modes. Results, score-card download, local diagnostics, duration-specific PB storage and replay work. Source/dist/staging and extracted recovery hashes match. These reports retain actual frame gaps and do not substitute for original phone diagnostics or human acceptance.

The user explicitly approved this exact public preview payload. Published preview: https://posture-9avs6mpvc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
Deployment: `dpl_36zske8f8TaDNXLfNLg6nDig7Uat`, preview target only. All 55 served files verify: 52 exact responses and 3 HTML responses with only the expected Vercel feedback-script injection. The camera permissions policy is verified. The public payload contains exactly 55 compiled application/model/audio files, 33,023,655 bytes, plus one routing manifest; private recordings, diagnostics, frames, source, Git history, source maps and environment files are excluded.

Both published compiled modes pass with no page or HTTP errors, using the local earlier screen-recording camera proxy through the actual MediaPipe and prerecorded audio pipeline. Results, score-card download, local diagnostic export and replay pass. After replay, a 65-second run delivers 575 fresh poses and 13 unique score events; natural round completion is true. This is desktop integration evidence, not physical phone acceptance or a measurement of deliberate-action recall.

All five production homepages still match their approved HTML after upload. The latest Double Jab, positively reviewed Control and preferred Fluency previews retain their original HTML and exact local source/dist hashes. This successor is available for phone feedback and has not replaced the preferred reference. Full state is recorded in `sports-lab/phone-checkpoints/boxing-hook-control-2026-10-19.json`.

Normal phone play remains the next acceptance step. If another automatic credit occurs, the existing local `⋯ → Save diagnostics` export can identify the original intent, cue, confidence and tracking-gap sequence; a screen recording alone cannot recover those numerical signals.

## Subsequent user phone approval

The user supplied `ScreenRecording_10-19-2026 15-27-36_1.MP4` and said “it looks pretty awesome to me. nearly perfect and mastered. remember this”. This exact published build is now the preferred boxing reference. Recording SHA-256: `97668d13b711ee69d7537bb0db7f425feda5db2477c2cfe97fa75936c8eab70d`. The recording was identified and hashed in this preference-recording turn, without claiming a new visual or numerical analysis. This is qualitative phone-play acceptance; previous laboratory limits remain. The source and dist hashes were rechecked unchanged. No gameplay edits, redeployment or production promotion occurred.
