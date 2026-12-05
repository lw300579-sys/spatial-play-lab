# Design System — Ari Swerdlow Portfolio

**Direction:** Precision Sport-Science / Editorial Hardware  
**Mode:** Experience & Read — let the real camera products and physical-input evidence lead; keep every interface surface calm, legible, and free of decorative noise.

---

## 1. Visual Principles

1. **One Cohesive World Across All Routes:** `/`, `/work/[slug]`, `/evidence`, `/resume`, `/privacy`, and error/404 states share the exact same mineral paper ground, obsidian-pine ink, court forest-green primary action, and hairline structural grid. Never mix legacy neo-brutalist `border-2` stickers or hard offset shadows with editorial surfaces.
2. **Real Product Evidence First:** Product frames show authentic captures and real iPhone camera-in-frame footage at legible scale with tight concentric bezels. Never bury a portrait phone screenshot inside 65%+ empty dark matte.
3. **Optical Polish Over Decoration:** Every image uses concentric radii (`outer = inner + padding`) and pure-achromatic hairlines (`oklch(0 0 0 / 0.1)` light, `oklch(1 0 0 / 0.12)` dark) rather than tinted borders or heavy drop shadows.
4. **Calibrated, Honest Motion:** UI transitions stay under `300ms` with exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`), never `ease-in`, never `transition: all`, never `scale(0)` entrances, and never `bounce` easing. Every animated state also has an unambiguous static indicator, and `prefers-reduced-motion: reduce` disables motion cleanly.
5. **Honest Boundaries:** Engineering proof (test counts, replay timings, seeded simulations) is always paired with its date, method, and open physical-device gaps.

---

## 2. Design Tokens (`src/app/globals.css`)

| Role | Token | Hex / Value | Usage |
| --- | --- | --- | --- |
| Primary Ground | `--paper` | `#f6f7f5` | Page canvas, sticky header backdrop |
| Recessed Surface | `--paper-recessed` | `#edf1ed` | Alternating editorial bands, filter rails, secondary pills |
| Elevated Surface | `--surface-raised` | `#ffffff` | Cards, breakdown panels, evidence tables, dialogs |
| Dark Optical Stage | `--stage` | `#101d17` | Video bezel, capture showcase background, dark walkthroughs |
| Dark Stage Elevated | `--stage-raised` | `#172921` | Interactive sub-panels inside dark stages |
| Primary Ink | `--ink` | `#13221b` | Headings, body copy, strong labels |
| Secondary Ink | `--ink-muted` | `#4a5d53` | Explanatory prose, captions, metadata (≥ 4.5:1 on paper) |
| Subtle Ink | `--ink-subtle` | `#5d7066` | Hairline labels and auxiliary metadata |
| Hairline Border | `--rule` | `#cad4cd` | Section dividers, table rules, card borders (`1px`) |
| Strong Rule | `--rule-strong` | `#9eb0a5` | Active input borders, focusable outlines |
| Primary Action | `--forest` | `#1e4d3a` | Primary buttons, active tab/filter state, primary links |
| Primary Action Hover | `--forest-hover` | `#143829` | Hover/active state for primary controls |
| Dark-Stage Signal | `--volt` | `#c8f06a` | Active chapter/telemetry highlight **strictly on dark stages** |
| Caution / Limitation | `--terracotta` | `#b73d2b` | Live-recording cues, honest limitations, degraded/error states only |

### Deprecated Legacy Tokens (Forbidden)
- Do **not** use `.sticker`, `.sticker-sm`, `.sticker-lg`, `.sticker-cobalt`, `.sticker-coral`, `.sticker-ochre`, `.sticker-lawn`, `.grain-overlay`, or `.section-tape`.
- Do **not** use cobalt `#1e3a8a` or ochre `#eab308` as competing CTA accents on editorial surfaces.

---

## 3. Typography & Rhythm

