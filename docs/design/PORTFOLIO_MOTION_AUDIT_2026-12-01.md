# Portfolio motion and usability audit

December 1, 2026

The comparison is the December 1 [production portfolio](https://ari-swerdlow.vercel.app/) and its published site assets. The revised portfolio went live on December 1, 2026. The [release record](PORTFOLIO_AND_AR_RELEASE.md#december-1-iphone-boxing-clip-release) identifies the published version.

## Boxing replay

The live 1.60-second Boxing clip starts at the slip and uses Tap Mode. The live Baseball clip runs 5.83 seconds and uses scripted camera input. Boxing therefore shows an exchange result while leaving out the wrist-driven input that the case study describes.

The portfolio uses seconds 1.9–8.9 of the supplied iPhone recording. The continuous excerpt retains the player’s camera view, the gloves and the score. The crop removes only the phone and browser chrome. The export is a silent H.264 MP4.

The clip shows a first punch registering for 163 points, the slip cue, two counters, and the knockdown. The homepage, selected work, Boxing case study, and share previews use frames from the same recording.

## Portfolio findings and changes

| Area | Finding | Candidate change |
| --- | --- | --- |
| Replay usability | The portrait video stayed the size of a thumbnail and the control did not indicate duration. | Add duration, chapter jumps, and a full-size video link. Keep playback opt-in and return focus to Watch clip on close. |
| Project switching | Match analysis collapsed the featured viewer, and the two portrait clips used different display frames. | Give both portraits the same proportions, reserve the viewer height, shorten the case-study action, and make the analysis still available full-size. |
| Case-study hierarchy | The Jiku Boxing card led to a Jiku Fitness title. On a phone, the demo followed introductory copy, links, and verification text. | Title the case study Jiku Boxing, keep the Fitness handoff, and bring the replay higher. |
| Engineering proof | Each case displayed its measurements as cards and again as a wide table. On small screens, test dates and methods could sit off-screen. | Show one dated evidence layout per viewport, using readable cards on phones and a table on larger screens. |
| Demo discovery | The No camera filter returned Orbitap alone. | Show the camera-free play supported by Boxing, Baseball, Tennis, Slicer, and Orbitap. Keep the alternate controls visible in the relevant project rows. |
| First-load work | The homepage started an app availability request during the first view. The phone QR controls relied on device detection after hydration. | Start availability checks near the product directory. Use CSS to show catalog QR controls on wide screens with a fine pointer. |

## Highest-value work still open

1. **Bio-Tactical Edge:** Publish one permission-cleared rally with the source frame, synchronized 3D view, and a tactical conclusion tied to a timestamp. The current screenshots demonstrate the interface. A source-linked example would let a reader test the principal claim.
2. **Physical product evidence:** The current sports build acceptance and the fluent-signer ASL check are still the largest credibility gaps. One representative device session per flagship could establish what the public demos feel like beyond the controlled replays.
3. **Portfolio usability:** The browser gates check mechanics, accessibility, and layout. There is no observed first-visit evidence for whether visitors can find the right demo or explain the design decision after seeing it.

Production evidence and game checkpoints are linked in the [release record](PORTFOLIO_AND_AR_RELEASE.md). This audit scoped changes to the portfolio.

## Verification

- The production Next.js build passed. Lint reported zero errors and 11 existing sports-lab warnings.
- The Chrome comparison rebuilt the exact published portfolio source locally. At tested widths of 320, 390, 768, and 1440 pixels, the candidate kept all three hero views the same height. The prior viewer varied by as much as 142 pixels. At 390 pixels the Boxing replay starts 308 pixels earlier, and the case-study evidence section is 543 pixels shorter.
- Chrome decoded both clips on activation and made zero video requests beforehand. Chapter seeking, the full-size link, close-and-return focus, and the camera-free catalog filter passed. The portfolio and exact released Fitness snapshot passed at 320, 390, and 1440 pixels.
- The accessibility gate passed 19/19. All 16 portfolio route, asset, and API release checks passed. The linked public app browser checks timed out or failed to finish loading in two runs, so the combined release gate is incomplete for this audit.

The replay, side-by-side viewport measurements, public-safe filmstrip, and browser screenshots are recorded under `.artifacts/portfolio-motion-audit/`. Production clip verification is recorded under `.artifacts/portfolio-phone-clip/production-2026-12-01/`.
