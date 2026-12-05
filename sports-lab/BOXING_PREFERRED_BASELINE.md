# Preferred boxing standard

## Standalone Jiku Boxing release — December 2, 2026

At the user's request, Jiku Boxing was split into its own standalone entry sharing the pose/camera worker engine with Jiku Fitness (`VITE_APP_MODE=boxing`), without modifying the frozen `r23` baseline or `posture-app-six.vercel.app`.

- **Standalone Production URL:** https://jiku-boxing.vercel.app/ (and Glovework at https://jiku-boxing.vercel.app/gloves.html)
- **Vercel Project:** `nms-projects-e9ba3578/jiku-boxing` (`prj_2xk4ku21w2ER35OElAWnGKXYt0eI`)
- **Deployment URL:** https://jiku-boxing-6ewxa6jie-nms-projects-e9ba3578.vercel.app
- **Build & Manifest:** `jiku-f203a3ae16f6349c` (`appMode: "boxing"`, `workerEnabled: true`), `release-manifest.json` `artifactSha256`: `b1e5d3c9b43fffb3659ecbb88cc87fbf54e7627089c7d031dd5bfcde9eac7386`
- **Source copy:** `.artifacts/jiku-boxing-standalone/` (457/457 unit tests, `tsc --noEmit`, 13 pinned runtime assets verified, Playwright 390px/1280px Fight Setup, Tap Mode -> Ring -> Fight Setup, root-URL pose worker boot, and Glovework back-link verified).

## Current Vercel release — November 30, 2026

The user requested production promotion of the AR candidates. The worker-enabled build `jiku-cfcfdddcbdf5a576` serves Jiku Fitness, Boxing, and Glovework on production deployment `dpl_4G7eUXjUqad36E6gTAm3d5Cmtomx`. The release manifest identifies artifact `c959e535f5811b540fbe7e65da68d54dc8a777369446483af1aca02e642a3abc`.

The final build reproduced r23’s rendered glove-motion replay and passed the r27 startup comparison. Physical iPhone acceptance for this new build is pending. Preserve r23 as the phone-approved gameplay reference and r27 as the prior startup reference. See the [release record](../docs/design/PORTFOLIO_AND_AR_RELEASE.md).

## r27 startup reference — November 30, 2026

The user requested production promotion of r27. Vercel promoted the tested preview `dpl_2qyMBBUB7iSEK83eUUGNkHZ2MS9Q` to production deployment `dpl_2iDRokDK7F5354PkGiYzhSb2v5Gs`, build `jiku-5043602dfae38542`. Both production aliases were verified against the preview artifact `300472a3b31ac55baf6cab08aaa5743c7da2f50809e5fcecaf66935f395d0fef`, including camera permissions and the cache headers for the compressed tracking files.

