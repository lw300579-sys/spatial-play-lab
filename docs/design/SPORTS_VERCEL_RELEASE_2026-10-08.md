# Sports gameplay production release — October 8, 2026

The tested baseball, tennis and boxing builds are published on their existing Vercel production URLs. Local changes were an intermediate implementation and verification step; they were insufficient for the user's phone testing. This release closes that delivery gap. It does not establish Wii Sports parity.

| Game | Public phone URL | New deployment |
| --- | --- | --- |
| Baseball | https://ar-baseball.vercel.app/ | `dpl_DMG3J3CBBR3CdWCTaGiX4M1VoJLc` |
| Tennis | https://artennisgame.vercel.app/ | `dpl_3kGz8qAdP4UVHvusYJLiuVjtg6Wf` |
| Boxing | https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo | `dpl_7vG3oyBxiT1k5Mn1yWGmw18cGWKZ` |

The 22 changed source/test files were checked against their tested candidates before release. Existing production builds were staged through Vercel's prebuilt output format, preserving the apps' configured security headers. Each uploaded HTML entry point matched the tested SHA-256 checksum before explicit promotion. Vercel inspection of each public URL resolved to the new READY deployment. All 57 public files (14 baseball, 14 tennis, 29 boxing) subsequently matched the tested SHA-256 checksums, including the camera model and WebAssembly assets.

Live browser regressions passed for the baseball and tennis player-paced guides, focus containment and denied-camera exits. Boxing's guide and round start passed at 320px and 390px. These checks run in desktop Chrome with mobile viewport sizes; they are not real-phone camera testing. The preceding implementation passed 129 automated tests and all three production builds.

Release evidence is in `.artifacts/sports-2026-10-08/vercel-release/`: project-specific tested file hashes, downloaded staged HTML, `release.json`, and `live-artifact-verification.json`. Browser evidence is in `.artifacts/sports-2026-10-08/live-onboarding/`. Previous deployment IDs and URLs are recorded in `release.json`; rollback consists of promoting the corresponding previous URL from the linked project directory. No repository-wide reset, commit or push was performed.

## What comes next

1. **Prove baseball control on physical phones.** Use labeled deliberate swings, setup motions and tracking interruptions across handedness, framing and lighting. Measure recognition, false activations and latency before tuning assistance further. The proposed acceptance gates are in the gameplay review; none are claimed achieved yet.
2. **Make baseball outcomes understandable and replayable.** Teach the first three contacts, add later-rival ball/strike decisions, visible fielding outcomes, and a short repeatable batting challenge. The current rival offense is explicitly simulated, and all configured pitches target strikes.
3. **Deepen tennis without losing its working rally.** Reduce competing contact cues, validate intentional shot placement and lifted shots, and give opponents readable tactical decisions.
4. **Build boxing sparring around reliable defense.** Preserve the trainer while adding one opponent with telegraphs, attack windows, recovery and single-use counter opportunities. The current game remains a trainer; improved slip detection alone is not a reciprocal fight.
5. **Earn premium reliability and replayability.** Verify phone background/resume, orientation, audio, model loading and ten-minute thermal behavior. Then validate short challenges, progression and voluntary replay with first-time players.

The [full gameplay review](SPORTS_GAMEPLAY_REVIEW_2026-10-08.md) separates recording observations, source findings, implemented changes and unfinished design work. Substantial repairs have shipped; the complete Wii Sports gap remains open.
