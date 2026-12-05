# Release candidate isolation — 2026-10-01

## Decision

No dirty repository was bulk-staged, committed, reset, or production-deployed.
The Baseball candidate was copied through an explicit allowlist into a detached
temporary directory and deployed from that snapshot only. The other repositories
remain source candidates pending their own physical evidence and release review.

## Baseball review candidate

- Source: `/Users/ariswerdlow/Downloads/ARBaseballGame`
- Branch/base: `main` at `681cba6`
- Included snapshot inputs: `package.json`, `package-lock.json`, `index.html`,
  `vercel.json`, Vite/Vitest/TypeScript configs, `src/**`, `public/**`, `tests/**`,
  and `PRIVACY.md`.
- Explicitly excluded: `.git/**`, the prior `dist/**`, `node_modules/**`,
  `.DS_Store`, `.claude/**`, and the one-off untracked `rename.cjs`.
- Source manifest: [`public/evidence/baseball-review-candidate-2026-10-01.sha256`](./public/evidence/baseball-review-candidate-2026-10-01.sha256)
- Manifest SHA-256: `cafcdac3b2c076e2ffef68028a18789b2cdbfd0aba86221eb28978242d203d2b`
- Persistent preview: `https://ar-baseball-bnkzxc620-nms-projects-e9ba3578.vercel.app/`
- Deployment ID: `dpl_HX8NdwzrR8EW6YZNfPZrvmJhZTN5`
- Inspector: `https://vercel.com/nms-projects-e9ba3578/ar-baseball/HX8NdwzrR8EW6YZNfPZrvmJhZTN5`
- Protection: Vercel Authentication. A real-device operator needs project access
  or an owner-created shareable link. Do not put a share or automation-bypass
  secret in the repository or evidence JSON.
- Production: unchanged at `https://ar-baseball.vercel.app/`.

The first upload correctly failed closed because `PRIVACY.md` was absent from
the allowlist while the expanded branding regression reads it. The file was
added, the manifest was regenerated, and the successful deployment rebuilt from
92 uploaded files. Vercel ran all 24 tests and the Vite production build. An
authenticated smoke request returned the expected Baseball metadata; deployed
`icon.svg` and `manifest.webmanifest` match the source byte-for-byte.

### Additional review corrections included

- Replaced the remaining tennis-oriented install artwork with a white/red
  stitched baseball and field diamond, and regenerated the 180/192/512 PNGs.
- Removed remaining public `rally`, sets/love, tennis leaderboard, metadata,
  package, README, and privacy branding leaks.
- Corrected the shutout daily challenge so a win with an opponent run does not
  satisfy it.
- Expanded branding regression coverage to tutorial copy, contact labels, daily
  challenges, leaderboard names, metadata, privacy copy, and install artwork.
- Removed trailing whitespace from the changed `OpponentAI.tsx` diff.

### Verification after isolation

- `npm test`: 24/24 pass.
- `npm run lint`: pass with 13 pre-existing warnings and zero errors.
- `npm run build`: pass; TypeScript, tests, and Vite build all complete.
- `git diff --check`: pass.
- Vercel build: 24/24 tests and production bundle pass.

## Boxing candidate boundary

- Source: `/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build`
- Parent repository contains broad unrelated app, native, backup, generated, and
  scratch changes. Do not stage from the repository root.
- Intended candidate allowlist:
  - parent `.gitignore` and `BOXING_GAMEPLAY_REFINEMENTS.md`;
  - `assets/web-build/{README.md,index.html,package.json,package-lock.json}`;
  - Vite, ESLint, PostCSS, Tailwind, TypeScript, and Vercel config files;
  - `assets/web-build/src/**`, except the one-off `src/modify_app.py` and
    `src/temp_audio.txt`;
  - reviewed runtime files under `assets/web-build/public/**`, except the vendor
    model/WASM directory and default `vite.svg`.
- Explicit exclusions: `.env*`, `.vercel/**`, `node_modules/**`, `dist/**`,
  backups, scratch files, extraction/recovery scripts, maps, logs, and generated
  MediaPipe binaries.
- Packaging warning: the app intentionally loads `/mediapipe/wasm` and
  `/mediapipe/models/pose_landmarker_lite.task`. Because those 27 MB vendor
  binaries remain ignored, any isolated deployment job must source and include
  the reviewed copies explicitly; a fresh Git checkout alone is not a complete
  runtime package.
- The current parent diff also contains whitespace defects in the separate
  tracked `assets/web/index.html`; that file is outside this browser-source
  candidate and must not be swept into a Boxing release commit.

## Tennis candidate boundary

- Source: `/Users/ariswerdlow/Downloads/ARTennisGame`
- The current candidate is the coherent camera/input/recovery hardening set:
  the 15 modified files, `TouchSwingController.tsx`, `ballPrediction.ts`,
  `opponentDifficulty.ts`, `renderWatchdog.ts`, their three tests, and
  `vercel.json`.
- The recording-driven semantic correction is the narrow hunk in
  `src/components/TennisGame.tsx` changing point feedback from `WINNER — YOU`
  to `POINT — YOU`.
- `git diff --check` passes. No Tennis deployment or commit was made.

## Slice AR candidate boundary

- Source: `/Users/ariswerdlow/Downloads/AR Fruit Slicer`
- Intended candidate is exactly four files:
  `src/components/ARCameraView.tsx`,
  `src/components/screens/CalibrationScreen.tsx`,
  `src/store/useGameStore.ts`, and
  `src/store/useGameStore.test.ts`.
- These changes implement current-session hand readiness, short repeat-session
  reacquisition, startup-status deconfliction, and the long-run/restart tests.
- `git diff --check` passes. No Slice AR deployment or commit was made.

## Portfolio candidate boundary

- Source: `/Users/ariswerdlow/Downloads/My Website`
- Keep the hardening set scoped to the files named in the handoff: release and
  accessibility gates, Lighthouse/performance policy, evidence templates and
  validator, route/root error recovery, Web Vitals intake, résumé artifacts,
  evidence/case-study data, and the evidence-driven homepage edits.
- This document, the updated schema-v2 Baseball template, the candidate source
  manifest, and the updated validator belong to that same evidence/release set.
- Do not include `.artifacts/**`, `.next/**`, generated Lighthouse output, or
  unrelated pre-existing working-tree changes in a release commit.

## Remaining human gate

Post-update portfolio verification passed: ESLint, Next.js 16.3.6 production
build, all 23 release checks, and all 5 physical-evidence validator tests. The
schema-v2 blank Baseball record validates structurally as `PENDING`, with 113
expected operator/evidence blockers and no structural error.

BB01–BB04, the ten-minute thermal sample, fresh footage, the proof reel, five
observed hiring-audience sessions, and any homepage edits based on participant
hesitation remain human/device work. No `WAIT` status has been relabeled and no
measurement or participant result has been invented.
