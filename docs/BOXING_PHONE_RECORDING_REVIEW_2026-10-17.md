# Boxing phone recording review — October 17, 2026

The game has a convincing core loop now. This recording shows sustained jab/cross exchanges, successful slip-to-counter transitions, visible impact rewards, a deliberate round break, and resumed play in round two. The next improvements should protect that response and concentrate on defense reliability, understandable feedback, and phone layout.

This is a review and a set of verified diagnostic probes, not a new gameplay release. The tested candidate remains unchanged at commit `6220c4f074fd52542070ab52cb0a4b95dd489883`; its source fingerprint remains `399715c307caebf9315d8cdec6cdb60f8d54181db4a6435a48b0261c178caab2`. The October 15 approved baseline and all deployment aliases are preserved. The clip follows the preview handoff in this conversation; the recording itself does not establish a cryptographically verified build identity.

## Scope and evidence

Reviewed file: `/Users/ariswerdlow/Downloads/ScreenRecording_10-17-2026 11-10-58_1.MP4`.

- Duration: 138.638333 seconds; resolution: 1320 × 2868; 8,311 video frames. This is variable-timestamp footage: nominal 120 fps metadata must not be used to calculate event times. Average frame rate is about 59.94 fps.
- Whole-session visual survey at approximately two-second intervals, with 277 supplemental half-second samples available. Nine selected windows were inspected more closely using 335 timestamped source-frame selections at approximately 2–10 Hz. This is not a claim that all 8,311 frames were individually inspected.
- Dense selections retain native presentation timestamps, checked against the full `ffprobe` frame list; maximum numerical difference was under one microsecond. Overview labels are approximate; dense labels are source times. Event boundaries below are bounded by selected frames, not exact internal decision times.
- Compared the observations with the current candidate's tracking, punch, contact, defense, director, scoring, effects, startup, and HUD code. Ran isolated rendered HUD/effect probes and controlled defense-input probes. No gameplay source mutations were used.
- The original phone's raw landmarks and decision trace were not supplied. Re-running a pose model over the screen recording would create a different measurement, including the effects and UI, and would not recover those original decisions. Punch recall, false-positive rate, physical latency, and exact reasons for individual rejects therefore remain unmeasured. Audio quality and physical haptics were not independently assessed.

Evidence directory: [recording review artifacts](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/>). File hash and exact review coverage are recorded in [provenance.json](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/provenance.json>).

![Selected source frames: duck instruction, visible crouch, reset, and expanding impact ring](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/key-evidence.jpg>)

## What is working and should be preserved

| Recording interval | Observation | Implication |
| --- | --- | --- |
| About 21–77 s | Repeated one-twos, short punches, hooks and defensive interludes continue producing new cues and rewards. | The session supports a much stronger core loop. It does not prove every attempt was correctly classified. |
| 22.5–25.1 s; 48.4–50.2 s | A punch sequence transitions to a slip, then an explicitly labeled counter, then reset. | Defense and attack are meaningfully linked; preserve earned counters and clear hand ownership. |
| About 78–88 s | Round-complete overlay and roughly ten-second rest countdown, followed by reset. | This gap is an intentional round transition, not evidence of a spawn stall. |
| About 90–136 s | Round two continues through new exchanges. | The loop survives this round boundary on the recorded phone session. Indefinite spawning and the third-round/session ending are outside this clip. |
| About 136–138 s | Approaching/picking up the phone leads to a framing prompt. | Tracking loss should continue to pause play rather than generate incidental scores. |

Keep cue-specific intent ownership, hand restrictions, one-time token consumption, raw swept contact, the shared camera-cover coordinate mapping, and the current pace of combinations. None of the findings supports globally raising confidence thresholds, adding blanket cooldowns, requiring both hands to stop between punches, or increasing target speed.

## Highest-priority refinements

### 1. Make normal crouches register reliably, then make defense outcomes explicit

**Confirmed visual outcome:** all four reviewed duck windows return to reset without displaying the earned body counter. Visible head/body lowering occurs while the duck instruction is still present.

