# Baseball responsive control — October 19, 2026

The user identified **bat response and missed swings** as the priority. This candidate improves preparation response and repairs input/reload lifecycle failures while preserving the October 15 approved gameplay foundation. It is now available as a separate phone-test preview, not a new phone approval or a production release.

## Exact candidate and recovery

- ID: `baseball-responsive-control-2026-10-19-r1`.
- Source: `.artifacts/sports-lab/baseball-feel-2026-10-19/candidate`.
- Source SHA-256: `364ebb2289ee3b5f69c6ac7392cf659168ad8cf06393603826b73b2fdb10e253`.
- Exact static dist SHA-256: `1d0dea54a4e2ee9bc8cfe0cb1a1e98b10ddff4b6ea5afd5c77252310f6b95a81`.
- Local preview: <http://127.0.0.1:5185/>. This is local to the computer; it is not a public phone URL.
- Phone preview: <https://ar-baseball-1ebd85whs-nms-projects-e9ba3578.vercel.app/>.
- Preview deployment: `dpl_suWM2nb6s2JDmuuHgVsxqLhUADZE`. Production aliases are not promoted.
- Durable pointer: `sports-lab/baseball-candidate.json`.
- Full manifests, evidence hashes and recovery verification: `.artifacts/sports-lab/baseball-feel-2026-10-19/checkpoint.json`.
- Reviewable patch: `baseball-responsive-control.patch` in that directory. `git apply --check` passes against the original baseball checkout.
- Recovery: `baseball-responsive-control-source-and-dist.tar.gz`, independently extracted and verified in `recovery-final/`. Installed dependencies are omitted from the archive; the approved dependency copy supplies the matching installed lock for verification.

The original `/Users/ariswerdlow/Downloads/ARBaseballGame` source and dist still match the approved `e18001d0…` / `a8ef4e07…` identities. The frozen baseline was not edited. The initial implementation run did not deploy. After the user reported that localhost did not work on iPhone and instructed “continue”, the exact tested dist was uploaded as a separate preview. Both baseball production URLs and the accepted boxing candidate were preserved.

## Phone link verification

The public preview contains only the 14 reviewed compiled files. Thirteen served responses match byte-for-byte; `index.html` matches after removing the single verified Vercel feedback-script injection. Anonymous HTTPS access returns the game without a Vercel login. `Permissions-Policy` permits the site's camera and disables microphone/geolocation. The live preview passes a fresh mobile-size Chrome camera/model/render smoke test using archived pixels, with zero captured page errors. This is not physical iPhone acceptance.

Vercel initially applied its normal preview login protection. A public-access override was applied only to the new deployment URL; project-wide protection was not changed. The two existing baseball production homepages and the preferred boxing preview homepage retain their pre-upload hashes. No production promotion occurred. See `phone-preview-verification.json` and `phone-preview-smoke.json` in the evidence directory. The original local-only checkpoint is retained as `checkpoint-before-phone-preview.json`.

## Changes and causal evidence

1. **Small bat corrections passed through two filters.** The grip and loaded direction were already smoothed, then the rendered group was smoothed again. The idle group now uses those already filtered transforms directly. Committed swing curves, contact geometry and the recovery blend remain intact.
2. **Depth motion was invisible before commitment.** Measured world depth could recognize a swing, but `stageGrip` discarded it. The loaded grip now advances by one quarter of measured depth, bounded to 9 cm forward / 4 cm backward. Missing or non-finite depth retains the original 1.20 m staging depth. This visual response cannot award contact.
3. **Hand identity changes could manufacture a swing and strand later real swings.** Switching to a distant off-hand produced a full-power event in the approved detector. A real hand change now invalidates that motion history and establishes a new settled load. Paired-to-dominant changes on the same physical hand stay continuous. Identity survives a short input suspension so an occluded handoff can reacquire safely.
4. **Sparse samples could reverse the intended swing direction.** The detector recalculated direction on later settled samples, including a first compact movement near the body center. Direction now latches when the stance arms. A 15 fps recovery case exposed this failure; accepted positive and negative controls remain in the tests.
5. **Arrival freshness could disguise obsolete input.** Duplicate/out-of-order results no longer replace a newer observation or refresh its arrival clock. Freshness is measured from the supplied capture/submission timestamp. Clearing the buffer establishes a barrier against older in-flight work. Actual no-pose camera results now clear the observation immediately.
6. **Help discarded earned warm-up progress and the match transition.** The solo welcome effect reran on resume and on warm-up completion. It now runs once per mounted solo game; party turn behavior retains its existing path. Opening Help preserves the earned-hit count, and MATCH ON remains visible after the third contact.
7. **A pause could turn reload into a hidden action and lose the next swing.** The outer controller fully reset the detector during Help/tracking suspension. The compiled diagnostic captured one earned hit, then a late return-motion swing and a missed next pitch. Suspension now clears actionable history while retaining the non-scoring load reference and cooldown. Session/handedness resets remain full resets. No motion is minted while the controller is suspended.

