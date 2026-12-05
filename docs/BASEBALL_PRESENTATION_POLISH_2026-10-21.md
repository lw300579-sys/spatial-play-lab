# Baseball presentation polish — October 21, 2026

The user explicitly approved `baseball-fluent-2026-10-21-r1`: “MUCH better. remember this. keep refining and improving but this is solid now”. It remains the preferred phone baseline at https://ar-baseball-2f7c8as0k-nms-projects-e9ba3578.vercel.app/. Approval, recording identity, independent frozen source/dependencies, exact dist and portable recovery archive are recorded in `sports-lab/baseball-preferred-baseline.json`. The source and dist were restored from the portable archive and hash verified.

The separate presentation candidate is https://ar-baseball-lxlwmi0dj-nms-projects-e9ba3578.vercel.app/ (`dpl_7A7UxQWcySShHceNfowEg6rDkGPa`). It keeps result captions clear of rival dialogue, the scoreboard and camera inset; removes the duplicate perfect-contact caption on notable hits; labels resolved flight distance correctly; and keeps the resting scoreboard readable.

Only four UI components changed. The controller, bat presentation, tracking, camera scheduling, swing/contact logic, pitch timing, scoring, physics, dependencies, tests and configuration are byte identical to the approved source. The gameplay component's diff is constrained to the three planned presentation edits. No tracking or feel change is claimed.

Validation: 181 tests and the production build pass. Lint has zero errors and 11 inherited warnings; the inherited bundle-size warning remains. Compiled browser comparisons reproduce the caption/layout issues in the approved parent and verify the candidate fixes them at a 390×680 viewport, alongside genuine measured swing crossings, held partial/full swings, warm-up graduation, Help and repeated contact. All 14 public files are verified anonymously (HTML permits only Vercel's known feedback-script injection). Nine earlier public pages, including the approved preview, production aliases and preferred boxing preview, are unchanged. The HTTPS camera smoke test automatically calibrates recorded human pixels through the actual model and controller with native frame callbacks suppressed and sustained fresh tracking. This is browser engineering evidence, not new physical iPhone acceptance.

Source SHA-256: `262230b435c61ff4ff28ae26b0aea3723ceb650e6a18e4e1aafe705b3dcf8b05`.

Dist SHA-256: `ec1a09e01385481dd14d36ec59ee75d863aa43e836c02e2d19126cf7eca892fc`.

Checkpoint, patch, restored source/dist and scoped evidence: `.artifacts/sports-lab/baseball-polish-2026-10-21/checkpoint.json`. The new candidate awaits phone play. It does not supersede the approved preferred baseline or promote production; the October 15 three-sport minimum remains unchanged.
