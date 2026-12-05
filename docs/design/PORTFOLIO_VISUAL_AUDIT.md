# Portfolio visual audit

November 30, 2026

The November 30 Vercel portfolio release was the comparison. This revision went live on December 1, 2026. The [release record](PORTFOLIO_AND_AR_RELEASE.md#december-1-portfolio-release) identifies the production deployment and verification evidence.

## Media and hierarchy

| Surface | Finding | Revision |
| --- | --- | --- |
| Boxing and Baseball | A wide card used a zoomed crop from a portrait capture. It lost the scoreboard, controls, and much of the action. | Pair two full frames for each game. Boxing shows the slip cue and the counter. Baseball shows the pitch and contact. Each frame keeps its native proportions and has a caption. |
| ASL Hero | An illustration of a hand and book did not show the lesson. | Capture the app’s HELLO Sign Guide with its animated avatar, movement cue, and playback controls. The capture explains the guide. Fluent-signer recognition testing is still pending. |
| Product catalog | Six product illustrations stood in for the products. Several rows repeated their title, category, and status. | Show the actual Fitness plan, Baseball contact, Tennis court, Slicer mode picker, ASL guide, Form sample debrief, and Orbitap run. Put product requirements beside the launch action, with full-size captures and engineering details in the breakdown. |
| Case studies | The first image and generic evidence gallery often showed setup or an empty dashboard. | Lead with the interaction. Fitness shows Plan & history and Assessment. Baseball follows an at-bat through three frames. Bio-Tactical Edge shows its replay, heatmap, and telemetry. |
| Share images | The older graphics carried broad claims and gave little indication of the product. | Use the same captures in the homepage and case-study link previews. |

Baseball footage uses the existing scripted pose replay. Boxing uses Tap Mode. Tennis uses camera-free play, Form’s sample is labeled, and ASL shows the guide rendered by the app. The recording inputs were either scripted, camera-free, or already labeled fixtures. The portfolio changes are outside the deployed app code.

## Navigation, accessibility, and evidence

- Shortened the homepage path from the demo viewer to selected work and the product directory. Kept direct links, desktop phone QR codes, opt-in clips, project filters, and the résumé.
- Matched visible case-study link text to its accessible name, improved touch targets, preserved QR dialog focus restoration, and corrected the case-study section indicator.
- Moved decorative movement to CSS and sized catalog image requests to their displayed width. Videos load when activated.
- Added the documented Boxing startup measurements and updated verification copy to distinguish the iPhone-approved r23 checkpoint from the latest build. Clarified ASL Hero’s landmark processing and corrected the privacy page’s canonical URL. The sitemap gate checks dated URLs for all seven routes.

## Verification

- Production Next.js build passed. Repository lint reported zero errors and 11 existing sports-lab warnings.
- The release gate passed 26/26 against the local portfolio build and the linked Vercel apps. The accessibility gate passed 19/19.
- Chrome checks at 320, 390, 700, 768, 900, 1024, and 1440 pixels validated capture decoding and proportions, both clips, zero video requests before activation, keyboard focus, directory filters, case-study navigation, and all three galleries. The homepage passed reflow checks with 200% text size.
- The durable framing check passed at 390 and 1440 pixels. The portfolio and production Fitness browser checks passed at 320, 390, and 1440 pixels.
- One local mobile Lighthouse run scored 97 performance and 100 accessibility, best practices, and SEO. Largest Contentful Paint was 2.64 seconds. Cumulative layout shift was 0. JavaScript transfer was 176 KB, down from 223 KB in the first audit iteration.
- Physical iPhone acceptance of the current Boxing, Baseball, Tennis, and Slicer builds and fluent-signer camera testing for ASL remain open.

Screenshots and machine-readable outputs are under `.artifacts/portfolio-audit/`.
