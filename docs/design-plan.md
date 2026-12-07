# Design plan: "The Forge Report"

## Concept
The portal reads like an **inspection dossier from a forge**. IRONIX's tagline is "Forged in discipline" (R-20 hero eyebrow). Each section is a numbered *sheet* (`SHEET 01 / AUDIT`) on a faint engineering grid, with hairline rules, measurement ticks and monospace data labels, in the dark, bone-and-red palette of the IRONIX hero. Panels have sharp corners. There's no card soup and no gradient washes. Section labels use a sheet number in mono instead of an all-caps eyebrow.

## Tokens
| Name | Hex | Role |
|---|---|---|
| Forge | `#0A0A0A` | page background (IRONIX hero black) |
| Iron | `#161513` | raised surfaces, code panels |
| Bone | `#EFE8D8` | primary text, light panels (IRONIX hero cream) |
| Ash | `#8B867B` → used as `#A39E92` for text | secondary text (lifted for 4.5:1 contrast on Forge) |
| Keeper Red | `#D80E18` | severity / "critical", large display accents only (IRONIX hero red) |
| Keeper Green | `#0B5D3B` | "pass", prototype swatch (product colourway) |
| **Accent: Ember** | `#FFB224` | interactive focus, scanner beam, annotations, links. The heat of the forge. |

Maroon `#8A1A2E` and White are used only as product swatches in the prototype.

## Type
- **Anton** (display): sheet titles, big numerals, hero. It's the brand's own headline face (research.md §4), set tight and uppercase only where it's display.
- **Instrument Sans** (text/UI): body copy, controls, tables. Sentence case.
- Code and data labels use the system monospace stack (no third font download).

## Layout
- 12-column grid at 1440, 1 column at 375. The left gutter carries the sheet number and a vertical progress tick that fills on scroll (GSAP ScrollTrigger).
- Sections alternate dark (Forge) and **bone sheets** (inverted, like paper on the anvil) so the scroll has rhythm.
- Routes: `/` (portal), `/prototype` (full-screen Pack Builder, shareable state in the URL), `/report` (3-page print/PDF version of the SEO report).

## Signature moment: "Live Scan"
The hero shows the **real** screenshot of ironix.in captured on 2026-12-07 in a browser frame. A horizontal ember scan beam sweeps down it. As the beam passes each problem area, a pin drops and a callout line draws out to a finding: *H1 = "Black Friday Drop"*, *meta description renders `men&#39;s`*, *TBT 3,300 ms*, *hero image has no alt*. Each callout jumps to that audit item. With reduced motion, all pins show at once with no sweep.

## Motion rules
- Framer Motion for component state (drawer, palette, ring, layout); GSAP ScrollTrigger for scroll-linked progress and pinned reveals; Lenis for smooth scroll (off when `prefers-reduced-motion`).
- Durations 180–600 ms, ease `[0.2, 0.7, 0.1, 1]`. Nothing loops forever except the scan beam (paused off-screen and in reduced motion).