| Window | Visible action | Subsequent cue |
| --- | --- | --- |
| 35–40 s | Clear lowering around 38.16–38.60 s | `DUCK` at 39.012 s; `RESET` at 39.112 s; new `JAB` at 39.662 s |
| 61–66 s | Lowering around 62.46–62.90 s, then another attempt around 64.55–64.75 s | `RESET` by 64.948 s; `JAB` by 65.365 s |
| 99–104 s | Lowering around 100.65–101.09 s and 102.52–102.94 s | `RESET` by 103.352 s; `JAB` by 103.952 s |
| 125–130 s | Lowering around 127.90–128.30 s | `RESET` by 128.720 s; `JAB` by 129.337 s |

These are four cue outcomes, not an estimate of overall duck accuracy. Some later attempts approach the timeout; that does not explain the earlier unsuccessful attempts in the second and third windows. The transition is consistent with the director's four-second defense timeout. Successful duck defense would instead enter `COUNTER` with `BODY_L`, then `CROSS`.

**Confirmed code blind spot, independently reproduced:** [DefenseTracker](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-fix-2026-10-16/candidate/src/boxing/defense.mjs:22>) measures vertical head displacement relative to the knees when usable, otherwise relative to the hips or shoulders. When a knee bend lowers the head, shoulders and hips together, subtracting a moving hip/shoulder anchor cancels that descent. A controlled 30 Hz input lowers the upper body by the same amount in each case: knees available produces one `DUCK`; knees unavailable produces none, with essentially zero progress. Head-only lowering and lateral slips remain positive controls. See [defense-probes.json](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/defense-probes.json>).

The existing knee-bend unit test supplies clean, visible knees; it does not cover this cropped-knee case. This explains how a useful test can pass while ordinary phone framing remains vulnerable. The recording shows upper legs rather than clearly exposed knees, but visible camera cropping does not reveal the raw model's knee visibility. The anchor cancellation is a strong causal lead, not a proved diagnosis of these exact phone frames. Mode switching also resets calibration and pending defense, and must be tested near visibility boundaries.

**Refinement:** support the normal phone framing deliberately. Preserve the knee-relative path when reliable; investigate a cue-calibrated fallback using corroborated head/trunk descent and stable scale, with explicit uncertainty handling. Do not simply count every screen-space head drop: camera movement, bending toward the phone and tracking jumps need negative controls. Do not solve the experience by silently demanding a deeper squat. If the available evidence cannot support a fair decision, give an actionable framing message rather than an unexplained failure.

Give defense a clear success signal and counter opening, a distinct timeout message, and a small progress/clearance indication. A simple incoming-hook path or duck clearance guide can communicate the objective without another large overlay. The current brief timeout detail is overwritten by the next reset tick, making a failure hard to understand. Keep displayed progress tied to the actual detector; its present combined horizontal/vertical progress would need to become cue-specific for a duck guide.

### 2. Repair the phone HUD as one layout

**Confirmed in the recording and rendered reproduction:** score/defense totals sit partly underneath the cue card. The close button covers its right side, the clip control overlaps the detail line, and the mode badge crowds the small instruction line. The app navigation and browser controls reduce the real play area substantially.

This is a coordinate/layout interaction: score is 3D text at a world position, while the cue is DOM UI fixed 48 px from the canvas top. In a 390 × 660 rendered test, the cue occupies y=48–133.25 px and the score's projected center is y=125.72 px, inside the card. A full-height phone viewport test misses this shorter embedded-canvas case. [Probe results](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/probes.json>).

**Refinement:** put score, defense count, round/time and cue in a shared screen-space layout with reserved areas for exit and clip controls. Keep touch targets usable while reducing the red exit button's visual dominance. Collapse unrelated navigation during active play with a clear way back. Use the actual camera container and safe areas, including expanded browser toolbars. The target, the required hand and the immediate result should remain the primary focus.

Pass conditions: no cue/control/score overlap at real container sizes; readable totals from the playing distance; no loss of target area when toolbars change height; no camera mapping changes introduced by the HUD repair.

### 3. Investigate the remaining multi-attempt punch exchanges with original tracking

**Observed, cause unresolved:** some plausible forward movements do not immediately clear the visible mitt. A right-cross target remains through the extension around 76.3–76.7 s and produces `MISS`/reset by 77.265 s. Much of 73–75 s is standing still with hands lower, so that whole interval must not be labeled a detection failure. Around 110–114 s, several left/right attempts occur before the corresponding rewards; the right cross has visible attempts around 111.45 s and 112.7 s before resolving around 113.67 s. Some frames also show a noticeable wrist-marker/trail discrepancy during the recovery around 112.0–112.3 s.

