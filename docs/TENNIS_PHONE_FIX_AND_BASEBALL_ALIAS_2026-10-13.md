# Tennis phone recording fixes and baseball URL correction

The user's 65.38-second tennis recording shows recurrent “RALLY PAUSED” banners, intermittent loss of the visible racket and uneven recovery while the player remains visible. Their 20.18-second baseball recording shows the older neon pitcher, no articulated batter and the old “HANDS TOGETHER, BAT UP” setup. These were reviewed as screen recordings; they contain no original camera landmark stream or performance HUD, so they cannot establish exact per-frame model confidence or end-to-end input latency.

## Baseball: deployment mistake corrected

I previously updated `ar-baseball-phone-test.vercel.app` but left `ar-baseball.vercel.app`, the portfolio's launch destination, on an older build. Saying all games were up to date without accounting for that launch path was incomplete.

The original alias has now been deployed with the exact validated current baseball output. Its JavaScript/CSS assets match the newer phone-test build byte for byte, including the current articulated characters, tracked grip and swing path. Both addresses now serve that version. No gameplay rollback or replacement with older source was performed.

- Original-address old deployment retained for rollback: `dpl_GaP9L6mszeDuuMWfzxtyxHuq5kCY`.
- Corrected original-address deployment: `dpl_DqfZcMih3J1p3xtQ9E7zuFhVasVG`.
- Public URL: https://ar-baseball.vercel.app/
- Dedicated phone-test URL: https://ar-baseball-phone-test.vercel.app/
- The favorable October 13 baseball Git checkpoint remains preserved.

## Tennis: identified causes and changes

1. **Overly broad pause requirements.** The old gate required both shoulders, the dominant elbow and wrist, with only 220 ms of tolerance. Turning or swinging could hide the off-side shoulder/elbow even though the playing hand and its shoulder were usable. The gate now follows the actual playing wrist/shoulder, accepts ordinary short blur, and pauses only after 650 ms of sustained loss. Stable reacquisition requires distinct camera samples; repeated render frames cannot falsely acquire or indefinitely refresh tracking.
2. **Recovery restarted on every dip.** The racket controller reset its predictor on any uncertain frame and initiated a new 120 ms recovery blend. Repeated dips meant repeated smoothing restarts. Short gaps now preserve continuity; genuine longer gaps still reset motion and blend back safely. An uncertain elbow holds orientation and uses a short cached elbow reference while the visible grip continues to follow the real wrist. A wrist is never synthesized.
3. **Capture time was lost.** Worker results included a capture timestamp, but the buffer replaced it with result arrival time. Variable inference/transfer latency therefore contaminated motion deltas. Capture and arrival clocks are now separate; the motion filter and swing/serve timing use capture time, while freshness uses arrival time. The private recorder preserves this separation as well.
4. **Filter lag and prediction artifacts.** Faster derivative response improves deliberate motion following while retaining smoothing at rest. Prediction is more restrained around rest, bounded through reversal and dropout, and its correction no longer freezes partway through a sparse camera interval. Orientation response is quicker. A deterministic 200 ms stroke test reduced mean following error from about 0.127 to 0.056 scene meters (roughly 56%); steady synthetic rest variation changed from roughly 9.5 to 10.5 mm and remains below a 15 mm test limit. This is a filter benchmark, not measured phone motion latency.
5. **GPU/capture headroom.** Gameplay starts at a maximum DPR of 1.5 rather than 2, reducing the high-DPR render pixel count by approximately 44%. Two colored point lights were removed while keeping the shaded character and neutral lighting. Worker transfer frames are bounded to a 512-pixel long edge with aspect ratio preserved and an original-frame fallback when resize options are unsupported. This caps transfer/upload work; it does not prove an iPhone frame-rate gain.
6. **Pause warning contradicted recovery.** The old warning lingered after play resumed and occupied the rival's face with a pulsing glow. It now clears on stable recovery, uses a compact nonanimated message and asks for the playing hand/shoulder rather than both shoulders. The optional `?perf=1` HUD now distinguishes capture-to-result age from inference cost, making a future phone recording useful for isolating residual lag.

The capture resize uses the documented [ImageBitmap resize options](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap). Keeping inference in the worker follows Google's [Pose Landmarker guidance](https://developers.google.cn/edge/mediapipe/solutions/vision/pose_landmarker/web_js), which identifies synchronous inference as a source of UI-thread blocking.

## Validation

- 94 tennis unit tests and the TypeScript/Vite production build pass.
- Existing rendered checks pass: deliberate serve, ball visibility in portrait/short landscape, sustained loss/resume, and racket recovery.
- A new rendered regression passes with the off shoulder and elbow hidden: the ball keeps moving and the visible racket follows a measured wrist change. It also checks 260 ms blur, 10 Hz pose input, sustained real hand loss, automatic warning recovery and absence of an automatic serve.
- The recorded-pixel production camera smoke test passes with no runtime errors and 625 tracked samples; desktop p95 frame time was about 16.7 ms. This uses the existing boxing screen-recording proxy and verifies the capture/model/render pipeline, not real tennis action accuracy or iPhone thermal performance.
- 1,494 baseline/candidate replay pairs over 24 sessions and 25 seeded variants/soaks report zero failures. Physical acceptance and independent holdout evidence remain incomplete.
- 81 sports-lab infrastructure tests pass after preserving capture timestamps in the recorder hookup.

Private baseline/candidate sources, patches, tests, screenshots and pipeline evidence are retained under `.artifacts/sports-lab/tennis-phone-2153-2026-10-13/`. The original game source and unrelated existing edits were preserved; only the 18 identified source/test files were applied.

## Next physical check

Reload the live pages so an already-open tab releases its old JavaScript. Test tennis with comfortable forehand/backhand swings, ordinary partial arm occlusion, a deliberate full tracking loss and recovery, then sustained play. If lag remains, a recording using `https://artennisgame.vercel.app/?perf=1` will show render FPS, camera cadence, pipeline mode and input age. Those observations are necessary before claiming Wii-level responsiveness on the actual phone.

## Deployment result

The tennis fix is live at https://artennisgame.vercel.app/ as `dpl_2Wx9QSH2sJisYZnUAtELGc4V3MAQ`. The immediately prior tennis deployment `dpl_2XWZJNjRbk5xtzWXQiPinCKwViG6` is retained for rollback. All 14 tennis files and all 14 files on each baseball address matched their expected SHA-256 hashes without login (42/42 total). The source snapshots, exact prebuilt output, deployment metadata and verification files are preserved locally. Physical acceptance remains incomplete.