- **Sans / Display:** `Plus Jakarta Sans` (self-hosted variable `.woff2` via `next/font/local`, `--font-sans`).
- **Mono / Telemetry:** `JetBrains Mono` (self-hosted variable `.woff2` via `next/font/local`, `--font-mono`).
- **Heading Discipline:**
  - `h1` clamp `clamp(2.55rem, 5.4vw, 4.75rem)`, `line-height: 0.99`, `letter-spacing: -0.035em` (never tighter than `-0.04em`), `text-wrap: balance`.
  - Section `h2` clamp `clamp(1.85rem, 3.6vw, 2.85rem)`, `letter-spacing: -0.03em`, `text-wrap: balance`.
  - Body prose `1rem` (`16px`), `line-height: 1.65`, measure `45–68ch`, `text-wrap: pretty`.
- **Numeric Precision:** Apply `font-variant-numeric: tabular-nums` to video timestamps, chapter cues, benchmark values, filter counts, and interactive telemetry readouts.

---

## 4. Layout, Media Framing, & Components

- **Container:** `width: min(100%, 75rem)` (`1200px`), `padding-inline: clamp(1rem, 3vw, 1.5rem)`.
- **Concentric Radii:** Outer cards/stages `12px` (`0.75rem`), nested media bezels `8px` (`0.5rem`), inner captures/buttons `6px` (`0.375rem`).
- **Media Bezels:**
  - Portrait phone captures (`390×844` / `540×890`) sit inside fitted portrait-proportioned hardware stages so the capture fills ≥ 75% of the dark frame and HUD text stays legible.
  - Product breakdowns expand full-width **below** the card header split (`align-self: start` on grid items) so expanding details never creates vertical column voids.
- **Interactive Controls & Touch Targets:** Minimum `44×44px` hit targets on all buttons and navigation links; `:active` press scale `0.97` (`120ms var(--ease-out)`).
- **Modals:** Native `<dialog>` with `showModal()`, light-dismiss backdrop click, top-right `×` close button, `@starting-style` entrance (`scale(0.96)` → `scale(1)` + opacity), and focus restoration to trigger.

---

## 5. Motion & View Transitions

- `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`
- `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`
- UI transitions: `150ms–220ms` on explicit properties (`transform`, `opacity`, `background-color`, `border-color`, `color`).
- Route transitions: Progressive Next.js `<ViewTransition>` + CSS `::view-transition` with anchored `site-header` and `pointer-events: none` overlay.
- Reduced motion: `@media (prefers-reduced-motion: reduce)` forces instant swaps and zero scroll/view-transition motion.

---

## 6. Automated Gate Invariants (Must Never Break)

1. **Skip link:** First focusable link targets `#flagships`.
2. **Disclosure (`accessibility-gate.mjs`):** First `button[aria-expanded]` toggles `true` on click and `false` on `Enter` without moving focus away.
3. **QR Modal (`accessibility-gate.mjs`):** Desktop catalog exposes a button named `"Open phone QR"` opening `[role="dialog"]` (native `<dialog>`), focusing inside, closing on `Escape`, restoring focus to trigger, and leaving `document.body.style.overflow === ""`.
4. **Semantics & Reflow:** Every route has exactly 1 `<main>`, 1 `<h1>`, zero skipped heading levels, zero duplicate IDs, `alt` on every image, `rel="noopener"` on `_blank` links, and ≤ 1px horizontal overflow at `390px`, `1440px`, and `200%` text size on `/evidence`.
5. **Release Gate (`release-gate.mjs`):**
   - `/work/jiku` contains `"Jiku Fitness"` and `"Camera data"` and a `table tbody tr` with ≥ 3 rows.
   - `/404` contains `"This route left the frame"`.
   - `/evidence` contains `"Proof, gaps"`.
   - Zero `/gameplay/*.mp4` requests occur before user activation in the Hero viewer.
   - CSP allows `'self'` scripts/fonts only (no third-party CDN fonts or scripts).
