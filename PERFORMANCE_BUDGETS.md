# Performance budgets

Updated: 2026-10-01

These are release limits, not aspirational dashboard numbers. A regression fails CI.

## Field Core Web Vitals

Measured at the 75th percentile by the privacy-bounded `/api/vitals` intake:

| Metric | Good budget |
| --- | ---: |
| LCP | <= 2,500 ms |
| INP | <= 200 ms |
| CLS | <= 0.10 |

The endpoint records metric name, value, rating, navigation type, and path only. It does not accept user identifiers or camera data.

## Lighthouse release gate

The repeatable lab gate runs three mobile-throttled samples on `/`, `/evidence`, and `/work/ar-baseball` and evaluates the median:

| Check | CI budget |
| --- | ---: |
| Performance | >= 0.90 |
| Accessibility | >= 0.95 |
| Best practices | >= 0.95 |
| SEO | >= 0.95 |
| FCP | <= 1,800 ms |
| LCP | <= 2,800 ms |
| TTI | <= 3,500 ms |
| TBT | <= 200 ms |
| CLS | <= 0.10 |

The 2,800 ms Lighthouse ceiling is a lab guardrail, not a redefinition of the Core Web Vitals “good” threshold. Field LCP remains 2,500 ms. The 300 ms allowance covers Lighthouse's simulated mobile calibration while the category score and the other timing limits remain strict.

## Transfer and request budgets

Per route:

| Resource | Maximum |
| --- | ---: |
| JavaScript | 420 KiB / 18 requests |
| CSS | 90 KiB / 5 requests |
| Images | 1,200 KiB |
| Fonts | 260 KiB / 8 requests |
| Total | 2,200 KiB |
| Third-party requests | 2 |

The portfolio now uses system font stacks, so the font allowance protects future changes rather than authorizing new blocking font downloads.
