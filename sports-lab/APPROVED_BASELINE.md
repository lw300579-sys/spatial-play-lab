# Current user-approved sports baseline

**October 15, 2026: all three games are explicitly approved after phone play. This is the minimum acceptable gameplay baseline for future work.**

The user's instruction: “YES YES YES. remember this right now all three games are much improved I dont ever want to regress from here”.

Future refinements must preserve this approved behavior. Start from these current sources and deployments; compare proposed changes against the frozen baseline. Fix or revert any regression introduced by a proposed change before publishing. Preserve unrelated working-tree changes. Do not deploy an older checkout or rebuild a different project accidentally. Both baseball URLs must remain synchronized. Do not roll back below this approved state without an explicit user request.

| Game | Frozen October 15 production deployment | Production alias |
| --- | --- | --- |
| Baseball | `dpl_GsV4aBUSQXuiv2QGtG3Qh5Ge8Qji` | https://ar-baseball.vercel.app/ |
| Baseball phone alias | `dpl_Hpa8Uo8Sq2uKTr2XT48sH9hJmLjY` | https://ar-baseball-phone-test.vercel.app/ |
| Tennis | `dpl_8tGZnemBzK6B2FkPsqJ1UtptB5Vv` | https://artennisgame.vercel.app/ |
| Boxing | `dpl_6D2XdxAa9NWB374FtFB2LrwVaKKk` | https://posture-app-six.vercel.app/#dojo |

Boxing also has a second [production alias](https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo). See the November 30 checkpoint below for the current boxing deployment.

Protect the improved boxing guard/punch separation and punch recall; tennis's deliberate raise–toss–downstroke serve, opponent readiness, tracking continuity, character quality and stable camera; and baseball's prompt swing onset, handedness, continuous bat path, improved character graphics and contact forgiveness.

## Recovery and comparison

Frozen sources, independent copies of installed dependencies, exact deployed static builds, file hashes and the approval record:

`/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/baselines/phone-approved-2026-10-15/`

The normal `sports-lab/config.json` now compares future candidates against this baseline. Its snapshot manifest records the exact source identities. `sports-lab/approved-baseline.json` records source/build hashes and deployment identities in a tracked location. Do not overwrite the frozen baseline when testing a new candidate; record any later approval as a new dated checkpoint.

Full implementation audit: `docs/SPORTS_PHONE_REFINEMENT_2026-10-15.md`. Original release evidence, patches and deployment manifests: `.artifacts/sports-lab/phone-refinement-2026-10-15/`.

This user approval records successful qualitative phone play. It does not invent independent physical measurements or relabel the separate laboratory evidence gate as passed.

A compressed recovery copy of all frozen source files and exact production builds is preserved alongside the snapshot as `phone-approved-2026-10-15-source-and-builds.tar.gz`; its SHA-256 is recorded in `approved-baseline.json`. The directory snapshot also preserves independent dependency copies.

## Latest AR production release — November 30

See the [November 30 release record](../docs/design/PORTFOLIO_AND_AR_RELEASE.md) for the active production deployment IDs. The user-approved gameplay comparisons remain the checkpoints documented here.

## Boxing r27 startup reference — November 30

At the user's request, Vercel promoted the verified r27 preview to production deployment `dpl_2iDRokDK7F5354PkGiYzhSb2v5Gs`, build `jiku-5043602dfae38542`. Both production aliases were verified against the exact preview build.

Use the iPhone-approved r23 checkpoint to compare gameplay. Preserve independent glove tracking through the full hand movement, clean separation of guard motion from scoring, instant planar contact, readable openings, and the dodge-to-counter flow. The current production release and the frozen r23 build, recovery archive, and private recording are indexed in [the preferred boxing standard](BOXING_PREFERRED_BASELINE.md).

## Earlier preferred boxing reference — October 19

The user described `boxing-fluency-2026-10-19-r1` as “this might be the best its ever been” and explicitly asked to remember and protect it while refining occasional unthrown punch credits and a too-brief or overlapped slip cue. It was the preferred boxing comparison at that point.

## Earlier preferred boxing approval — Hook Control, October 19

The user subsequently played `boxing-hook-control-2026-10-19-r1` and said “it looks pretty awesome to me. nearly perfect and mastered. remember this”. The [Hook Control checkpoint](phone-checkpoints/boxing-hook-control-2026-10-19.json) preserves that approval, its exact preview, commit, hashes, recovery, and recording identity.

## Later positively reviewed baseball reference — October 19

The user played `baseball-responsive-control-2026-10-19-r1` and reported that it “works pretty well”, with remaining swing delay and a feeling of incomplete attachment to their movement. Read `sports-lab/BASEBALL_PREFERRED_BASELINE.md` before further baseball refinement. Preserve that foundation while addressing the known issue; the newer experimental pointer in `sports-lab/baseball-candidate.json` is not automatically a phone approval. The frozen October 15 production baseline remains the minimum.

## Latest preferred baseball approval — Fluent swing, October 21

After phone play of `baseball-fluent-2026-10-21-r1`, the user said “MUCH better. remember this. keep refining and improving but this is solid now”. It is now the preferred baseball comparison reference, superseding the earlier October 19 reference for future baseball work. Read `sports-lab/BASEBALL_PREFERRED_BASELINE.md` and `sports-lab/baseball-preferred-baseline.json` before changing baseball. Its exact source/dist, independent dependencies, recording and full recovery archive are frozen in `.artifacts/sports-lab/baselines/baseball-phone-approved-fluent-2026-10-21/`. Preserve the accepted controls and feel while making measured refinements. This later qualitative approval leaves the October 15 three-sport minimum, both production aliases and the preferred boxing approval intact.

## Nov 23, 2026 — Tennis Production Promotion (Phone-Verified)

Following phone verification of staging (`https://artennisgame-phase1.vercel.app`) — locked `60/60 FPS`, `17.0ms p95`, `10–12ms · 30/s` pose cadence, `13.4–15.2ms` input age, and `0` hitches ≥ 100ms — the user explicitly requested production promotion for Tennis (`https://artennisgame.vercel.app/`, deployment `dpl_5zZseS9KPP2NCy3KuPM35mqjY5ac`, local commit `0fe8040d0d7aaa01c0de205bad986280658b8b7e` in `/Users/ariswerdlow/Downloads/ARTennisGame`).

- Checkpoint archive & manifest: `/Users/ariswerdlow/Downloads/My Website/.artifacts/sports-lab/baselines/tennis-phone-approved-2026-11-23/`
- Service worker: `jiku-v12` (self-hosted MediaPipe WASM/models + cool-running Stadium Mode default + isolated `segWorker`)
- Verification gate: `npm run lint` (0 errors), `npm run build` (`tsc -b`, `vitest run` 26/26 files / 157/157 tests, `vite build`, `dist/assets/index-CLSa_cLv.js`)
- Previous frozen October 15 three-sport minimum (`dpl_8tGZnemBzK6B2FkPsqJ1UtptB5Vv` for Tennis, Baseball, and Boxing) remains preserved without modification; Baseball and Boxing production deployments were untouched.
