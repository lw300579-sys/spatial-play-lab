# Article-led portfolio and product refinement

**Status:** implemented in local source across the portfolio and eight companion apps. Public deployments have not been updated. This document distinguishes design work, automated evidence, and release requirements.

## What the article contributes

Source: [Tobi — How to Stop Making your WEB Apps Look like AI Slop](https://x.com/tobiadonadon_/status/2107156595394113952?s=20), read October 6, 2026.

The article argues that generated interfaces converge on a small set of visual defaults: oversized display headlines, warm backgrounds, rounded controls, spacious card grids, and generic promotional copy. The useful prescription is a process: generate genuinely different first-screen structures, compare them before expanding the site, write product-specific copy while designing, give motion a purpose, and check the result in actual browsers and at different sizes.

This is a design opinion, not evidence that a particular typeface or button shape causes poor conversion. Rounded controls remain appropriate where they communicate a control. A polished first screen also cannot establish camera accuracy, payment integrity, reliability, accessibility, or retention. Those need separate verification.

The implementation therefore applies the comparison process and specificity, without adding particles, ASCII effects, or 3D scenery to every page. The camera games already have a reason for spatial motion. The portfolio needs readable product discovery; ASL needs lesson orientation; coaching needs trustworthy observations; the film room needs source-linked evidence.

## Exploration and decisions

[First-screen exploration board](first-screen-explorations.html) contains **27 low-fidelity structural studies**: three alternatives for the portfolio and each of the eight apps. These are hierarchy sketches, not 27 finished visual designs.

| Surface | Selected direction | Implemented result |
| --- | --- | --- |
| Portfolio | Product gallery | Immediate product-oriented headline; Play / Train / Understand viewer; three deeper case studies; searchable-by-category product index; direct launch, phone QR, and accessible disclosures. |
| Tennis | Courtside match card | Rival and primary action precede secondary progression; forest court palette; court diagram; native pass-and-play dialog. |
| Baseball | Ballpark scorecard | Three-inning premise, batting instructions, rival card, and ladder; navy / clay palette and diamond diagram. Its related arcade mechanics intentionally retain family resemblance to Tennis. |
| Slicer | Cut-paper arcade | Illustrated fruit, readable mode choices, mode-specific action, scrolling layout, and reduced-motion control. |
| Jiku Fitness | Camera-first training studio | Explicit camera setup before a request; body-position guide; useful no-camera exercise entry; recoverable denial; removal of a decorative boot delay. |
| Form | Coach's notebook | Clearly labelled example before setup, sport choice, back navigation, readable calibration; recorder stays unmounted behind onboarding. |
| ASL Hero | Lesson notebook | Next lesson and its signs first, ordered lesson collection, text-labelled navigation, immediate built-in content with a remote-load fallback. |
| Sports Analytics / Bio-Tactical Edge | Film room | Source footage → review candidates → human-reviewed report; honest empty state; bounded match loading and retry. Existing lab / Citadel access gates remain intact. |
| Orbitap | Orbital instrument | Named start action, readable input instructions, Space support, and explicit recovery when copying a challenge link fails. |

## Changes that go beyond appearance

- **Camera ownership:** Jiku no longer opens camera streams through competing mount effects or a permission prewarm. Requests are serialized. Late streams are stopped after navigation/unmount. Denial returns to a useful screen; regaining tab focus does not retry a denied camera. Actual device tracking still needs validation.
- **First-use performance:** Form loads seven secondary screens on demand and starts its pose engine only when Record mounts. The main application chunk fell from approximately **1,512 KB to 295 KB**, or **425 KB to 99 KB gzip**, in local Vite builds. This is a chunk comparison, not a claim about total transfer size or real-world startup time. Other shared chunks, including Firebase, remain material.
- **Sharing:** cancelling native sharing in Tennis, Baseball, or Slicer no longer triggers an unwanted download. Their share results distinguish shared, downloaded, cancelled, and failed. Orbitap offers a selectable link when clipboard access fails. Form opens shared-clip links without forcing first-time viewers through onboarding, then restores onboarding when they enter coaching.
- **Checkout integrity:** a missing production billing configuration uses an unavailable provider, not the development purchase stub. It cannot grant a simulated paid entitlement. Production startup does not trust a cached development Pro tier. Unconfigured checkout is disabled and labelled honestly; unsupported free-trial language was removed. Existing beta access policy remains unchanged.
- **Failure recovery:** Sports match loading has a ten-second bound, request cleanup, response-shape validation, and an explicit retry action. ASL has built-in lessons available before remote lesson retrieval completes. Portfolio contact-copy failures are surfaced.
- **Accessibility:** native dialog semantics, labelled controls, pressed/expanded states, restored focus, onboarding isolation, reduced-motion support, and narrow-screen layouts. A newly discovered reduced-motion hydration mismatch was fixed by hiding the scroll indicator with CSS instead of changing the server/client element tree.
- **Claims:** removed unsupported sub-millimeter positioning copy in Form. Updated privacy copy avoids a blanket assertion that all apps always keep all data on-device. Historical evidence dates and physical-validation limitations are not upgraded merely because the UI changed.

## Preview provenance

The portfolio's new WebP images come from these local development builds. They are labelled **Local design preview**. Public demo buttons still point to their existing deployments, which may show earlier interfaces. The film-room preview uses an empty-list test response, not fabricated match analytics. Historical case-study media remain available separately.

Screenshots and machine-readable results are generated under `.artifacts/design/`. Source scripts live in `scripts/design/`. The native compiler repair for ASL installed its exact existing Next.js compiler version locally; it was not a framework upgrade.

## Validation and its limits

The initial multi-project pass completed unit tests, production builds, and applicable lint/type checks. Follow-up checks cover the behavioral changes rather than relying on build success alone.

| Area | Evidence |
| --- | --- |
| Portfolio | Production build and lint; 19 accessibility checks covering seven routes, keyboard controls, QR modal, enlarged text, and reduced motion. |
| Responsive / integration | `npm run test:experiences`: all nine first screens at 320px, 390px, and 1440px; overflow, runtime errors, unexpected camera calls, filters, disclosures, modal focus, Form onboarding, Jiku denial/retry, and Sports failure/retry. Uses synthetic camera denial. |
| Arcade sharing | Four new tests in each of Tennis, Baseball, and Slicer: cancellation, completed native share, download fallback/URL release, and failure. |
| Existing suites | Tennis 40, Baseball 24, Slicer 9, Jiku 28, Sports 83, and Form 701 passing tests in the initial pass; Form reports six skipped tests. New share tests add four each to the first three counts. ASL's gesture, stress, server, and decision checks passed; see logs for their distinct counts. |
| Form lifecycle | Five existing end-to-end cases exercise navigation and two start/stop cycles in each of Side View, Court Cam, and AR Wall Target using a synthetic camera. |
| Performance | Lighthouse uses the existing repository budgets on the homepage, evidence page, and Baseball case study, with three runs per page. Final results are recorded below rather than inferred from bundle size. |

These checks do not establish physical-camera accuracy, Safari/iOS behavior, real payment transactions, backend operational reliability, or market demand. A synthetic camera verifies lifecycle behavior, not sport recognition. The Sports preview does not constitute an authenticated end-to-end backend acceptance run.

## Commercial path

Working assumption: preserve useful free access, with paid coaching or professional workflows only when billing and the underlying value are verifiable. No speculative prices, fake testimonials, fake activity, or compulsory social sharing were added.

| Product | Return / sharing opportunity | Appropriate paid hypothesis | Release evidence needed |
| --- | --- | --- | --- |
| Tennis / Baseball | Rival progression, same-day challenges, optional result clips, local pass-and-play | Cosmetic purchases or extra challenge packs that do not distort fair competition | Tracking acceptance on target phones; checkout/refund/restore verification before charging. |
| Slicer | Short repeatable modes and optional best-run clips | Cosmetic themes or challenge content | Gesture reliability, frame budget, accessible controls, storage recovery. |
| Orbitap | Deterministic daily course and friend challenge links | Optional skins | Replay bounds and integrity, touch/keyboard parity, abuse-resistant shared scores before competitive claims. |
| Jiku | Repeatable training rounds and progress users can understand | Structured programs or retained coaching history | Physical exercise evaluation, session recovery, provider-backed entitlement checks, privacy review of optional cloud features. |
| Form | A useful debrief and a concrete next drill | Coaching history, richer review, or club tools | Held-out footage accuracy, meaningful uncertainty, real billing lifecycle, a measurable reason to return. |
| ASL | Short lessons and clear next practice | Additional curriculum or guided practice | Qualified language review, signer diversity evaluation, clear limits of automated recognition. |
| Sports | Source-linked moments and reviewed reports | Paid pilot, per-match review, or team seats | Authenticated upload/job/review/export flow, tenant isolation, storage retention, consent, operating cost and reviewer effort. |
| Portfolio | Fast product discovery and inspectable evidence | Product-engineering enquiries and qualified pilot interest | Track launch → successful first use → return; clicks alone are not activation or revenue. |

Before expanding monetization, instrument a small funnel for each app: entry, meaningful start, successful completion, return, voluntary sharing, and verified purchase where available. Separate camera denial, model failure, and user cancellation from conversion drop-off. Use coarse events without raw camera frames or sensitive footage in analytics. Define success and sample size before an experiment; do not present an unmeasured uplift as fact.

## Remaining release requirements

1. Real-device acceptance on supported iOS Safari and Android Chrome: setup, denial, resume, repeated sessions, thermal load, and the existing recorded-motion gates. Validate each relevant activity, not just a common app shell.
2. Real billing configuration and sandbox purchase / cancellation / renewal / restore / account-switch verification. Keep the unavailable provider in place until configured. Do not enable charging just to remove a launch blocker.
3. Sports authenticated backend acceptance, authorization boundaries, upload limits, job failure/retry, and approved-report exports. Continue to distinguish human review from candidate detection.
4. Deploy only reviewed repository changes with their own release gates and rollback plan. These repositories contain earlier uncommitted work; this pass neither committed unrelated changes nor deployed them.
5. Measure first successful use and retention before describing any product as viral, validated, or profitable.

## Source locations

Portfolio: `/Users/ariswerdlow/Downloads/My Website`.

Companion repositories: `ARTennisGame`, `ARBaseballGame`, `AR Fruit Slicer`, `pickleball-app`, `arcade_game`, `wip/posture-app/assets/web-build`, `ASL/asl-system/asl-web`, and `Sports Analytics/frontend`, all under `/Users/ariswerdlow/Downloads`.

## Final verification record

Completed October 7, 2026:

- **33/33** cross-app responsive and interaction checks passed.
- **19/19** portfolio accessibility checks passed again after the final contrast changes.
- **4/4** focused portfolio checks passed after the final build.
- **5/5** Form end-to-end cases passed, including repeated capture in all three modes with a synthetic camera.
- **12/12** new sharing regression tests passed across the three camera arcade apps.
- All nine local production builds passed. Applicable lint/type checks passed; existing chunk-size warnings remain in the heavier apps.
- The existing Lighthouse budgets passed across nine runs. Three additional runs after fixing small-text contrast also passed:

| Portfolio route | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 97 | 100 | 100 | 100 |
| Evidence | 99 | 100 | 100 | 100 |
| Baseball case study | 99 | 100 | 100 | 100 |

These are local Chrome lab results, not production field measurements or a complete accessibility certification. The final three runs reported zero cumulative layout shift.

Machine-readable results: `.artifacts/design/final-verification.json`, `.artifacts/design/browser/results.json`, and `.artifacts/accessibility-gate.json`. Individual logs are under `.artifacts/design/validation/`; final Lighthouse reports are under `.artifacts/design/lighthouse-final/`.

Reproduction instructions: [VERIFY.md](VERIFY.md).

The approval service temporarily blocked two verification attempts because of account usage limits. Those attempts were retried successfully after the service became available; no verification remains blocked by that issue.
