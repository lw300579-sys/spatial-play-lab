# Double-jab return correction — October 19, 2026

The user called Control “great overall” and “pretty solid”, and isolated one remaining issue: the second of two jabs can score before another deliberate punch. This successor preserves that exact parent and corrects the reproduced return-motion path. The prior preferred Fluency reference and all October 15 production builds remain preserved. Later feedback is recorded in `sports-lab/BOXING_PREFERRED_BASELINE.md` and the Control phone checkpoint.

Build: `boxing-double-jab-2026-10-19-r1`.
Branch: `codex/boxing-double-jab`.
Commit: `863a803aff248043561bfc30cee8693cc7093c98`.
Source SHA-256: `ccd581ec1d245db7456d832d26b5fa393b9155adf531cc64a365739fbebb8765`.
Dist SHA-256: `2fb87914cc8281f62df1aa4855d1ec318809ef0699a23f75abc27a87d8f3663f`.

## What caused the reproduced extra hit

Relaxed-guard recovery could make the hand ready partway through its return. Its new origin was then a partially retracted arm. The rest of the same inward fold looked like travel away from that new origin, and the lateral detector could mint a fresh token. Fresh cue timestamps and single-use token ownership prevented reuse of the first token, but a second, incorrectly recognized token could legitimately pass those checks.

The correction keeps an independent raw forearm reference from the previous punch. While that forearm is still visibly restoring, the ready origin follows the return and clears its outward sample history. The next genuine reversal can immediately start the next punch. A settled guard clears the old reference so a later punch may leave a changed guard freely. No target delay, new cooldown or mandatory stillness is added.

Only the punch-intent module, diagnostic build ID and new maintained regression test change. The outgoing strike thresholds/onset code and swept contact function remain byte-identical. All other source files, gloves/character, cue/director timing, slip/duck behavior, confirmed-defense display, audio, capture queue, setup, results, replay, dependencies and assets match the parent. `preservation.json` verifies these boundaries.

## Recording and validation

The 55.52-second recording was reviewed across seven contact sheets at 2fps, with 12fps detail around 27–29.6 seconds and 15fps detail around 48–50.4 seconds. The repeated-jab intervals show a second credit during the hand's return; the later intended punch can arrive after the next instruction. The green slip acknowledgment remains visible before the counter. This supports a focused correction. Original phone pose/intent packets were not supplied, so the controlled reproduction is not claimed to recover the original numerical trace.

The 2,592 one-jab/return controls produce 104 extra return tokens in the untouched parent and zero in the successor, with every initial deliberate jab retained. Matching 2,592 immediate double-jab controls register both intended punches in every successor case, with no dwell between the completed return and next outward movement. These are synthetic event-separation results, not measured phone recall.

The focused rendered comparison selects the existing double-jab sequence first in a private fixture. The parent scores two from one jab plus return and advances to CROSS. The successor scores one and keeps the second JAB active; only a fresh deliberate jab advances it. The successor also passes natural progression through six setup hits and two defenses into the double-jab case. Early parent fixture attempts failed before reaching the case; their logs/traces are retained and their scope is documented in `EXPERIMENTS.md`.

All 350 maintained tests and 198 inherited punch/contact assertions with the actual shadow option pass. The full eleven-suite rendered run passes, including punch responsiveness, same-hand recovery, whiffs, one-two, ownership, cropped projection, ducks, a 28-hit/seven-defense loop, rest/round transitions and reset. All 512 prior shifted-guard holdouts and 360 held/partial-return noise controls retain their expected outcomes. The 336 actual-shadow-option replay comparisons introduce zero parent regression rows and zero required regressions from October 15.

The harder 5,184-case jitter matrix retains 42 automatic credits under its largest tested jitter at 15fps, unchanged from the immediate parent. This correction is specific to continuing recoil; it is not a universal elimination of false punches. Typechecking retains the same 162 inherited diagnostics with none added or removed. There is no claim of clean typechecking, formal release-policy acceptance, physical accuracy or universal phone acceptance.

## Recovery and publication

Evidence directory: `.artifacts/sports-lab/boxing-double-jab-2026-10-19/`. The committed source and exact dist are preserved in `boxing-double-jab.bundle` and `boxing-double-jab-source-and-dist.tar.gz`; extracting the archive reproduces both recorded hashes. Private video, frames and diagnostics are excluded from public staging.

Final local compiled checks pass in both camera/model/audio modes with no page or HTTP errors. Results, local diagnostic export, share-card download, duration-specific PB storage and replay pass. All five capture controls pass; the captured positive survives a 174.9ms render gap using the actual measured peak. The wrong-hand and old-cue capture negatives also had long render pauses, so those individual cases do not establish which rejection route owned their result. Independent inherited cue/ownership suites pass. The continuous shifted-guard renderer retains nine hits and two defenses. The committed source, compiled dist and restored recovery copy match their recorded hashes.

The user explicitly approved this exact public preview payload. Published preview: https://posture-d41pv29pc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
Deployment: `dpl_DT7afDqNT4iP9scFM1V3hWNQaj9f`, preview target only. All 55 served files verify: 52 exact responses and 3 HTML responses with only the expected Vercel feedback-script injection. The camera permissions policy is verified. The public payload contains exactly 55 compiled application/model/audio files, 33,022,147 bytes, plus one routing manifest; private recordings, diagnostics, frames, source, Git history, source maps and environment files are excluded.

Both published compiled modes pass with no page or HTTP errors, using the local earlier screen-recording camera proxy through the actual MediaPipe and prerecorded audio pipeline. Results, score-card download, local diagnostic export and replay pass. After replay, a 65-second run delivers 618 fresh poses and 10 unique score events; natural round completion is true. This is desktop integration evidence, not physical phone acceptance or a measurement of deliberate-action recall.

All five production homepages still match their approved HTML after upload. Both the positively reviewed Control preview and preferred Fluency preview retain their original HTML and exact local source/dist hashes. This successor is available for phone feedback and has not replaced the preferred reference. Full state is recorded in `sports-lab/phone-checkpoints/boxing-double-jab-2026-10-19.json`.
