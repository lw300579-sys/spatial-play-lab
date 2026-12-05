# Sports lab: reusable backtesting and release evidence

This lab tests the existing baseball, boxing and tennis applications before gameplay changes are published. It separates detector correctness, rendered game behavior, actual recorded-camera input and physical-device acceptance. A successful build or a large synthetic test count alone does **not** authorize release.

No gameplay tuning is part of this framework change. All evidence is local under `.artifacts/sports-lab/`, which is ignored by Git. Never copy recordings, captured landmarks, private reports, or the instrumented test builds into a public build.

## Current approved baseline and next test work

The user approved all three live games after phone play on October 15, 2026 and explicitly requested no regressions. Start with [the approved baseline](APPROVED_BASELINE.md), [the October 16 handoff](HANDOFF_2026-10-16.md), and [the deeper backtesting plan](BACKTEST_STRATEGY_2026-10-16.md). The default comparison baseline points to that frozen approved state. Qualitative user approval and the formal independent-evidence gate remain distinct. The plan began as a proposal; the [subsequent audit](../docs/SPORTS_BACKTEST_AUDIT_2026-10-16.md) records implemented tools, measured results and remaining gaps.

## Start here

Run from the portfolio checkout, with the three companion checkouts configured in `config.json`:

```sh
npm run sports:lab -- doctor
npm run test:sports-lab
SPORTS_BROWSER_CHANNEL=chrome npm run sports:browser -- --out .artifacts/sports-lab/browser-RUN_ID
npm run sports:backtest -- --id RUN_ID --seeds 25 --soak --build \
  --browser .artifacts/sports-lab/browser-RUN_ID/browser.json \
  --camera .artifacts/sports-lab/camera-RUN_ID
```

Use new output directories for each run. `run` writes an HTML scorecard, complete JSON, JUnit XML and a physical-evidence template. Exit codes: **0 PASS, 1 FAIL/error, 2 BLOCKED**. None of these commands deploys. The approved games can remain BLOCKED on missing independent evidence despite passing implementation checks and receiving positive phone-play approval; inspect failures and evidence blockers separately.

The [October 16 backtesting audit](../docs/SPORTS_BACKTEST_AUDIT_2026-10-16.md) documents implemented upgrades, measured results, remaining controller gaps and the prioritized human/phone evidence design. New commands include `contracts`, `explore`, `mutations` and `verify-approved-live`; use CLI help for syntax. Supply `--mutations FILE` to a complete run. The v2 policy requires known-bug mutation sensitivity and a rendered baseball response check.

Dependencies: existing Node/npm, each game's installed packages, the portfolio's TypeScript and Playwright packages, Chrome or Playwright Chromium. Video import/replay additionally needs ffmpeg and ffprobe. Model downloads used by the games need network access. `doctor` checks game source/dependency identities. Installed dependency lock hashes are recorded; this is not a byte-by-byte audit of every installed dependency. Root build configuration and test documents now have a separate context fingerprint, preserving legacy approved source identities.

## Evidence layers

| Layer | What it establishes | What it cannot establish |
|---|---|---|
| Infrastructure unit tests | Matching, provenance rules, gate decisions, immutable snapshots, staging, tamper rejection | Gameplay quality |
| Deterministic landmark replay | Identical baseline/candidate gesture input; misses, duplicates, unintended actions, timing and individual regressions | Vision inference quality, contact scoring or physical feel |
| Seeded stress | Lower camera/render rates, jitter, delay, loss, wrist occlusion, body translation, mirroring, duplicate timestamps, viewport and distance changes | All body types, lighting or real camera artifacts |
| Rendered browser integration | Bat orientation/recovery, pitch contact, tennis serve/recovery, boxing shadow/target/combinations | Phone frame rate, sound preference, natural movement accuracy |
| Recorded-pixel camera replay | Real getUserMedia input, production-bundled vision workers, models and rendering with local instrumentation | A live phone's camera/thermal characteristics or labeled sports accuracy |
| Reviewed holdout and phone acceptance | Recognition accuracy on independently labeled natural motion, audio observations, sustained real-device performance | A guarantee on every possible person/device/environment |

The detector adapters import the games' actual source modules. The lab does not maintain a second implementation of the gesture algorithms. Source sample timestamps and render timestamps are separate; repeated/stale samples cannot silently become fresh camera input. Each original replay runs twice to check deterministic output and input immutability.

