# Portfolio and AR production release

## Scope and verification

- [x] Confirm the existing Vercel projects, previous deployment IDs, and the approved Boxing, Tennis, and Baseball references.
- [x] Publish gameplay-first portfolio media, direct demo links, an adjacent desktop phone QR, and a lead design decision with evidence for each flagship.
- [x] Refine Fitness Plan & History and Assessment. Keep coaching, settings, photo capture, library import, and live modes available.
- [x] Verify the portfolio and Fitness flows at widths 320, 390, and 1440 pixels. The clips make zero requests before the viewer activates playback.
- [x] Pass all 19 portfolio accessibility checks and the standalone browser release-candidate checks.
- [x] Publish Slicer, Orbitap, Tennis, Form, ASL Hero, and identical compiled Baseball entry code to the two Baseball production URLs.
- [x] Re-promote the worker-enabled Jiku release after the r23 and r27 comparisons. Verify the entries, worker, and tracking files byte-for-byte on both aliases.
- [x] Pass all 26 public release checks and rerun the portfolio and Fitness browser flows against the public builds.

## Design decisions

The portfolio keeps the headline, typography, and editorial palette. The hero opens on an actual AR Baseball capture, with a Boxing exchange and match analysis one click away. The Baseball clip is from a simulated-camera regression replay. The Boxing clip is camera-free Tap Mode and shows a successful slip and counter. No private phone footage is published. The short clips are opt-in and the browser can play them directly. Each flagship now leads with one design decision and links to the underlying engineering evidence.

Fitness uses a high-contrast next-session card and a weekly schedule with text states. Assessment puts photo capture first, makes the live check easy to distinguish, and groups coach controls into a disclosure. These changes affect presentation and the location of controls. The tracking logic, saved data, and workout entry callbacks remain the same.

The prior pass used Impeccable for each product’s hierarchy, Taste Skill to foreground product imagery, and Vercel’s interface guidance for responsive and keyboard checks. The reusable QA script is `scripts/design/portfolio-fitness-qa.mjs`.

## Release records

| Surface | Public URL | Previous deployment | Published deployment |
| --- | --- | --- | --- |
| Portfolio | https://ari-swerdlow.vercel.app/ | `dpl_6MbXpnpTR87tMykT5S7FpHLWgk7K` | `dpl_5M7G4mXBXP7emLkA2EqdET2HELiq` |
| Jiku Fitness, Boxing, and Glovework | https://posture-app-six.vercel.app/ | `dpl_2iDRokDK7F5354PkGiYzhSb2v5Gs` | `dpl_4G7eUXjUqad36E6gTAm3d5Cmtomx` |
| AR Baseball | https://ar-baseball.vercel.app/ | `dpl_4SiqnwoJZityQCKdJm3cT6UvF3kP` | `dpl_6d2MCJH1MPVATF241xdVDFZ9G5Bf` |
| AR Baseball phone alias | https://ar-baseball-phone-test.vercel.app/ | `dpl_FVwnt2iAxaChtuXLCpFDMstyAZkw` | `dpl_C87TQ1hoqcn12oh7F5HZjVsnCEeH` |
| Jiku Tennis | https://artennisgame.vercel.app/ | `dpl_Duho49Mek1GDnmj8uvJ6t3kiLwir` | `dpl_5x5oHZEpm9q2BiT2YXDV6w3JqzgP` |
| AR Slicer | https://ar-fruit-slicer-orpin.vercel.app/ | `dpl_GXt1JZ4tVwMiJ18ebNVuNMnBWCfW` | `dpl_7F5fcPPNardCnZ6F5yEKH6RkU2UP` |
| ASL Hero | https://asl-web-fawn.vercel.app/lesson?id=basics-1 | `dpl_7oQQWKuWZGGUxnDoddKCgRYutYRX` | `dpl_8NPLQELLZTLi3ndyqGVdWLpz5rb1` |
| Form | https://pickleball-coach-three.vercel.app/ | `dpl_48Ey6LDmxobGYE5uMtmHh6ogCppX` | `dpl_GEe4N1FnCUpX2CdndQAckybDS7bf` |
| Orbitap | https://arcadegame-kappa.vercel.app/ | `dpl_4zkbE2vPEDYgvjrhhjvNnYwyPQar` | `dpl_HcLtj8pZGDZMyVoxXegg9uQFSe83` |

