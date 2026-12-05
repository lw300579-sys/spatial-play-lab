# Boxing: clearer screen and quick retries — October 17, 2026

The user's latest phone test is substantially improved: “looks much better to me” and “other than that i thought it was great.” Preserve the tested responsiveness build `aa706c2787c0236343cc7dba22456a045484e817` and its published preview, `https://posture-y2w5wj9pw-nms-projects-e9ba3578.vercel.app/#dojo`. This feedback is qualified: the top HUD is crowded and some apparent contacts do not score. It is not blanket approval of every recognition decision or a replacement for the frozen October 15 sports baseline.

## Recording review

Reviewed `/Users/ariswerdlow/Downloads/ScreenRecording_10-17-2026 15-09-29_1.MP4`, SHA-256 `6cba1490d88c88f5cf83a6605f47e939548ec88757aab1cc84f609544afc111c`. Duration 61.155 seconds, 1320×2868. Container metadata reports 3,667 video frames; native timestamp extraction returns 3,666 records. Visual coverage is 61 overview images plus 115 native-indexed focused images around 14–17, 39–41, 46–49, and 52–55.5 seconds. Evidence and the exact index are under `.artifacts/sports-lab/boxing-bottom-hud-2026-10-17/review/`. This is sampled visual review, not an inspection of every frame.

The recording shows continuous combinations, earned defensive transitions, duck recognition when knees are framed, and a visible 32-hit streak with eight defenses near the end. Both upper cards occupy the head/target area. Moving the secondary round/score information to the bottom is the right refinement.

The counter jab at approximately 15.0–16.4 seconds and left jabs around 39.8–40.6 and 52.8–54.8 seconds show apparent contact-like overlaps without an immediate score update. Original pose confidence, intent tokens and contact reasons are unavailable, so the video cannot establish which internal condition rejected each motion. At approximately 46.6–46.9 and 47.6–47.8 seconds, the purple right-hand marker extends while a left-hand jab is requested; those attempts must continue to be rejected. The second cue in the 47-second sequence is another **left** jab, not an automatic cross. A correct left-hand attempt subsequently scores. No guessed phone false-negative rate or physical latency is asserted.

## Local refinement

Work is isolated in `.artifacts/sports-lab/boxing-bottom-hud-2026-10-17/candidate` on `codex/boxing-clear-ring`, commit `5a355f8685c6029cf9d18acaacc4732a09692aa8`, directly descended from the tested `aa706c2` build. The tested preview and other sports remain preserved.

- Move round, timer, score, streak and defenses into one compact footer above the safe area.
- Keep the coach cue compact at the upper left, beside the existing close/clip controls, opening more head/target space.
- Preserve stable hand accents and keep hand labels, optional diagnostic controls, round recaps and the trainer ghost control clear of the footer.
- Remove a redundant time-only retry delay after a strongly verified return to guard. The wrist must return close to the prepared origin, with arm angle and depth back near guard; the normal 90 ms settling requirement remains. Partial recoil, held extensions and uncertain arm data retain the existing recovery gate. First-punch sensitivity, hand ownership, cue fences, single-use tokens, raw swept collision and combination/defense timing remain unchanged.

The new left/right retry regressions first fail against the previous code: after a scored punch, full return, and 165 ms of stationary guard, the next punch at 264 ms is still unarmed. They pass after the narrow recovery change. Partial-recoil negatives remain rejected. This establishes a concrete independent retry improvement; it does **not** prove that this delay explains all apparent misses in the recording.

The final source SHA-256 is `fa38468e0bd3094d98ad62c67d87aafd0c06338d42c55cf86e732256709dba11`; the tested and staged static build SHA-256 is `1f096fd609c408af2243941748d659286ec7c73053c871dd8ba9e8fae9b1c822`. The reviewable static archive `boxing-clear-ring-preview.tar.gz` has SHA-256 `2a256bfde45bdc489a377bece64e8e49fcc7dedc897d72460ead2852b27a0a0b`. It contains 29 compiled/public files (32,632,375 bytes), excluding recordings, diagnostics exports, source checkout and environment files. Source patch and Git bundle are preserved separately.

## Validation and publication

- 149 application tests pass, including quick full-return retries and partial-recoil negatives. The two new positive retry tests failed before the change.
- All seven rendered gameplay suites pass against the final stable source. They cover held guard/depth negatives, short forward punches, natural one-twos, fresh defenses, stale-token and wrong-hand rejection, one-hand occlusion/reacquisition, 28 consecutive hits, rest/rounds/reset, projection and off-ring whiff/retry.
- 654 paired corpus/soak comparisons across 27 sessions report zero detected failures. The separate physical evidence gate remains BLOCKED by 28 missing requirements.
- Six built-app layout cases pass: Chrome and WebKit at widths 320, 390 and 430. Each checks active play, seven-digit scores, and round recaps. Optional diagnostics clear the recap/footer. Lazy scene CSS is deliberately blocked to preserve the previous eager-HUD fix. Synthetic camera/model input is used only for these layout checks.
- At 390×660, the coach card ends about 97–100 logical pixels below the camera-container top; the footer is 62 pixels tall at the bottom. Labels and the clip/close controls do not overlap.
- The actual pose-model static-build desktop camera smoke passes, with zero page errors and unique scored tokens/targets. This is a preserved recording proxy, not an original-phone replay or physical latency/recall measurement.
- Production build passes. Type checking retains the same 98 distinct pre-existing diagnostic messages after line-number normalization; no new messages are introduced. The project is not represented as type-clean.

Review the [normal phone layout](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-bottom-hud-2026-10-17/layout-final/chromium-390-active.png>) and [small-phone recap with optional diagnostics](</Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/boxing-bottom-hud-2026-10-17/layout-final/webkit-320-rest.png>). These are generated app screenshots with synthetic camera input, not screenshots from the user's phone.

The user explicitly approved publishing build `5a355f8` with “yes i approve.” The exact final prebuilt payload is published in the existing `posture-app` Vercel project as preview deployment `dpl_FvS5wANEne4EbbkbhjiDkVPU6Rn2`:

- Phone play: https://posture-2ogoogjjc-nms-projects-e9ba3578.vercel.app/#dojo
- Optional local diagnostics: https://posture-2ogoogjjc-nms-projects-e9ba3578.vercel.app/?boxingTrace=1#dojo

All 29 anonymous public files match the approved static build: 26 exact byte matches and three HTML files match exactly after removing the single Vercel feedback-script injection. The camera permissions policy is correct. Both normal and diagnostic startup pass against the deployed real pose model, with zero page errors or recorded network failures on the final run. Live targets, compact upper coach, bottom score panel and logical-pixel WebGL dimensions are verified. Diagnostic mode identifies `boxing-bottom-hud-2026-10-17-r1`; normal play leaves diagnostics disabled. Evidence is in `preview-verification.json`, `preview-browser-smoke.json`, `published-normal.png` and `published-diagnostic.png`.

The initial normal-mode startup check timed out waiting for tracking and live targets; diagnostic mode passed in that run. Both modes passed when repeated with additional network logging. The original failed report is retained as `preview-browser-smoke-initial.json`; the exact cause of that first timeout is not established. No source or payload changes were made between attempts, and these desktop checks do not establish phone acceptance or physical latency.

All 100 production files across five approved sports aliases match the frozen October 15 builds. The initial verification matched 95; five large model/WASM downloads timed out, then matched exactly on read-only retry. Original and retry reports are retained under `approved-live-after/`. Production aliases and the previously tested preview remain preserved. No production promotion was performed. Nothing in the new phone recording was included in the uploaded assets.
