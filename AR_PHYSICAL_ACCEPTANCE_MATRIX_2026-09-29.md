# AR Physical-Device Acceptance Matrix — 2026-09-29

This matrix is the execution checklist for the deployed revisions listed in [AR_EXECUTION_STATUS_2026-09-29.md](./AR_EXECUTION_STATUS_2026-09-29.md). It deliberately separates automated/browser evidence from real-device evidence.

Start with the operator-ready Baseball script in [AR_HANDOFF_AND_BASEBALL_RUN_2026-09-29.md](./AR_HANDOFF_AND_BASEBALL_RUN_2026-09-29.md).

Record Baseball results in `public/evidence/baseball-physical-acceptance-template.json`, annotate actions in `public/evidence/baseball-physical-acceptance-template.csv`, and run `npm run validate:baseball-evidence -- path/to/completed-run.json` before changing any `WAIT` cell to `PASS`.

## Status legend

- `PASS` — demonstrated on the exact current review candidate with device/OS/browser and timestamped evidence.
- `FAIL` — reproduced on the exact current review candidate.
- `HIST` — useful historical evidence from an older build; not acceptance for the current deployment.
- `AUTO` — automated/fake-camera evidence only; physical validation still required.
- `WAIT` — no qualifying evidence supplied.
- `N/A` — feature is not applicable and the reason is recorded.

## Environment record

Complete one row per device/browser combination. Never merge iOS Safari and Android Chrome results into a single status.

| Run ID | App | Production URL/build ID | Device model | OS | Browser/version | Orientation | Network | Date/time | Video file |
|---|---|---|---|---|---|---|---|---|---|
| _pending_ | | | | | | | | | |

## Core lifecycle coverage

| App | Deny → retry → grant | Valid attempt | Invalid attempt | Low light | Partial occlusion | Leave/return frame | Background/resume | Rotation | Complete/restart/quit/second session | 10-minute thermal |
|---|---|---|---|---|---|---|---|---|---|---|
| AR Baseball | `AUTO` | `HIST` failure only | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` rules only | `WAIT` |
| Jiku Tennis | `AUTO` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` lifecycle | `WAIT` | `AUTO` fallback/state | `WAIT` |
| Form | `AUTO` | `AUTO` detector only | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` lifecycle | `WAIT` | `AUTO` single-browser modes | `WAIT` |
| AR Slicer | `AUTO` source rules | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` drain/restart rules | `WAIT` |
| ASL Hero | `WAIT` | `AUTO` landmarks | `AUTO` landmarks | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` inference/decision rules | `WAIT` |
| Jiku Fitness | `AUTO` source rules | `WAIT` | `AUTO` no-data rules | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `WAIT` | `AUTO` state rules | `WAIT` |
| Orbitap | `N/A` camera | `WAIT` | `WAIT` | `N/A` camera | `N/A` camera | `N/A` camera | `WAIT` | `WAIT` | `AUTO` store/properties | `WAIT` |

`AUTO` is intentionally not green physical acceptance. The Baseball historical clip proves the old non-responsive bat and poor framing; it does not prove the new calibration or swing path.

## App-specific required runs

### AR Baseball — first priority

- Complete every mode the current review candidate menu actually exposes: `PLAY · <rival>`, `DAILY GAUNTLET`, and `PASS & PLAY · 2 PLAYERS`.
- Record `PRODUCT GAP — current deployment exposes Rival Play, Daily Gauntlet, and Pass & Play; no Derby or Practice entry point exists.` if Derby or Practice is still required. Do not mark either missing mode passed or reinterpret another mode as it.
- Stand naturally, enter calibration, and confirm clear instructions without guessing a pose.
- Test left- and right-handed stance if exposed by the product.
- Slow check swing, normal swing, fast swing, early/late swing, and swing through the visual strike zone.
- Confirm bat onset follows intent, the arc is continuous, contact point is understandable, and the bat settles without jitter/teleporting.
- Test hits, strikes, outs, walks, bases loaded, inning transitions, a regulation tie, and extra innings.
- Cover one arm/hand, leave frame, return, deny camera, retry, background, rotate, finish, quit, and start a second game.
- Record motion-to-photon latency from visible body onset to bat onset at 60 fps or better. Report median and worst observed values for the small sample; do not generalize to all users.

### Jiku Tennis

- Calibration, live forehand/backhand/serve-like swings, scoring, match completion, Help/resume, quit/restart, and second match.
- Deny camera and complete meaningful play with touch/keyboard fallback.
- Trigger tracking loss and WebGL/background recovery while preserving score.

### Form

- Onboarding plus Record, Court Cam, Wall Target, Dual Phone, and Tennis mode.
- Start/stop/restart twice in every mode and confirm no stale preview, frozen CTA, duplicate stream, or repeated permission prompt.
- Dual Phone must use two real devices and exercise disconnect/reconnect.
- Capture first-frame, model-ready, record-start, and processing-complete latency.

### AR Slicer

- Classic, Zen, and Rush.
- Hand loss/reacquisition, blank-frame camera retry, timer completion, `FINISHING…`, bounded settlement, quit, and second mode.
- Confirm the camera/tracking warning never appears on the menu after leaving play.

### ASL Hero

- Correct and intentionally incorrect examples for every available sign.
- No-hand, too-short motion, partial hand, low light, out-of-frame, and re-entry.
- Confirm ordinary capture failures say retry and consume no heart; reserve `System Error` for actual model/service failure.

### Jiku Fitness

- Boxing and the complete five-movement Quick Scan.
- Attempt scan with no body, one movement missing, low visibility, partial occlusion, and successful full capture.
- Confirm insufficient evidence creates no score, XP, calibration, history entry, or Digital Twin mutation.

### Orbitap

- Normal run, revive below and above 50 shards, skins before/after milestones, Daily Course, sharing, and ghost challenge.
- Background/resume, rotation, game over, restart, and second run.
- Verify the score-five skin is locked at score zero on a clean install and after restoring stale persisted data.

## Video annotation template

For each run, record timestamped observations with this minimum schema:

| Start–end | User action | Expected state | Observed state | Recognition result | Estimated latency | Recovery | Score/state correctness | Accessibility note | Severity |
|---|---|---|---|---|---|---|---|---|---|
| | | | | TP / TN / FP / FN / N/A | | | | | |

Recognition labels apply only where a human reviewer can define the attempted action from the video. Report counts and examples for the supplied sessions; do not present them as population-level accuracy.

## Acceptance rule

An app passes physical acceptance only when every applicable core cell is `PASS`, no P0/P1 defect remains open, and its uninterrupted 10-minute run has recorded responsiveness, temperature/thermal symptoms, frame stability, memory/reload behavior, and battery observations. A production shell check, a source unit test, or one successful gesture is not a substitute.
