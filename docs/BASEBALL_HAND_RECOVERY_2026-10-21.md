# Baseball hand registration repair — October 21, 2026

Preview: https://ar-baseball-90pz2ak63-nms-projects-e9ba3578.vercel.app/

The supplied 28.39-second recording shows the camera moving while calibration stays at 0%, despite the player bringing their hands into view. The previous candidate depended exclusively on video-frame callbacks and changing `mediaTime` metadata. Missing callbacks or repeated timestamps could stop inference permanently, including when the vision model became ready after capture stopped. The recording does not instrument those APIs, so it cannot establish which callback condition occurred on that particular iPhone.

The scheduler now counts callback delivery directly and watches advancing playback independently. After 100 ms without a callback it uses a fallback capped at 30 submissions per second. It retains the existing backpressure, one-frame freshness, pause/stop cleanup, and model-ready retry behavior. Only `src/game/cameraFrames.ts` and its tests differ from the stable-bat parent. Grip recognition, bat presentation, swing detection, calibration rules, and contact behavior are unchanged.

Validation: 171 tests and production build pass. Lint has zero errors and 11 inherited warnings; the inherited bundle-size warning remains. The exact compiled parent produces zero fresh tracked samples when native video callbacks are suppressed while playback advances. With actual vision on archived human camera pixels, the fixed build automatically calibrates without manual skip and provides 30 distinct tracked samples in each three-second observation for absent callbacks, constant metadata timestamps, and callbacks stopping mid-session. Tracking also continues with the camera inset hidden. The compiled contact/warm-up/Help/tracking-loss flow passes.

The public HTTPS build passes the same missing-callback camera check with automatic calibration and sustained fresh tracking. All 14 public assets match the staged build (13 byte exact, HTML exact after removal of Vercel's feedback script), camera permission policy is correct, and seven previous public pages retain their hashes. Both production baseball URLs and the original approved source/dist remain unchanged.

These are desktop browser regression checks using compressed camera replay, not physical iPhone acceptance, accuracy, motion-to-display latency, or thermal measurements. The previous version's desktop passes did not supersede the user's phone failure; this candidate likewise remains awaiting phone play.

Source SHA-256: `9fadc15ec4f1350906b86f0be7ce56335532ae46731e18557298fa334552672b`. Dist SHA-256: `9084e561c12afac88dc8c3f271701f13ad640da759b78699231f43c067b1b0c5`. Deployment: `dpl_6C5n2izdQgf97htqqfHpTAQh5Xoz`. Evidence, exact recovery archive, independently extracted recovery, and checkpoint are in `.artifacts/sports-lab/baseball-hand-recovery-2026-10-21/`.
