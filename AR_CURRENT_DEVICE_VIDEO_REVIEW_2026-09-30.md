# Current Device Video Review and Refinement — 2026-09-30

## Decision

The four supplied recordings are useful baseline device evidence and exposed specific product defects. They are **not** post-fix proof and they do **not** complete Baseball physical acceptance.

The Baseball clip is 40.82 seconds long and does not identify the device, OS, browser, production URL, or deployment ID. It does not cover permission denial/recovery, invalid calibration, the complete swing matrix, tracking loss, background/resume, rotation, all modes through completion/restart, screen-reader naming, or the uninterrupted ten-minute performance/thermal run required by BB01–BB04. No measurements have been inferred from missing evidence.

Do not cut a “current-build proof reel” from these files. The recordings predate the refinements below. Re-record from a reviewed deployment after the BB01–BB04 run, then edit only the passing moments into the proof reel.

## Evidence reviewed

| Product | Original recording | Duration | Evidence role |
|---|---|---:|---|
| Jiku Boxing | `ScreenRecording_09-30-2026 18-06-15_1.MP4` | 85.81 s | Baseline defect evidence |
| AR Baseball | `ScreenRecording_09-30-2026 18-08-16_1.MP4` | 40.82 s | Baseline defect evidence; partial happy-path smoke only |
| Jiku Tennis | `ScreenRecording_09-30-2026 18-11-12_1.MP4` | 40.17 s | Baseline usability evidence |
| AR Fruit Slicer | `ScreenRecording_09-30-2026 18-12-52_1.mov` | 24.55 s | Baseline startup/gameplay evidence |

Timestamps below are approximate visual-review ranges, not instrumented timings.

Evidence integrity (SHA-256):

- Boxing: `93145a7f63b1654eca32dacdcffc421464a7c0ae052f6f726d60d096b270a9a1`
- Baseball: `a98a157e1e5274eee85b484aebc2d283193102334d37b305769bd5bef0234986`
- Tennis: `157e7382371fbc8376c2086e40d60808dbdbb64c2279ee129e6d05585b018878`
- Slicer: `d7a9eb1fc36deaf8b729af07797b594e9e03d51317fa0cc6e7aea23debd9fcca`

## 1. Jiku Boxing

### What the recording shows

- Early play establishes a responsive punch-to-mitt loop, but the workout reads as a stream of independent targets rather than a coach calling and pacing combinations.
- Through the middle of the recording, missed or not-yet-resolved mitts remain in flight while more cues arrive. The result is a two-to-four-target visual backlog rather than a readable `1–2–1`, `2–3–2`, or `2–1–2` sequence.
- When the player shifts partly out of the tracked framing, the backlog becomes more visible because targets continue their approach without a strong sense of “current punch” versus “next punch.”
- At the round transition (roughly 01:03–01:13), an unresolved mitt remains visible under the rest countdown. The next round then feels like cues return in a batch rather than a clean coach reset.

### Refinement applied

- Added conventional boxing-number presentation (`1` jab, `2` cross, `3/4` hooks, `5/6` uppercuts, `1B/2B` body shots).
- Added explicit `1–2–1` and `2–1–2` phrases alongside the existing coached combinations.
- Added a persistent, compact `COMBO 1–2–1 · 1/3` style callout so the player can parse the whole instruction and their place in it.
- Reduced the live target ceiling to two: one actionable mitt plus one anticipatory mitt. A missed punch can no longer snowball into a wall of cues.
- Clears all unresolved targets, phrase queues, lookahead state, and telegraph state when a round enters rest. The next round begins from a clean coaching state.
- Preserved the existing bounded-rest and spawn-stall recovery rules so discipline does not become silence.

### Acceptance focus for the next recording

1. Perform three complete examples each of `1–2–1`, `2–3–2`, and `2–1–2`.
2. Intentionally miss the first punch of a three-punch combination; verify no more than two mitts are ever live and the cue stream recovers without a pile.
3. Step partly out of frame for three seconds, return, and verify the sequence remains readable.
4. Record the end of round one through the first ten seconds of round two; no stale mitt may appear beneath the countdown or cross the round boundary.

## 2. AR Baseball

### What the recording shows

- The field, opponent, bat, depth, and overall presentation already read well. The favorable similarity to Tennis is structural polish: camera framing, readable play space, and quick action.
- The sport identity is undermined immediately by the tutorial: a tennis-ball icon, `SWING TO SERVE`, and rally-oriented instruction.
- The first-run drill continues the leak with `KEEP RALLYING` and rally progress.
- The ball appears neon lime during live play. Although the source includes a stitched baseball texture, a per-frame color override masks it and makes every pitch look like a tennis ball.
- Additional source review found user-facing leaks not captured clearly in the clip: `ENTERING COURT`, tennis-style shot names such as `CROSS-COURT`, `FOREHAND`, `VOLLEY`, and `SERVE`, and bat-shop descriptions that still referred to a frame.

### Refinement applied

