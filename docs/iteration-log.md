# Iteration log

Each loop: research (iteration 1 only) → design → build → automated checks → harsh score → fix and escalate.
Check tooling: `tsc`, `next lint`, `next build`, Vitest (`tests/unit`), Playwright + axe (`tests/e2e`, desktop 1440 and Pixel 7), `scripts/shots.mjs` (375/768/1440 + overflow + console), `scripts/lighthouse.sh`, `scripts/factcheck.mjs`, `scripts/export-pdf.mjs`.

---

## Iteration 1: research and first full build

**Research.** I fetched ironix.in with curl until Shopify rate-limited (429) and then challenged (403) it, then switched to real Chromium via Playwright. I read 16 pages and 11 files, saved rendered DOM, screenshots and two Lighthouse runs, and wrote everything to `docs/research.md` with 36 evidence IDs. Key finds: a double-escaped meta description (`men&#39;s`), the homepage H1 still reading "Black Friday Drop", collections without an H1, a ProductGroup missing merchant fields, mobile TBT of 3.3 to 4.0 s, a generic llms.txt, and a blog with 0 articles. Feature inputs: 18 combo products, a "size up by one" fit note, and a 48-hour exchange window.

**Build.** All slices: live-scan hero, audit explorer, impact/effort matrix (drag + keyboard) that re-ranks the roadmap, AI-discovery comparison with before/after sliders, code viewer, JSON-LD generator with live validation and preview, proposals, Pack Builder in a device frame (+ `/prototype`), integration docs, submission centre, a 3-page `/report` with PDF export, and a Ctrl+K command palette.

**Checks and fixes**
| Check | First result | Fix | Final |
|---|---|---|---|
| tsc / eslint / build | `/report` prerender crash (server page imported a client module); 5 unescaped-quote lint errors | Moved `quadrant/score` to `lib/priority.ts`; typographic apostrophes | 0 errors |
| Overflow at 375 | Home 1165 px wide, report 438 px | `.grid > * { min-width: 0 }`; report scrolls on small screens | 375 = 375 everywhere |
| Console errors | 0 on all routes and widths | – | 0 |
| Playwright e2e | 14/38 failed | Test selectors (2 tabpanels / 2 comboboxes on page); `aria-disabled` swatches need force-click | 38/38 |
| axe serious/critical | contrast (roadmap numerals, selected matrix dot), label-content-name-mismatch ×8, scrollable-region-focusable ×4 | Lifted numeral contrast, white-on-red dot, visible text now part of accessible names, focusable scroll regions | 0 |
| Lighthouse home mobile | Perf 72 (TBT 2,020 ms) | Hero scan no longer setStates per frame; beam animates transform not `top`; code lines via CSS counters; `content-visibility` on sheets; Suspense per sheet; Lenis + ScrollTrigger start on first scroll intent; IO-driven title reveals; lazy command palette; Framer `LazyMotion`; WebP only | 89 / 77 / 92 / 91 (4 runs) |
| Report PDF | Code columns clipped on page 3 | `pre-wrap` in print columns | exactly 3 pages, 0 px overflow |
| Fact check | "about 4.4 MB" untraced | exact KiB values | 0 problems |
| Manual honesty pass | two overreaching claims (timer "for Black Friday", "duplicate" pixels) | rephrased as observed and unverified | – |

**Extra proof.** Both Liquid files are rendered with `liquidjs` + mocked Shopify filters in `tests/unit/liquid.test.ts`, and the output parses as valid JSON-LD. That surfaced the SKU fallback emitting a number, so it now emits a string.

**Score (1 to 10, harsh)**
| Category | Score | Why |
|---|---|---|
| Distinctiveness | 7 | The forge dossier and live scan are original, but every sheet title uses the same two-tone "X. Y." formula |
| Polish | 7 | Matrix dots crowd at 375; the before/after overlay jumbles text mid-slide |
| Motion quality | 6 | One signature moment; scroll motion became thin once GSAP was deferred for performance |
| Feature wow-factor | 7 | Scanner, draggable matrix and live generator are good; nothing yet narrates the demo |
| Clarity of audit | 8 | Ranked, cited, URL-linked, with Shopify paths |
| Prototype robustness | 8 | 7 edge cases with e2e tests and persistence hardening |
| Accuracy / honesty | 9 | Every number traced; assumptions listed |
| Performance | 7 | Desktop 100; home mobile ~90 median, noisy on this machine |
| **Total** | **59/80** | Below 68 → loop |