The initial Tennis package omitted the Vercel-managed analytics route. A Vercel source build with the full Tennis test suite restored the route. The affected public release was superseded.

The initial Jiku build omitted the pose worker flag. The app used its main-thread fallback with the same model and library. Production briefly returned to r27. The staging and candidate gates now require worker-enabled build metadata and verify the generated worker. Final production build `jiku-cfcfdddcbdf5a576` passed the r27 startup comparison and reproduced r23’s rendered glove motion. It reached a usable pose in 14.207 seconds cold and 0.581 seconds on the median of five warm runs at 4.16 Mbps. In the same run, r27 measured 14.656 and 0.613 seconds. The final build recovered a same-length corrupt cache entry, started offline after recovery, and reused the Glovework downloads on entering Boxing.

## Evidence and remaining checks

- The website scored 96 performance and 100 accessibility in one local Lighthouse mobile run. Largest Contentful Paint was 2.77 seconds with zero layout shift.
- The public release gate passed all 26 checks. The website’s three featured views and seven catalog images loaded at 390 and 1440 pixels. Both Baseball aliases serve identical compiled game entry code.
- The AR Slicer simulation and browser scenarios passed. Camera-based scoring uses the existing collision path. The scheduling and display smoothing still need representative phone measurements.
- Jiku unit tests passed 457/457 and service tests passed 26/26. The repository-wide Jiku legacy lint ceiling still reports existing violations. The final Fitness files added zero lint violations to that report.
- Baseball, Tennis, Boxing and Slicer camera behavior should be assessed on the device. ASL still needs a fluent-signer test with the physical camera. Browser replays, accessibility tests, shell checks, and asset comparisons each have their own scope.
- Detailed output lives under `.artifacts/ar-implementation/evidence` and `.artifacts/ar-implementation/release-stage`.

## December 1 portfolio release

The [visual audit](PORTFOLIO_VISUAL_AUDIT.md) went live on the [portfolio](https://ari-swerdlow.vercel.app/) on December 1, 2026. Vercel promoted production-targeted deployment `dpl_C2EhzxmP7F22X8Gj6oXMAxTEu1Yh` from its immutable deployment URL. The previous portfolio deployment was `dpl_5M7G4mXBXP7emLkA2EqdET2HELiq`. This release covered the portfolio project.

The hosted candidate and public domain each matched the staged hashes for 18 media files and served all four share images. Browser checks at 390 and 1440 pixels verified all five selected-work stills and seven catalog captures at their native proportions. The public release gate passed 26/26, including the linked app entries. The accessibility gate passed 19/19 on rerun after an initial QR-dialog timeout. Three targeted production runs confirmed keyboard opening, Escape, and focus restoration.

The staged source, hashes, browser screenshots, and reports are in `.artifacts/portfolio-audit/production-2026-12-01/`.

## December 1 iPhone Boxing clip release

Vercel promoted portfolio deployment `dpl_Bo3uTHHkyHz2JdD981zhdCF1o5wQ` to [ari-swerdlow.vercel.app](https://ari-swerdlow.vercel.app/), succeeding `dpl_C2EhzxmP7F22X8Gj6oXMAxTEu1Yh`. The release includes the [seven-second iPhone clip](https://ari-swerdlow.vercel.app/work/jiku#replay) and the motion-audit updates.

The public domain served byte-matched video and stills. Browser checks at 390 and 1440 pixels confirmed the iPhone footage, opt-in playback, chapter seeking, focus restoration, and the Boxing case-study handoff. Both portfolio share images loaded. Deployment and verification records are under `.artifacts/portfolio-phone-clip/production-2026-12-01/`.