Six source files and one new test file changed. Swing thresholds, score rules, contact grading windows, pitch assistance, handedness, the connected batter rig and committed barrel curves were not retuned.

## Verification

- **114/114 tests** pass; TypeScript and production build pass. The parent had 94 tests. Lint passes with the same 11 warnings as the parent.
- **654 paired replays**, including six engineered 600-second detector soaks, report zero implementation failures and zero regressions. **146 pairs concern baseball**; the other sports compare their frozen sources. This is synthetic/recorded-proxy regression evidence, not independent human accuracy.
- Final rendered continuity/tracking-loss, visible-response, pitch-contact and pitch-cue checks pass, plus the small-correction response probe. Results: `browser-candidate-final/report.json`.
- Final private mutation controls pass and both delayed-takeaway and dropped-world-depth mutants fail for the expected response assertion. Results: `mutations-final/report.json`.
- The **exact static build** earns three warm-up contacts through injected gestures, opens Help after the first hit, preserves that progress, graduates to the match, and opens/resumes Help again. No test writes the earned count or completion flag. All **14 served files** match their tested bytes. Results: `compiled-play-final/report.json`; screenshot: `compiled-play-final/match.png`.
- The exact static build also passes archived pixels through `getUserMedia`, the real WASM/model and the rendered playing-hand tracker, with no captured page errors. Results: `compiled-camera-final/report.json`. Six of 40 sampled render snapshots had usable tracking in that brief interval. This poor, unreviewed AR screen proxy is only a pipeline smoke test; it is not a tracking-quality estimate.
- The running local preview independently matches all **14/14** dist files. The recovery source and dist hashes match the tested candidate exactly.

The new compiled Help-flow test fails on the untouched approved build at its second earned-contact assertion. Earlier failed run logs and the detailed r5 state/trace capture remain under `compiled-*` and `compiled-flow-diagnosis-r5/`; they were not converted into passes.

## Responsiveness observations and limits

The r4 response prototype used the same final preparation filters/depth mapping. Five repeated lateral step probes measured grip half-response p50 **67.4 → 35.8 ms**, p95 **83.3 → 40.8 ms**. A small depth step produced no grip movement in the parent; five candidate probes measured p50 **33.6 ms**, p95 **44.2 ms**. The final-source lateral check measured **24.1 ms** in its single run.

These measure injected steps to actual scene transforms on a desktop render clock. They are not deliberate-swing detection time, contact accuracy, phone performance, physical motion-to-display latency, or evidence of enjoyment. Five repeats do not characterize a population tail. Earlier 12-case controller probes covered both hands, lateral/depth input and 15/30/60 sample rates; all behavioral captures passed, but one r4 process stalled during cleanup and is not counted as a clean final suite. A separate r4 instrumented camera run also stalled during cleanup. Their incomplete runs are preserved; the completed final exact-static smoke is the authoritative camera check here.

The final aggregate lab report remains **BLOCKED: zero implementation failures, 28 evidence blockers**. This run did not supply a fresh complete three-sport browser/camera evidence bundle, independent batting holdouts, reviewed negative coverage, or physical-device acceptance. No gate was weakened or bypassed.

## Next useful work

Play the candidate on real iOS Safari and representative Android phones, including a ten-minute session. Prioritize compact and forward swings, both hands, brief wrist occlusion, natural reload, and Help during warm-up/follow-through. Compare it against the approved build in varied order. Use opt-in original-camera/landmark capture and independently label motion and usable-input intervals. Measure physical latency with player motion and the display in an external high-speed reference.

Pitch grading still plans from the current simulated pitch phase; capture/submission timestamps alone do not establish a complete sensor-to-pitch-clock mapping. Investigate that with measured phone traces before changing accepted timing assistance. Do not compensate by backdating hits or teleporting the ball.

The next release decision needs real phone preference and the missing evidence. If publication is authorized later, publish only the reviewed dist, verify every asset, and synchronize both baseball production projects. Preserve this candidate, the October 15 baseline, and the accepted boxing Hook Control version independently.