- Rewrote the tutorial around waiting for the pitch, owning the strike zone, and driving through contact. The tutorial now uses a baseball icon and pitching/batting language.
- Reframed the onboarding objective as `BATTING DRILL · SQUARE UP 3 PITCHES`, with `NICE CONTACT` and `NEXT PITCH` feedback.
- Removed the neon/rainbow per-frame ball tint. Normal play now preserves the stitched white-leather texture; fever uses a restrained warm highlight rather than changing the sport identity.
- Replaced `ENTERING COURT` with `ENTERING BALLPARK`.
- Replaced tennis shot vocabulary with baseball contact language: `TO THE GAP ROCKET`, `UP THE MIDDLE DRIVE`, `LINE DRIVE`, `TOPSPIN LINER`, `CUT SHOT`, `HIGH FLY`, and `SOLID CONTACT`.
- Updated share, leaderboard, daily challenge, rival, and shop language to Baseball terms.
- Added automated regression coverage that rejects tennis vocabulary in the Baseball tutorial and contact callouts.

### Physical acceptance status

**PENDING.** The clip confirms that the happy path can reach gameplay and that the field is visually promising. It does not satisfy BB01–BB04. Use [the exact run handoff](./AR_HANDOFF_AND_BASEBALL_RUN_2026-09-29.md) and save one completed JSON record derived from `public/evidence/baseball-physical-acceptance-template.json` per device/browser combination.

The next run must target a deployment containing these changes. Record that deployment ID in the run file; do not reuse the old deployment ID if the build has changed.

## 3. Jiku Tennis

### What the recording shows

- The core loop is the most settled of the four clips: serves, returns, point progression, opponent response, and camera/game compositing remain understandable through consecutive points.
- The main semantic problem is the point banner. `WINNER — YOU` appears after a won point and visually reads like a match-level result even though the score advances to the next point.
- No visible freeze or fatal recovery failure occurs in this short sample. The clip is too short to validate background/resume, thermal behavior, or renderer recovery.

### Refinement applied

- Changed the per-point banner from `WINNER — YOU` to `POINT — YOU`. Match/game-level banners remain reserved for actual scoring boundaries.
- No physics, racket reach, or camera composition was changed from this clip alone. The recording did not provide enough evidence to justify destabilizing a working loop.

### Acceptance focus for the next recording

1. Capture one normal point, one out, one double bounce, one game boundary, and one match boundary; each banner must name the correct scoring unit.
2. Run background/resume and a deliberate WebGL/context-loss recovery scenario.
3. Record a longer continuous rally sample before changing reach or timing constants.

## 4. AR Fruit Slicer

### What the recording shows

- Once active, the loop reads well: the hand cursor follows the player, fruit launches are legible, and slices produce understandable feedback.
- The initial seconds layer camera/model status, calibration, and `GET READY` messaging in the same visual zone. This makes startup feel glitchier than the actual game loop.
- The existing repeat-session path can start a round immediately from a saved calibration before the current camera/model session has reacquired a hand. That can spend the opening clock and fruit wave during boot.
- The short clip does not show a fatal tracking stall, but it does support tightening session startup rather than changing slice physics speculatively.

### Refinement applied

- Every round now passes through a live hand-ready gate, including returning players with a saved calibration.
- Returning players retain their stored profile and need only a short 350 ms stable-hand reacquisition; first-time calibration retains the longer measurement hold.
- Moved the boot status chip to a compact bottom-safe-area position so it no longer competes with central calibration and `GET READY` messaging.
- The timer and fruit launch cannot begin before the current session sees a hand or the player explicitly uses the existing fallback.

### Acceptance focus for the next recording

1. Start a first session and a repeat session from the menu.
2. On the repeat session, keep hands out of frame for five seconds; the timer and fruit must not start.
3. Raise a hand, verify the short reacquisition, then confirm the first fruit wave begins only after the gate completes.
4. Test fast crossing swipes, edge-of-frame swipes, two simultaneous fruit, and a four-second landmark dropout before changing slice thresholds.

## Automated verification

| Product | Verification result |
|---|---|
| Jiku Boxing | 20/20 deterministic engine tests pass, including the 100,000-beat scheduler trace; TypeScript no-emit check passes; production Vite build passes |
| AR Baseball | 21/21 tests pass, including two new sport-language regressions; TypeScript and production Vite build pass |
| Jiku Tennis | 40/40 tests pass; TypeScript and production Vite build pass |
| AR Fruit Slicer | 9/9 tests pass, including repeat-session recovery and the 25,000-slice trace; TypeScript and production Vite build pass |

Build-size warnings remain in Boxing, Tennis, and Slicer. They are not treated as device-performance findings. Per the portfolio plan, code splitting or visual-performance changes should follow measured Lighthouse/Core Web Vitals and device evidence rather than bundle size alone.

## Required next sequence

1. Review and deploy only the intended diffs from the four source trees. Several trees already contain substantial unrelated local changes, so do not deploy or commit the entire dirty working tree blindly.
   - Boxing source durability is now addressed: the parent ignore rules explicitly retain the browser source, tests, and build configuration while continuing to ignore generated/model assets.
2. Run Baseball BB01–BB04 against the new deployment and validate the completed evidence JSON.
3. If Baseball passes, record short current-build clips for the exact moments used in the proof reel. Keep originals untrimmed and preserve the deployment ID.
4. Produce a 45–60 second captioned reel from the passing current-build evidence: product/title (2 s), permission/calibration recovery (6–8 s), three distinct swing outcomes (12–15 s), tracking-loss recovery (6–8 s), mode completion/restart (6–8 s), and measured performance/thermal summary (5–7 s).
5. Continue the portfolio accessibility/error/mobile-card/résumé work, Lighthouse/Core Web Vitals budgets, and five target-audience sessions only after the physical evidence package is complete.