The 600-second soak cases exercise detector state over ten simulated minutes. They are **not** ten-minute phone or rendered thermal tests. Required moderate perturbations reject baseline regressions. Severe or ambiguous transformations remain diagnostic, while crashes always fail. Baseline comparison alone cannot bless an existing defect: engineered original-action contracts and reviewed regression recordings also have absolute expectations.

## Capture and review natural movement

```sh
npm run sports:lab -- capture --sport boxing
npm run sports:lab -- import-session --file /absolute/path/capture.json
npm run sports:review
```

The optional local recorder starts only after **Record tracking** is pressed. **Stop & export** downloads an unreviewed session, including original landmarks, arrival/sample times, camera/viewport when available, source identity and browser frame timing. The separately enabled **Include original camera video** option also exports a local video without audio/AR overlays, a video hash and frame-callback timing. It defaults off and stops near 128 MB. Last-presented-frame metadata is not proof of inference-frame identity. Nothing uploads. Capture is limited to 20 minutes/36,000 samples and reports truncation. Camera access on a phone requires a trusted HTTPS development endpoint; ordinary LAN HTTP is insufficient. Synthetic test input preserves synthetic provenance.

Review the person's visible motion **before inspecting detector output**. Enter expected onset/deadline windows and explicitly reviewed negative intervals. Select only the action classes actually reviewed. Unreviewed time and action classes are unknown, not negatives. The read-only review server exports a revised file; import it with `--replace` to validate and archive its prior revision. Do not label based on an application's displayed score.

```sh
npm run sports:lab -- import-session --file /absolute/path/reviewed.json --replace
```

Keep regression/development recordings separate from holdout. Holdout must be independently captured, reviewed sensor or original camera data. Reusing the same recording under a new ID cannot increase independent coverage. The runner rejects a source reused across splits; duplicate holdout source identities block release. Tennis accuracy evidence requires the recorded camera geometry used in projection. Do not repeatedly tune against holdout: promote a discovered failure to regression and replace the exposed holdout with an independently collected source.

### Existing phone screen recordings

```sh
SPORTS_BROWSER_CHANNEL=chrome npm run sports:lab -- import-video \
  --file /absolute/path/recording.mp4 --sport boxing --id boxing-example \
  --kind screen-recording-proxy --fps 15 --crop 1320:2390:0:152 --mirror
```

Screen recordings contain cropped/mirrored camera imagery and game overlays. Re-running pose estimation on them is a **proxy**, never original sensor truth. The importer preserves the original file hash, crop/mirror settings, model/library identity and derived media. All imported frames start unreviewed. `camera-video` is reserved for actual camera footage, not a way to promote a screen recording.

The three October 11 evening screen recordings were imported as proxies. Baseball's person is mostly obscured: only 10 of 529 frames yielded a pose in the initial extraction. That is a limitation of the proxy, not a measured live tracking rate. Tennis yielded 525/895 and boxing 809/868. One short boxing defense interval was independently reviewed; the rest remains unreviewed. These do not establish holdout accuracy.

## Exercise the actual camera pipeline

```sh
SPORTS_BROWSER_CHANNEL=chrome npm run sports:lab -- replay-camera \
  --file /absolute/path/video.mov --sport tennis \
  --out .artifacts/sports-lab/camera-RUN_ID/tennis --seconds 15
```

Repeat for all three sports. The lab creates a private, instrumented production build using the game's Vite configuration, feeds local recorded pixels through Chrome's fake camera, follows normal onboarding, and saves the resulting tracking session, rendered video, screenshot, runtime errors and loaded model/WASM response hashes when observable. The build and input identities are recorded. The instrumentation observes tracking; it does not replace tracking with scripted landmarks. This test build is never published.

Camera replay now defaults to source average cadence instead of silently forcing 15 fps. Use `--fps 15` or `--long-edge 640` for explicit rate/size experiments. `input-plan.json` records conversion settings and original/converted hashes. Y4M is constant-rate, so variable-frame-rate timestamps are resampled. Pipeline smoke success remains separate from action accuracy; reports now also show sport-specific input availability and outages.

A generic person video can establish pipeline operation for another sport, but cannot establish that sport's swing/punch accuracy. The first production camera smoke tests use the same cropped boxing recording across the three apps for this limited purpose. Chromium replay measurements are desktop measurements, not iPhone measurements. Keep failures and inspect the logs; do not silently change input provenance or ignore runtime errors.

