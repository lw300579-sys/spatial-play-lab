# Boxing control micro-refinement — October 19, 2026

The user called the prior Fluency build “this might be the best its ever been” after phone play. That exact build is now the preferred comparison foundation in `sports-lab/BOXING_PREFERRED_BASELINE.md`, with the two reported issues retained. Its source, compiled build, immutable URL and recovery copies are preserved. The frozen October 15 production baseline remains unchanged.

Successor: `boxing-control-2026-10-19-r1`, branch `codex/boxing-control`, commit `243560aaed2ae3c9fa00d31047795ec8f2fb4d22`.
Source SHA-256: `27543ce53881715afa529bdb3bbed02792dff9f320cb3b75fcd457f9648dd323`.
Dist SHA-256: `6dd3de6a5a18c0f8e837795895230a78642a42f548b773ce499737c1de92f78a`.

## Why the preferred version feels better

The 68.54-second recording shows sustained one-twos, repeated hands, body targets and defense-to-counter exchanges. The UI reaches 41 hit/streak credits, ten defenses and 27,115 points before the phone is picked up. Those counts include possible unthrown credits and cannot be treated as independent deliberate-action labels.

The observed continuity fits the code's natural per-hand recoil, exact accepted glove presentation, retention of actually captured peaks, swept contact and one visible required-hand mitt. Contact/score feedback is coherent and the normal exchange pacing stays familiar. This evidence supports preserving the interaction as a whole; it does not isolate one cause or establish a numerical phone recall improvement. The hook interval also includes wrong-hand attempts and wider paths; it is not a reason to loosen every hitbox.

## Focused corrections

A folded hand and elbow could move together and satisfy the old lateral strike route. The new shadow guard-integrity check requires coherent measured wrist-to-elbow change while preserving the existing outward thresholds, brief fast paths, cue ownership, token lifetime and natural recoil. It does not add a mandatory still guard. A 144-case constructed negative falls from 64 credits to zero. The actual renderer reproduces one unthrown hit in the preferred parent and zero in this successor; the subsequent genuine punches remain available.

A pelvis estimate could drift and satisfy a body-relative slip even with a stationary head. The new independent head-image witness rejects all 36 constructed cases without increasing the original slip distance or two-sample requirement. The progress meter now reflects the same two witnesses, so moving the estimated ruler cannot fill the bar. Cued ducks keep their existing knee/head/shoulder evidence.

An earned defense now shows a green `SLIP ✓` or `DUCK ✓` with full progress before the first counter. First-counter preparation changes from 250ms to 400ms: 150ms more for visible acknowledgment. Recognition/scoring remains immediate. It requires no additional user hold. Normal combination pacing, later counter steps and the four-second defense window stay unchanged. The focused renderer confirms no targets during acknowledgment, a visible success state, then exactly one fresh counter. Recorded trainer clips and iPhone unlock remain unchanged.

Result counts use neutral wording (`Mitts landed: … · Exchanges: …`) as a small polish.

## Validation and remaining uncertainty

All 348 application tests pass. The 198 inherited punch/contact assertions also pass with the actual shadow option enabled. All 512 shifted-guard sequences and 360 post-contact held/jitter controls retain their prior outcomes. The full rendered suite covers original punch responsiveness, one-two, same-hand recovery, whiffs, projection, cropped framing, wrong-hand/fresh-cue ownership, ducks, a 28-hit loop, rounds/rest and restart. The compiled test exercises real MediaPipe and original prerecorded audio using the prior screen-recording camera fixture; results, replay, local diagnostics, duration-specific PB and score-card export remain working.

A harder 5,184-case guard/noise matrix falls from 2,146 unthrown events to 42, with no newly failing negative cases relative to the parent. All residuals use the largest tested .006 normalized image jitter at 15fps. These sparse/heavy-noise ambiguities remain unresolved; this candidate is not a universal cure for automatic credits. One stricter intermediate rejected comfortable short punches and was discarded. See `EXPERIMENTS.md` for the retained failed tests and reasoning.

The 336 replay comparisons using the live shadow option introduce no regression rows from the preferred parent and no required regressions from the October 15 minimum. The generic three-sport 648-pair report retains 28 evidence/build-binding blockers and zero failures; it does not automatically ingest these separate browser/compiled reports. Physical holdouts and human acceptance of this successor remain pending. Typechecking retains 162 inherited diagnostics with none added.

The complete accepted CyberSkeleton declaration, setup, voice assets/player, camera/model scheduling, capture queue, contact/coordinates, cadence, dependencies, exchange sequences and required hands are unchanged. The existing outgoing recognition code is byte-identical after removing only the explicit guard-integrity calculation/veto/diagnostics. `preservation.json` verifies these boundaries. The independent raw-head corroboration and counter acknowledgment are the intentional defense changes.

## Recovery and phone check

Evidence: `.artifacts/sports-lab/boxing-control-2026-10-19/`. Source and dist are recoverable from `boxing-control.bundle` and the verified `boxing-control-source-and-dist.tar.gz`. Recordings, extracted frames, diagnostics, source and Git history are excluded from the public payload.

For phone acceptance, play normally with occasional relaxed guard adjustments, same-hand doubles and slips. The desired difference is fewer quiet-hand credits and a clearly acknowledged slip before the counter, while deliberate punches feel as easy as in the preferred version. If a stray credit persists, the local diagnostic export can align that incident with the exact pose/intent/cue data. No technical drill is required before ordinary play.

The final exact-source run passes all eleven rendered suites, all five captured-peak/cue/ownership controls, nine shifted-guard hits with two defenses, and both compiled camera/model/audio modes. The focused rendered counter appears 434.9ms after the defense score, with visible `SLIP ✓` and no intervening target. Final source, staged dist and recovery copies match the recorded hashes. The preferred Fluency source/dist remain unchanged; all 100 audited production files match their approved builds.

The user explicitly approved this exact public preview payload after automatic review requested separate approval. Published preview: https://posture-eg34y69pq-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
Deployment: `dpl_24Lmwi7Ww7TnbKwSX8puznAgBQwC`, preview target only. All 55 served files verify: 52 exact responses and 3 HTML responses with only the expected Vercel feedback-script injection. The camera permissions policy is verified. The public payload contains exactly 55 compiled application/model/audio files, 33,021,534 bytes, plus one routing manifest; private recordings, diagnostics, frames, source, Git history, source maps and environment files are excluded.

Both published compiled modes pass with no page or HTTP errors, using the local earlier screen-recording camera proxy through the actual MediaPipe and prerecorded audio pipeline. Results, score-card download, local diagnostic export and replay pass. After replay, a 65-second run delivers 608 fresh poses and 18 unique score events; natural round completion is true. This is desktop integration evidence, not physical phone acceptance or a measurement of deliberate-action recall.

All five production homepages still match their approved HTML after upload. The preferred Fluency preview's original HTML and local source/dist remain unchanged. This successor is available for phone feedback and has not replaced the preferred reference. Full state is recorded in `sports-lab/phone-checkpoints/boxing-control-2026-10-19.json`.
