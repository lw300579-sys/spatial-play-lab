# Comprehensive hardening status — 2026-10-01

## Outcome

The portfolio and the four reviewed camera games are hardened as far as code, deterministic simulation, recorded landmark replay, browser automation, production builds, and the supplied screen recordings can take them. The remaining acceptance work requires fresh physical-device footage or real target-audience participants and is intentionally not relabeled as automated proof.

## Product changes completed

- Jiku Boxing now calls conventional numbered combinations, including 1-2-1 and 2-1-2, caps concurrent targets, bounds rest gaps, clears stale cues between rounds, and shows the active coach callout.
- AR Baseball now uses baseball language and visuals throughout: a stitched baseball, pitching/batting/fielding language, baseball-specific tutorials, and baseball outcome labels. Tennis terms such as “rally” and “serve” are covered by regression tests.
- Jiku Tennis has clearer point feedback while retaining its working tracking and match systems.
- Slice AR now requires visible readiness at every round start, uses bounded tracking reacquisition, resets volatile session state, and exposes recovery status.
- The portfolio has route and root error recovery, mobile evidence cards, keyboard and reflow checks, privacy-bounded real-user Web Vitals intake, a semantic HTML résumé, and a one-page tagged PDF résumé.
- The homepage was simplified using Lighthouse evidence: blocking web-font requests, delayed hero entrance motion, and the ambient repaint canvas were removed; the primary copy was tightened; contrast and definition-list defects were corrected.

## Automated verification completed

| Surface | Result |
| --- | --- |
| Portfolio lint and Next.js production build | Pass |
| Release routes, artifacts, APIs, sitemap, and live product shells | 23/23 pass |
| Keyboard, focus, reduced motion, mobile layouts, and 200% text | 19/19 pass |
| Lighthouse | 9/9 pass across 3 routes and 3 runs each |
| Homepage median | Performance 0.96; accessibility 1.00; LCP 2,709 ms; CLS 0 |
| Evidence median | Performance 0.99; accessibility 1.00; LCP 2,031 ms; CLS 0 |
| Baseball case-study median | Performance 0.99; accessibility 1.00; LCP 2,184 ms; CLS 0 |
| Jiku Boxing | 20/20 tests; TypeScript pass; production build pass; 100,000-beat scheduler trace |
| AR Baseball | 21/21 tests; production build pass; 250,000 seeded gameplay outcomes |
| Jiku Tennis | 40/40 tests; production build pass; 1,000 matches / 163,630 points |
| Slice AR | 9/9 tests; production build pass; 25,000-slice trace |
| Cross-product property exploration | 2,000 Tennis cases; 1,000 Pickleball cases / 160,000 ticks; 10,366 Orbitap cases / 640,000 random values |
| ASL recorded landmark replay | 64 captures; 7 outcomes improved; 0 worsened; 5 human-confirmed positives |
| Tagged résumé PDF | One Letter page; structure tree; marked content; `lang=en`; title; extractable text; visual render inspected |
| Production dependency audit | 0 known vulnerabilities |

The Lighthouse field policy keeps Core Web Vitals LCP at 2,500 ms. The repeatable simulated-mobile lab ceiling is 2,800 ms and is documented separately in `PERFORMANCE_BUDGETS.md`.

## Evidence reviewed

All four supplied recordings were inspected. The exact file hashes, durations, timestamps, observed defects, and current-build limitations are recorded in `AR_CURRENT_DEVICE_VIDEO_REVIEW_2026-09-30.md`.

## Deliberately still pending

1. **Baseball physical acceptance:** BB01-BB04 and the ten-minute sample require a fresh current-build phone run with a real player. The supplied Baseball clip predates the final copy/visual changes and is only 40.82 seconds.
2. **Current-build proof reel:** a truthful reel cannot be cut until the fresh successful device run exists. Reusing old footage would falsely represent the fixed build.
3. **Five observed portfolio sessions:** these require five real members of the intended hiring audience. The site includes the observation kit and evidence ledger, but no synthetic session is counted as a participant.
4. **Homepage edits from visitor hesitation:** the performance- and accessibility-supported simplifications are complete. Audience-behavior edits remain gated on those five sessions.
5. **Form raw-video replay:** the three repository “videos” are Git LFS pointer files, not media. Pulling the smallest referenced source would require a large external download; the deterministic Form backtests pass, but raw-pixel replay remains unclaimed.
6. **Deployment:** an isolated Baseball review candidate was deployed on 2026-10-01 as `dpl_HX8NdwzrR8EW6YZNfPZrvmJhZTN5`; Vercel Authentication protects the preview. No production deployment was performed. Production and the other dirty repositories remain unchanged pending physical and audience evidence.

## Dependency note

`npm audit --omit=dev` reports zero vulnerabilities. The development-only Lighthouse CI toolchain reports inherited advisories in its browser/download stack; the registry offers no safe current upgrade and proposes an invalid major downgrade. No forced downgrade was applied. The tool is used only in CI against trusted local inputs.
