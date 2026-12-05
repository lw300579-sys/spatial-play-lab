# Reproduce the local design checks

Build the portfolio and companion repositories before starting previews. Their source locations are listed in [the refinement report](ARTICLE_REFINEMENT_2026-10-07.md). This suite does not deploy apps, submit payments, upload match footage, or use a physical camera.

```sh
python3 scripts/design/start-previews.py
npm run test:experiences
PORTFOLIO_URL=http://127.0.0.1:3100 npm run test:accessibility
```

The launcher binds only to loopback and reuses occupied ports. Verify that reused previews serve the desired build. Set `APPS_WORKSPACE` if companion repositories live somewhere else. Logs and the PIDs of newly started services are under `.artifacts/design/servers/`.

The experience suite checks 320px, 390px, and 1440px layouts with reduced motion enabled. It substitutes a denied camera implementation and a controlled response for the Sports retry case. It does not exercise real tracking or the live Sports backend. A focused rerun is available with `EXPERIENCE_MATCH='Jiku' npm run test:experiences`; focused reports have separate names.

Screenshots and JSON results are written to `.artifacts/design/browser/`. After reviewing them, `node scripts/design/refresh-previews.mjs` compresses the eight development screenshots into WebP assets. These are explicitly labelled development previews in the portfolio. Run the complete suite first: the Sports empty-state image comes from the retry test's empty-list fixture.

For Form's existing recording lifecycle tests, run `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` in its repository when using installed Chrome, or omit the variable when Playwright's Chromium is installed. Its fixture uses a synthetic camera.

Run Lighthouse with the repository's existing budget configuration against the intended local port. Do not weaken thresholds to accommodate a failure; investigate individual audits and keep cold-start versus repeated-run measurements separate.