**Next:** rework motion (6) and polish/distinctiveness (7). Add one wow feature: a guided tour that doubles as the walkthrough script.

---

## Iteration 2: motion, polish, guided tour

**Reworked the two lowest scores**
- *Motion (6):* giant outlined sheet numerals with GSAP scroll parallax, ruler ticks that draw in, the hero screenshot receding on scroll, a spring-sliding price-tier highlight, and an animated spotlight for the tour. All transform-only and all off under reduced motion. GSAP + Lenis (~120 KB) now load only on the first scroll intent, instead of being evaluated at page load.
- *Polish (7):* the before/after **wipe slider garbled text at the seam**, so I replaced it with side-by-side states on tablet/desktop and an animated Today/After toggle on phones. Matrix dots in a shared cell overlapped at 375 (the offsets were % of the width), so they are now a fixed pixel radius. The rotated "Impact" axis label covered tick 3. /prototype had an `h3` straight after the `h1` (Lighthouse heading-order), so the level now depends on context. Numerals are drawn only once their sheet is in view.

**New wow feature: guided tour.** A 9-step spotlight tour (button in the hero, Ctrl+K "tour", or `/?tour=1`). It supports keyboard ←/→/Esc and has a toggleable presenter script per step with timings (≈4:40). The same data generates `docs/walkthrough.md`, so the video script can't drift from the site.

**Docs.** `scripts/gen-docs.cjs` generates `docs/seo-report.md` from the same JSON/TS the portal and `/report` render. README rewritten. New npm scripts: `check`, `test:e2e`, `factcheck`, `pdf`, `docs`, `shots`, `lighthouse`.

**Checks**
| Check | Result |
|---|---|
| tsc / eslint / build | 0 errors |
| Vitest | 18/18 (pack logic + both Liquid files rendered and parsed) |
| Playwright e2e + axe | 41 passed (1 phone-only test skipped on desktop by design); repeat-each=4 stable. Fixed two test races: shortcut before hydration, and a retry that toggled the palette shut |
| Overflow / console errors at 375/768/1440 | 0 / 0 on all routes |
| PDF | exactly 3 pages, 0 px clipped |
| Fact check | 0 untraced IDs or numbers |
| Lighthouse | /prototype and /report: 96–100 in all categories, mobile and desktop. Home desktop: 90–100. Home mobile: a11y/bp/seo 100; **performance between 69 and 99 on identical code**. See below |

**Home mobile performance, stated honestly.** Over the last 6 runs on unchanged code, TBT ranged from 140 ms to 4,990 ms, and Lighthouse's own CPU benchmark index varied 1,340–1,630. The swing is one "Unattributable" style/layout task, which Lighthouse's simulated throttling multiplies by 4×, while the laptop was also running other apps. Earlier quiet-machine medians were 90 (iteration 1) and 93 (after deferring GSAP). I can't call ≥ 90 verified on this machine. Re-measure with PageSpeed Insights on the Vercel deploy.

**Score (harsh)**
| Category | Score | Why |
|---|---|---|
| Distinctiveness | 8 | Forge dossier, live scan and sheet numerals feel specific to IRONIX; the title formula still repeats |
| Polish | 8 | The known flaws are fixed; there are still dense spots on 375 (long tables scroll sideways) |
| Motion quality | 8 | Layered and purposeful now, but most scroll motion only starts after the first scroll |
| Feature wow-factor | 8 | The tour, draggable matrix and live generator together carry the demo |
| Clarity of audit | 8 | Ranked, cited, with Shopify paths; still dense on mobile |
| Prototype robustness | 9 | 7 edge cases, each e2e-tested on desktop and phone, with corrupted-storage handling |
| Accuracy / honesty | 9 | Every number traced; unverifiable claims labelled |
| Performance | 7 | Excellent everywhere except a home-mobile score that can't be verified on this machine |
| **Total** | **65/80** | 3 short of the 68 target. Loop stopped here at the user's request to finish |