A visible fist overlapping a ring is not sufficient evidence of a valid token or a swept collider contact. Missing elbow/depth evidence, incomplete recovery, token expiration, cue ownership, and tracking instability are distinct explanations. The current clip does not distinguish them. No confirmed false punch score is established by this review either.

**Refinement:** add a phone-accessible local diagnostic export and correlate these events by pose sequence, token ID, target ID, raw wrist/elbow, recognized intent, displayed glove, collision distance, and rejection reason. Preserve the existing protections until a specific defect is reproduced. Validate that the marker tracks the intended wrist rather than requiring it to sit exactly on the knuckles; the latter is a different visual design choice.

The present trace is a 12,000-event rolling buffer accessed through DevTools. Multiple events are recorded per tracking/render frame, so a two-minute session can evict its early evidence. Add round/session checkpoints or bounded chunk export, a visible session/build identifier, and an easy “Save diagnostic session” action. Keep data local unless the player chooses to share it. Record explicit defense timeout/mode-change reasons and visible cue timing, so video alignment does not depend on guessing.

### 4. Make the impact ring fade transparently instead of turning dark

**Confirmed visually and in an isolated render:** expanding gold rings darken and obscure the face/hand area, including around 40.65 s, 48.18 s, 49.91 s and 113.77 s. The brief effect still occupies a large portion of the area used to read the next action.

[ShockwaveSystem](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-fix-2026-10-16/candidate/src/components/BoxingGamification.tsx:248>) reduces instance RGB as life falls, but retains high material opacity. Additive blending inside a transparent WebGL canvas does not guarantee a light-only composite over the separate HTML camera video. The actual component reproduced a dark gold ring over a light HTML background: captured ring alpha remained about 0.902 while the darkest composited channel mean fell from about 172 to 100 between the early and late samples. [Captured late composite](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-recording-2026-10-17/shock-composite-140.jpg>). These are desktop rendered measurements, not phone frame timings.

**Refinement:** fade alpha along with brightness, reduce ring thickness/maximum extent, and retain a sharp initial impact. Test the actual transparent canvas over both bright and dark moving camera backgrounds and rapid successive hits. Keep the next target legible. Preserve the immediate contact reaction; increasing effect duration or adding input freeze would work against responsiveness.

### 5. Unify startup readiness and shorten the confusing wait

**Confirmed:** from about 5–18 s the player waits through loading/framing states. Around 9.5–17.5 s `LOADING BODY TRACKING`, `INITIALIZING NEURAL LINK`, and `FIND YOUR FRAME` coexist. The player moves forward and backward while the system still reports loading. By about 18 s glove markers appear and the instruction changes to guard; active exchanges begin around 21 s.

The source has separate app loading UI, a dojo no-landmarks HUD, and the boxing controller's framing state. The start guide itself does not receive model/pose readiness. The clip proves an unclear wait, not whether model download, initialization, inference, or framing accounts for each second.

**Refinement:** one sequence: camera permission → tracking startup → framing → guard → begin. Preload useful assets/model while the guide is visible where lifecycle permits. During model startup, explain that stepping around will not accelerate it; after tracking is ready, show the specific framing correction. Measure each startup stage, including cold cache, warm cache, denied permission, delayed model, and recovery. Do not show a live round header and competing instructions before the player can play.

## Further polish with a good return on effort

