# Website artwork and phone sports release — October 7, 2026

This pass responds to the request for better imagery, simpler sports onboarding, and phone-accessible Vercel releases. It builds on [the article analysis](ARTICLE_REFINEMENT_2026-10-07.md). It does not establish physical tracking accuracy or guarantee zero regressions.

## Website

- Eight original product illustrations replace miniature interface captures on the home-page hero, flagship index and app cards. Real captures remain in case studies and are linked from each app breakdown. Illustrations are labeled as illustrations.
- Optimized WebP artwork is in `public/product-art/`, approximately 56–212 KB per cover at 1440px. Original generation prompts and source paths are recorded in [the artwork manifest](product-art-manifest.json).
- The product viewer, filters, direct app links, phone QR codes, case studies and evidence ledger remain available.
- Sharp was patched to 0.35.5 and source-map-js to 1.2.2. The production dependency audit reports zero known vulnerabilities. Development-tool dependency advisories remain separate from that production result.

## Sports refinements

### Tennis and Baseball

- Three readable instructions stay on screen until the player chooses “I’m ready.” No automatic nine-second dismissal.
- Native dialogs keep keyboard focus in the guide, support Escape, and fit small phone screens.
- Visible Help labels replace unexplained question marks. Baseball Help now pauses and resumes play, including a calibration completion underneath the guide.
- Camera errors provide a direct Back to menu action. Tennis retains its existing camera-free mode.
- Calibration uses clearer language, exposes the selected hand accessibly, and cancels delayed startup callbacks when leaving the camera view.
- Pass-and-play handoffs require an explicit accessible button.
- Source hashes confirm that this pass changed the tutorial, camera-view lifecycle, game-view wiring and game UI only. Physics, scoring, rival and tracking-engine source files were preserved.

### Jiku Boxing

- A first-visit guide explains camera framing, guard position, target punches and returning to guard.
- The guide uses a native modal independent of the live camera and HUD styles. Its primary action remains visible at 320×640 and 390×844.
- Returning players retain the quick-start path. Camera setup and denied-camera recovery remain explicit.
- No boxing-engine or cue-director changes were made in this pass.

## Verification

- Tennis: 44 tests passed; Baseball: 28; Jiku: 28, including 300 simulated boxing rounds.
- Portfolio production build, TypeScript and lint passed. Nineteen accessibility checks passed locally and on the final Vercel build, covering seven routes, keyboard navigation, QR focus, reduced motion and text enlargement. The final Vercel build also passed phone and desktop checks that decoded all three hero illustrations and all seven app covers.
- Sixteen responsive and interaction checks passed across the portfolio and three sports, plus four final portfolio checks with decoded images.
- Live Tennis and Baseball onboarding tests passed: instructions remain open, focus stays in the dialog, denied-camera exit works, and the menu remains stable after exit.
- Live Jiku first-session guide and round-launch tests passed at both phone viewport sizes using synthetic camera input.
- All 57 public sports files match the tested build hashes: Tennis 14/14, Baseball 14/14, Jiku 29/29, including Jiku’s self-hosted vision assets.
- Synthetic input and browser emulation are not physical-phone validation. Real swing timing, tracking loss in a room, sustained mobile frame rate, thermal behavior, and iOS interruption recovery still require device playtesting.

## Published sports

| App | Public URL | Immutable release |
| --- | --- | --- |
| Jiku Tennis | https://artennisgame.vercel.app/ | https://artennisgame-4t8n23nik-nms-projects-e9ba3578.vercel.app |
| AR Baseball | https://ar-baseball.vercel.app/ | https://ar-baseball-ldurm9x4c-nms-projects-e9ba3578.vercel.app |
| Jiku Boxing | https://posture-app-nms-projects-e9ba3578.vercel.app/#dojo | https://posture-8zeetl7y3-nms-projects-e9ba3578.vercel.app |

The sports releases use exact tested static artifacts, staged before promotion. Existing Vercel deployment protection was preserved. Other apps’ earlier local refinements were not published as part of this three-sport release.

The final website build is `https://ari-swerdlow-a0upjm9sw-nms-projects-e9ba3578.vercel.app`, promoted to `https://ari-swerdlow.vercel.app/`. Its clean Vercel install and production build passed. A damaged local npm cache had produced an incomplete optional Sharp binary lock entry; regenerating that entry with a task-specific cache repaired the clean install without changing other resolved versions.

## Rollback references

Previous production deployments were recorded before release:

- Tennis: `https://artennisgame-5ozlzx8rf-nms-projects-e9ba3578.vercel.app`
- Baseball: `https://ar-baseball-owfhk3zbz-nms-projects-e9ba3578.vercel.app`
- Jiku: `https://posture-llqav5s26-nms-projects-e9ba3578.vercel.app`
- Website: `https://ari-swerdlow-lzy3zhfve-nms-projects-e9ba3578.vercel.app`

Use Vercel’s rollback command with the relevant deployment if a device regression is confirmed. Local file backups, build hashes and verification output are under `.artifacts/design/sports-before/` and `.artifacts/design/vercel-release/`.

## Phone acceptance pass

Open each public URL in Safari or Chrome, refresh any already-open tab, and prop the phone upright. Confirm that setup explains the movement, the first intentional action registers, still hands do not score, Help does not let play continue behind it, leaving stops the camera, and a second session starts cleanly. Try a normal round, a brief tracking loss, switching away and back, and replay. Record phone/OS/browser and the action immediately before any failure.
