<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:approved-sports-baseline -->

Before working on the three camera sports games or their deployment links, read `sports-lab/APPROVED_BASELINE.md`. The user explicitly approved all three games on October 15, 2026 and instructed that they must not regress. The current approved sources, exact production builds, dependencies and deployment IDs are frozen and the default sports-lab comparison baseline points there. Preserve that gameplay quality; do not deploy older sources or roll back below it without the user explicitly requesting that.

For boxing, also read `sports-lab/BOXING_PREFERRED_BASELINE.md`. On November 30, 2026, the user called r23 the best boxing had ever been and set it as the new standard. Start future boxing changes from its frozen source and compare the exact phone preview before replacing it. Preserve independent, continuous glove tracking through guard, lowering, punches, and recall, as well as the planar contact and dodge-to-counter rhythm.

<!-- END:approved-sports-baseline -->

<!-- BEGIN:design-system -->

Before editing portfolio UI, styles, or routes, read `DESIGN.md`. All portfolio surfaces share the single Precision Sport-Science / Editorial Hardware visual language (mineral paper, obsidian-pine ink, court forest green primary, court-volt signal on dark stages, and restrained terracotta strictly for recording/limitation/degraded cues). Do not reintroduce legacy sticker/neo-brutalist border-2 or competing color tokens, and preserve all gate invariants documented in `DESIGN.md`.

Workspace design-engineering skills are installed under `.agents/skills/` (`emil-design-eng`, `make-interfaces-feel-better`, and `impeccable`) alongside `modern-web-guidance` and `npx -y impeccable@latest detect`.

<!-- END:design-system -->