1. **Make the score understandable.** In shadow mode, `PERFECT` currently means the opposite hand was close enough to guard at accepted contact. It does not grade timing, punch-family technique or exact bullseye precision. Preserve the encouraging reward, but make the guard bonus visible or explain it once. The varied point totals also include combo/kinetic factors; a visible streak and one clear improvement goal will communicate progression better than additional particles.
2. **Use the rest screen to reward the round.** The 78–88 s pause works, but shows primarily a countdown. Add factual hits, best streak, and successful defenses, plus one short next-round goal. Only label “accuracy” after defining its denominator; a target hit rate and a physical punch recognition rate are different measurements. Preserve breathing time and the existing clean restart.
3. **Teach hook/body form through placement and motion.** The contact gate recognizes generic deliberate punch intent plus the required side, not a validated hook-versus-straight family classifier. A hook label alone is not form verification. Improve mitt orientation, path hints and a short demonstration; consider a nonblocking technique bonus only after reliable labeled data exists. Do not start rejecting successful punches with an unvalidated classifier.
4. **Keep hand identity stable through fever.** Both markers change from cyan to pink in the recording. Stable left/right accents or small hand identifiers could make fast combinations easier to read while fever changes the surrounding effects. Check whether this helps in play before adding more symbols.
5. **Add variety after clarity.** Four exchange templates repeat. Later progression can vary body/head placement and defense/counter sequences within known-good movement ranges, with deliberate recovery. Measure repeated-round engagement and error recovery first; increasing speed or randomization alone could reduce the current appeal.
6. **Evaluate audio and device feedback separately.** Distinct punch, defense-success and round-transition cues could reduce dependence on reading the banner. This review did not establish current sound mix, audible latency or physical haptic quality; those need listening/device checks rather than conclusions from screenshots.

## Validation for the next revision

| Area | Required evidence | Acceptance focus |
| --- | --- | --- |
| Defense | Paired original pose traces and video: knees fully visible, cropped, intermittently visible; shallow/deep crouches, head-only nods, slips, stance changes, camera translation, occlusion, early/late attempts. Replay at actual and varied sample intervals. | Valid crouches earn one defense/counter; uncertain tracking is explained; camera/jitter cannot earn a defense; no loss of slip recall. Include the four reviewed windows as timestamped scenarios, while labeling reconstructed inputs as reconstructions. |
| Punches | Independently labeled single punches, alternating hands, same-hand repetitions, fast one-twos, hook/body cues, out-of-ring strikes, re-entry, held extension, low guard and occlusion. Include 76 s and 110–114 s scenarios. | Report intended hand/target, accepted versus rejected intent, contact decision, duplicate scores, wrong-hand scores and stale-token scores. Separate ambiguous labels from errors; do not count replay frames as independent physical attempts. |
| Responsiveness | Actual phone pose-arrival/contact/presentation timestamps, frame pacing, and synchronized external high-frame-rate footage when measuring physical latency. | Compare p50/p95 and worst cases with the unchanged candidate on the same device. A screen recording containing delayed camera video cannot establish hand-to-screen latency by itself. |
| HUD/effects | Phone browser with expanded/collapsed toolbars, actual canvas heights, safe areas, bright/dark scenes and rapid impacts. | Automated overlap/projection assertions plus actual screenshots; cue and target remain visible; no changed camera-cover mapping. |
| Startup/recovery | Cold/warm load, delayed/failed model, camera denial, background/resume, temporary tracking loss and changed framing. | One correct instruction at a time; no hidden countdown during unplayable states; predictable resume. |
| Long session | Multiple complete three-round sessions and resets, long randomized simulation and rendered loop, target expiry/retry, tracking loss through round boundaries. | No unexplained spawn gaps, duplicate resolutions, stuck latches or retained old targets. Do not confuse intended rests or guard waits with stalls. |

Use an immutable copy of this candidate for paired comparisons; implement each confirmed refinement in another version. Retain existing unit, rendered and soak suites, but expand their blind spots rather than merely increasing synthetic case counts. A fresh real-device holdout must remain separate from clips used to tune detection. Report physical attempts and confidence intervals when sample size permits; avoid a single combined “accuracy” percentage that hides misses and false rewards.

## Checks completed in this review

- The 390 × 660 HUD probe reproduced score/cue overlap.
- The actual shockwave component reproduced the dark, high-alpha late ring; captured pixel data and images are saved.
- Five controlled defense cases passed their diagnostic assertions, demonstrating anchor cancellation and positive-control duck/slip behavior.
- Browser probes reported no page errors and identical source fingerprints before/after. Candidate Git status is clean. No source, baseline, production alias or preview deployment changed.

Re-run the probes from `/Users/ariswerdlow/Downloads/My Website`:

```sh
node .artifacts/sports-lab/boxing-recording-2026-10-17/defense-probes.mjs
node .artifacts/sports-lab/boxing-recording-2026-10-17/review-probes.mjs
```

The rendered probe requires Chrome/Playwright and a local test server. A Swift/Vision OCR attempt was unavailable because the installed compiler/SDK failed to build system modules; cue labels were inspected visually instead. The implementation itself remains preserved for the next refinement pass.
