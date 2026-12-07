# IRONIX Round 02: Submission portal (Tejas)

A single Next.js site that holds the whole IRONIX Web Development assessment (Round 02):

- **Part 1, SEO and AI search.** An audit of the live store ironix.in: top 5 issues with URLs and evidence, a Shopify plan by impact/effort, three AI-discovery steps, and a Product JSON-LD Liquid snippet with verification steps. There is also a 3-page printable report (`/report`, `public/ironix-seo-report.pdf`).
- **Part 2, custom feature.** Two proposals and a working prototype, the **Keeper Pack Builder** (`/prototype`), built on IRONIX's real catalogue. It includes the Shopify integration plan and its limits.

Every audit claim is traced to an evidence ID in [`docs/research.md`](docs/research.md) (observed 7 Dec 2026). Anything not observed is labelled *Assumption*.

**Links**
- Live demo: https://ironix-web-assessment.vercel.app
- Prototype: https://ironix-web-assessment.vercel.app/prototype
- SEO report (PDF, 3 pages): https://ironix-web-assessment.vercel.app/ironix-seo-report.pdf
- Walkthrough video: https://ironix-web-assessment.vercel.app/ironix-walkthrough.mp4

| Route | What |
|---|---|
| `/` | The portal: live scan hero → audit explorer → draggable impact/effort matrix → roadmap → AI discovery → proof (Liquid + live JSON-LD generator) → proposals → prototype → integration → submission centre. Press **Ctrl/⌘ K** for the command palette, or click **Guided tour**. |
| `/prototype` | The Pack Builder full-screen. State lives in the URL, so a link like `/prototype?c=green.maroon&s=L` is shareable. |
| `/report` | The SEO report as three A4 pages (print or download the PDF) |

## Setup

Requires Node 18.17+ (tested on Node 22).

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

### Environment variables (optional)

The submission centre shows "pending" for any link that isn't set. Set these in Vercel (Project → Settings → Environment Variables) and redeploy:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The deployed URL, e.g. `https://your-project.vercel.app` (also used for the canonical URL and sitemap) |
| `NEXT_PUBLIC_REPO_URL` | The GitHub repository URL |
| `NEXT_PUBLIC_VIDEO_URL` | The walkthrough video link (Loom, YouTube unlisted or Drive) |

No other secrets are needed. All data is local JSON, and nothing is sent to ironix.in.

## Checks

| Command | What it does |
|---|---|
| `npm run check` | `tsc` + ESLint + Vitest + fact check |
| `npm test` | Unit tests: pack resolution, fit finder, share-URL sanitising, and **rendering both Liquid files with a Liquid engine** to prove they output valid JSON |
| `npm run test:e2e` | Playwright on desktop 1440 + Pixel 7. Covers every route, every interactive control, prototype edge cases, axe (no serious or critical issues), reduced motion, keyboard-only use, and zero console errors. Needs a server on :3100 (`npx next start -p 3100`) |
| `npm run factcheck` | Fails if an evidence ID cited in `src/` is missing from `docs/research.md`, or if a number in a finding can't be found there |
| `npm run shots` | Screenshots of every route at 375 / 768 / 1440, plus horizontal-overflow and console-error checks |
| `npm run lighthouse` | Lighthouse mobile + desktop on every route (uses Playwright's Chromium) |
| `npm run pdf` | Re-renders `public/ironix-seo-report.pdf` from `/report` and fails unless it is exactly 3 pages with nothing clipped |
| `npm run docs` | Regenerates `docs/seo-report.md` and `docs/walkthrough.md` from the same data the site renders |

Results at the final iteration are in [`docs/iteration-log.md`](docs/iteration-log.md).

## Structure

```
src/
  app/                 page.tsx (portal), prototype/, report/, robots.ts, sitemap.ts
  components/
    sections/          one file per portal sheet (Hero, AuditExplorer, Matrix, …)
    prototype/         PackBuilder, FitFinder, CartDrawer, Tank, MatchRing
    Tour.tsx           guided tour (also the walkthrough script)
    CommandPalette.tsx Ctrl/⌘ K
  data/                audit.json, plan.json, catalog.json (real prices/handles, sample stock), tour.ts, submission.ts
  lib/
    pack.ts            pure prototype logic: resolvePack, recommendSize, share-URL encode/decode
    cart.ts            Zustand cart, persisted, and safe against corrupted storage
    jsonld.ts          JSON-LD builder + validator, the Liquid snippet, verify steps
    integration.ts     Shopify section Liquid + Ajax Cart code shown in the portal
docs/
  research.md          evidence log (R-01 … R-45) with URLs, observed 7 Dec 2026
  raw/                 saved HTML, robots/sitemaps/llms.txt, Lighthouse JSON
  design-plan.md       concept, tokens, type, signature moment
  seo-report.md        the 3-page report as markdown
  walkthrough.md       3–5 min video script, timed
  iteration-log.md     build → check → score → fix loop
tests/unit, tests/e2e  Vitest and Playwright specs
scripts/               research, screenshot, Lighthouse, fact-check, PDF and docs tooling
```

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion (LazyMotion), GSAP ScrollTrigger + Lenis (loaded only on the first scroll), Zustand.

## The prototype: Keeper Pack Builder

IRONIX sells one tank in four colours: 4 singles, 10 two-packs and 4 trios, each a separate product (R-02, R-08). Shoppers have to find the right bundle page themselves. The Pack Builder lets them pick colours and a size, then resolves the choice to the real product handle and price tier (₹1,249 / ₹1,799 / ₹2,549).

Edge cases handled (each one has an e2e test):

- **No such product.** Three Blacks, or any repeated-colour trio, has no product (all 4 trios are mixed colours). The builder explains why and offers the closest real trio, or an exact-colour split, with prices.
- **Out of stock.** A sold-out size is marked. The builder suggests in-stock sizes and alternatives.
- **Quantity limits.** Max 5 per line, or less when sample stock is lower. Both the stepper and the typed input clamp to the limit.
- **Invalid input.** The fit finder rejects letters, blanks and implausible chest sizes, and gives a unit hint (in/cm).
- **Empty cart.** The drawer shows a dedicated empty state.
- **Refresh persistence.** The cart lives in localStorage. Corrupted or tampered entries are dropped safely.
- **Shareable URL.** Bad parameters are sanitised, and a notice says what was cleaned.

Stock levels are **sample data**. Prices, handles, the size chart and the fit note come from ironix.in.

### Shopify integration (summary)

The production version is a theme section (`sections/pack-builder.liquid`). Liquid renders a JSON data island of the combo collection, with each product's colours stored in a `custom.pack_colors` metafield. Variants expose availability, not inventory counts. The same `resolvePack` logic runs client-side and adds through the **Ajax Cart API** (`POST /cart/add.js` with `sections` for the cart drawer re-render). Limits are listed in the portal. For example, combo inventory is tracked separately from singles, and true mix-and-match pricing would need a Cart Transform function, which depends on the plan. Both are flagged for verification.

## Deploy (Vercel)

1. Push this folder to a new GitHub repository.
2. In Vercel, **Add New → Project → Import** the repository. The framework is detected as Next.js and no settings are needed.
3. After the first deploy, add the three `NEXT_PUBLIC_*` variables above and redeploy.

## Tools used

An AI coding assistant, Playwright, Lighthouse and axe-core. All research, decisions and code were reviewed by me.