- [Production Boxing](https://posture-app-six.vercel.app/#dojo) · [Second production alias](https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo) · [Production Glovework](https://posture-app-six.vercel.app/gloves.html).
- The r27 release verification record is in `.artifacts/jiku-dojo-r27/verification.json`. Use the r23 recording and frozen build below as the phone-approved gameplay comparison.

## Phone-approved gameplay standard — r23, November 30, 2026

After iPhone play, the user called r23 “the new standard and the best its ever been.” Future boxing changes start from this exact build and must preserve its feel. Compare a candidate side by side with the r23 phone preview before replacing the preferred reference.

- **Continuous hand attachment.** Each camera glove follows its own fist through guard, lowering, lateral movement, punches, and recall. During a brief loss the last pose coasts and fades. On reacquisition the glove follows the recovered fist. AR uses the mirrored camera framing.
- **Clean input ownership.** Guard movement, lowering one or both hands, and tracking gaps earn no punch credit. Preserve deliberate body shots, hooks, straight punches, and quick same-hand follow-ups.
- **Arcade timing.** Eligible punches score on planar overlap at the first eligible sample. Impact effects and glove deformation reinforce the hit. Sunny and the other opponents present clear head, body, and counter openings. A deliberate dodge cancels the incoming strike and opens a counter window.

The recording shows camera Title Bouts against Sunny and Kenji, with slips, counter hits, knockdowns, rematch, next-rival progression, and completed fight cards. This is qualitative iPhone approval from the user. The recorded desktop replay and synthetic checks retain their separate scope.

- Phone preview [Play r23](https://posture-ormqv856b-nms-projects-e9ba3578.vercel.app/#dojo).
- Phone-approved preview deployment `dpl_82DpXWPoTtteZTWCW7xAfo6Nw3NT`.
- Original r23 production deployment `dpl_FknQXsiG1Pfb72y1mZg9FqazWxea`, promoted from the approved preview on November 30. [Play the archived r23 deployment](https://posture-is1ubakyo-nms-projects-e9ba3578.vercel.app/#dojo).
- Build `jiku-5f1729f5a6cc8840` with release manifest SHA-256 identity `bfe66289c9027275886785f923108a05d0d7a2259064472f239605160b640447`.
- Frozen source, exact compiled build, and independent dependencies under `.artifacts/sports-lab/baselines/boxing-phone-approved-r23-2026-11-30/source/`. Build or edit from a separate copy.
- Recovery archive `.artifacts/sports-lab/baselines/boxing-phone-approved-r23-2026-11-30-portable.tar.gz`. The private phone recording is preserved separately in the checkpoint’s `evidence/` directory.
- [Current baseline pointer](boxing-preferred-baseline.json) and [phone approval record](phone-checkpoints/boxing-r23-2026-11-30.json).

## Earlier preferred reference — Hook Control, October 19, 2026

The user played `boxing-hook-control-2026-10-19-r1` and explicitly said:

> it looks pretty awesome to me. nearly perfect and mastered. remember this

Hook Control remained the preferred reference until the r23 approval. Its October controls, especially hook and guard separation and double-jab recall, remain relevant historical comparisons.

- Preview: https://posture-9avs6mpvc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
- Deployment: `dpl_36zske8f8TaDNXLfNLg6nDig7Uat`
- Source: `.artifacts/sports-lab/boxing-hook-control-2026-10-19/candidate`
- Commit: `0bd8c49ab4929e8c9f60e7e4603df6e235b046a9`
- Source SHA-256: `4c20aa68e77c82b668948bfbd6640a68a5fbc2879e5e63d57b54122a1605edfd`
- Exact dist SHA-256: `a0f90a48fc87556d45463162c80300775c947bace3337c2b5fc000b22f4847dc`
- Recovery: `boxing-hook-control.bundle` and `boxing-hook-control-source-and-dist.tar.gz` in the evidence directory; verified recovery hashes are in the checkpoint.
- Phone recording: `/Users/ariswerdlow/Downloads/ScreenRecording_10-19-2026 15-27-36_1.MP4`
- Recording SHA-256: `97668d13b711ee69d7537bb0db7f425feda5db2477c2cfe97fa75936c8eab70d`
- Historical index: `sports-lab/phone-checkpoints/boxing-hook-control-2026-10-19.json`
- Acceptance record: `sports-lab/phone-checkpoints/boxing-hook-control-2026-10-19.json`

This is strong qualitative human phone-play approval. Preserve the recorded laboratory limitations; this feedback does not establish numerical perfection or formal three-sport release acceptance. The October 15 production baseline and all deployment aliases remain unchanged. No gameplay changes or redeployment were made to record this preference.

## Earlier preferred foundation — Fluency


The user played `boxing-fluency-2026-10-19-r1` and said:

> this might be the best its ever been.. remember that and study exactly why.

They identified two remaining issues: occasional punch credit without a deliberate punch, and a slip cue that can feel too quick or be immediately overshadowed by a target. Their request is to study these in depth and make micro refinements while protecting the current feel.

At that stage, this was the preferred boxing comparison foundation. Preserve its normal exchange pacing, natural same-hand recoil, exact accepted gloves, trainer recordings/iPhone unlock, hand colors, compact setup, quick/full rounds, duration-specific personal bests, reliable results and replay. Do not solve the remaining false credits by broadly making genuine punches harder to register. Compare each successor against this version and the October 15 approved minimum. Keep this version and its public URL recoverable; do not overwrite it or promote another experiment to preferred status without phone feedback.

- Source: `.artifacts/sports-lab/boxing-fluency-2026-10-19/candidate`
- Commit: `3a532fa29fca498794e224809ad424e9e7e42f93`
- Source SHA-256: `8123720a11b60225ec541c49feb25675d6e2ed6486409a233c01c0758713fdca`
- Exact dist SHA-256: `6ee8a236669673d463f5ceb5705ed01efe8e269f70fb1c3977dc7fd4348d4d28`
- Preview: https://posture-4jcovk8s1-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
- Deployment: `dpl_GmE8EAnYjty3v84f98EjLQxA6JTj`
- Recovery: `boxing-fluency.bundle` and verified `boxing-fluency-source-and-dist.tar.gz` in the same evidence directory.
- Phone recording: `ScreenRecording_10-19-2026 11-16-49_1.MP4`, SHA-256 `eb7d4d31c6b19b02802af1af356b88c389b856b31decc55f47c8948f2b573ef4`.

This records a qualified, positive human preference and known remaining issues. It is not a claim of perfect sensing, complete physical acceptance, measured accuracy, Wii Sports parity or commercial success. The frozen October 15 production baseline and aliases remain unchanged.

## Later positive phone feedback — Control, October 19

The user played `boxing-control-2026-10-19-r1` at https://posture-eg34y69pq-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo and said “seems great overall” and “other than that its pretty solid. not perfect but getting there”. The remaining reported issue is specific: with two jabs in a row, the second sometimes scores before a second deliberate punch. Preserve the Control build's guard-integrity checks, corroborated slips, visible defense acknowledgment and established feel while correcting this return-motion error. Use this latest positively reviewed implementation as the immediate parent for that correction, and continue comparing against the preferred Fluency foundation and October 15 minimum.

- Control commit: `243560aaed2ae3c9fa00d31047795ec8f2fb4d22`
- Source SHA-256: `27543ce53881715afa529bdb3bbed02792dff9f320cb3b75fcd457f9648dd323`
- Dist SHA-256: `6dd3de6a5a18c0f8e837795895230a78642a42f548b773ce499737c1de92f78a`
- Deployment: `dpl_24Lmwi7Ww7TnbKwSX8puznAgBQwC`
- Recording: `ScreenRecording_10-19-2026 14-00-08_1.MP4`, SHA-256 `029d604068852f72dfbad91e0e5f0f1e14cd69397dd37b0da4cf6fb51b652839`.

This is positive phone feedback with a known issue, not unconditional acceptance of automatic double-jab scoring. Keep both prior previews recoverable; do not overwrite either one.

## Later tentative improvement — Double Jab, October 19

After playing `boxing-double-jab-2026-10-19-r1`, the user said “i think it might be better” and reported minor automatic credits that they believe affect left hooks. This is tentative positive feedback, with a remaining issue, not full phone acceptance. Study the recording and preserve the double-jab return correction, natural recoil, defense confirmation and existing gameplay while refining hook/guard separation. Use Double Jab as the immediate parent; do not revert to an older detector to solve the hook symptom.

- Preview: https://posture-d41pv29pc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo
- Commit: `863a803aff248043561bfc30cee8693cc7093c98`
- Source SHA-256: `ccd581ec1d245db7456d832d26b5fa393b9155adf531cc64a365739fbebb8765`
- Dist SHA-256: `2fb87914cc8281f62df1aa4855d1ec318809ef0699a23f75abc27a87d8f3663f`
- Deployment: `dpl_DT7afDqNT4iP9scFM1V3hWNQaj9f`
- Recording: `ScreenRecording_10-19-2026 14-29-44_1.mov`, SHA-256 `e7c1ba3c5412987287ad7034ca52e61c0f1c8d5b55f7adbec31ba1e61ce5cbb2`.

The preferred Fluency reference, positively reviewed Control preview and latest Double Jab preview all remain recoverable. A recording's visible credits do not establish independent action labels or numerical phone recall.