## Release policy

`policy.json` is a versioned initial acceptance specification, not a statement of achieved quality:

- At least two independently captured reviewed holdout sources per sport; 20 labeled events per required action class; 120 seconds of reviewed all-action negative input per sport.
- Recall ≥95%, precision ≥98%, no negative false positives, p95 onset-to-recognition ≤250 ms and sufficient tracked coverage in reviewed intervals.
- No lost previously recognized individual movement, extra false positives, or excessive timing regression on required replay variants.
- All required browser cases and camera-pipeline checks, bound to the current source and lab version.
- Recent physical-device observations for natural actions, idle rejection, tracking recovery, audio review and at least ten minutes of sustained play, with measured p95 frame time ≤50 ms, device/browser identity and hashed recording artifacts.
- All three original production builds and their configured tests pass.

Small sample confidence intervals are reported. These minimums do not constitute a statistically proven 95% population reliability guarantee. Enlarge holdout coverage across lighting, distance, handedness, player body proportions, camera framing and supported devices as evidence grows. Review policy changes explicitly; never lower a threshold merely to turn a red candidate green.

Populate the generated `evidence-template.json` only from actual phone observations. Each passed case needs a specific observation, timestamp and recording artifact ID. Artifact paths are relative to the evidence file's directory and cannot escape it. Include artifact `id`, `path`, and SHA-256. Do not fill this with synthetic or desktop results. Then pass `--device /absolute/path/evidence.json` to a new complete run.

## Seal and publish

```sh
npm run sports:release -- --report .artifacts/sports-lab/runs/RUN_ID/report.json \
  --out .artifacts/sports-lab/releases/RUN_ID
npm run sports:lab -- publish --seal .artifacts/sports-lab/releases/RUN_ID/seal.json
npm run sports:lab -- verify-live --seal .artifacts/sports-lab/releases/RUN_ID/seal.json
```

`prepare` reevaluates the gate rather than trusting a handwritten PASS. It rechecks source, installed dependency lock, baseline, corpus/labels, policy, lab version, production output and external artifact hashes. It stages only a complete passing candidate. The publisher uses `vercel` on PATH, or a JavaScript CLI entry selected through `SPORTS_VERCEL_CLI`. The installed Vercel 61 CLI help was checked for the prebuilt production and JSON flags; no deployment was performed.

`publish` rechecks before each app, binds the Vercel project/organization, and publishes the exact staged prebuilt files. Live verification compares published asset hashes. A source, policy, corpus, build or harness change requires new evidence.

Each game's normal `npm run deploy` now delegates to this gate. Supply `SPORTS_LAB_ROOT` pointing to this checkout and `--seal` (or `SPORTS_RELEASE_SEAL`). Without those, deployment exits before invoking Vercel. This is a **local workflow guard**, not an account-wide access-control system. Someone with Vercel credentials can still run another CLI, use the dashboard, or trigger an independently configured Git integration. No organization protections or external deployment integrations were changed. Evidence assumes trusted reviewers and a trusted local runner; hashes detect drift and are not cryptographic proof that a human observation is true.

Do not overwrite baselines. `snapshot --out NEW_PATH` freezes exact source/dependency identities; change the configured baseline only when intentionally adopting an accepted release. The initial `published-with-release-guards` baseline retains existing gameplay and adds the deployment wrappers. It records today's behavior, not an assertion that today's behavior is correct.

## CI and maintenance

`.github/workflows/sports-lab.yml` runs infrastructure tests on pull requests. It explicitly does not grant gameplay approval: the private corpus and companion checkouts are not uploaded to GitHub. Full replay/browser/device acceptance remains the local release workflow. Reports and recordings are inspectable rather than collapsed into a single misleading green test count.

When a user reports a defect: preserve the recording, add independently reviewed labels and a narrowly scoped rendered assertion where appropriate, reproduce it against the frozen baseline, then tune gameplay and rerun the same evidence. Keep genuine failures visible throughout. This is how the back-and-forth should shrink without pretending that automated tests can judge every aspect of sports feel.

To recheck the annotation workbench after changes, run `SPORTS_BROWSER_CHANNEL=chrome node scripts/sports-lab/browser/review-smoke.mjs`. Its exported fixture stays outside the corpus. It does not grant gameplay approval.
