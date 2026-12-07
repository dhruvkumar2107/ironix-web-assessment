# Research log: ironix.in audit evidence

**Observed:** 2026-12-07 (IST), by Tejas.
**Method:** raw HTML via `curl`; rendered DOM, screenshots and timings via Playwright (headless Chromium 1440×900, en-IN); Lighthouse 13 (mobile emulation, default throttling, **one lab run per URL from a single machine**). Raw artefacts are in `docs/raw/`. The script that extracts the signals is `scripts/seo_analyze.py`.

> Rule for this repo: every claim in the portal or the SEO report maps to an ID below (R-xx). Anything not observed here is labelled **Assumption**. I have **no access** to Search Console, GA4, Shopify Admin, sales data, rankings or field (CrUX) data.

---

## 0. Store shape

| ID | Observation | Evidence |
|---|---|---|
| R-01 | Platform: Shopify. Theme `Ritual` v4.1.1, live theme named `OG - Copy` (id 169330344075). | `Shopify.theme` object in https://ironix.in/ source |
| R-02 | Catalogue = **one product line**, "The Keeper" 2×2 rib tank in 4 colours (Black, White, Green, Maroon), sizes S–XL. 18 product URLs in total: 4 singles, 10 two-pack combos, 4 three-pack trios. | https://ironix.in/sitemap_products_1.xml?from=8325473042571&to=10464130728075 |
| R-03 | Collections: `/collections/men` (29), `/collections/rib-tanks` "The Keeper" (4), `/collections/combo-ribs` "The Keeper Combo Packs" (25). Counts from `products_count`. | https://ironix.in/collections.json |
| R-04 | Pricing on the product page: single ₹1,249 (compare-at ₹1,311, "5% off"); "Get Any 2" ₹1,799 (compare-at ₹2,622, "Save 31%"); "Get Any 3" ₹2,549 (compare-at ₹3,933, "Save 35%"). | https://ironix.in/products/the-keeper-black (bundle block) |
| R-05 | Size guide: S chest 36–38 in, length 26; M 38–40 / 27; L 40–42 / 28; XL 42–44 / 28. Note: "Designed for a body-hugging fit. Size up by one for your preferred fit." | https://ironix.in/products/the-keeper-black (Size Guide modal + note) |
| R-06 | Fabric: 95% combed ringspun cotton, 5% elastane, 2×2 rib, 220 GSM, bio-washed, made in India. | same PDP, "Description / Specifications" |
| R-07 | Returns: 48-hour return/size-exchange window from delivery; first size exchange free. Org JSON-LD: `merchantReturnDays: 2`, `refundType: StoreCreditRefund`. | same PDP "Return policy" + `OnlineStore` JSON-LD on every page |
| R-08 | All 10 possible two-colour combinations (with repeats) exist as products. Only 4 trios exist, all with **three different colours** (B+W+G, B+M+G, G+W+M, B+W+M). There is no trio with a repeated colour (e.g. 3× Black). | sitemap (R-02) |
| R-09 | Visible reviews: Judge.me badge shows "No reviews" (`data-number-of-reviews="0"`) on the 3 PDPs checked. | the 3 PDPs in §2 |
| R-10 | Nav links: Men → collections, Women → `/pages/women` (countdown "coming soon", `noindex,nofollow`; a sensible choice, **not** an issue), Luxe → `/pages/winter-drop`. | https://ironix.in/pages/women |

## 1. Crawl and AI-discovery files

| ID | Observation | Evidence |
|---|---|---|
| R-11 | `robots.txt` is Shopify's default with agent guidance. It allows public product/collection/page/blog HTML and points to `/agents.md` and the UCP endpoint `/.well-known/ucp`. | https://ironix.in/robots.txt |
| R-12 | The sitemap index lists products, pages, collections, blogs and `sitemap_agentic_discovery.xml`, which holds only `/agents.md`. | https://ironix.in/sitemap.xml |
| R-13 | `/llms.txt` returns **the same generic Shopify agent text as `/agents.md`** (Shop skill, UCP, WebMCP). It contains **no** brand facts: no product line, fabric, sizing, pricing, shipping or return info. | https://ironix.in/llms.txt , https://ironix.in/agents.md |
| R-14 | Blog `/blogs/news` has **0 articles** (no `/blogs/news/<handle>` links; the blog sitemap lists only the index). | https://ironix.in/blogs/news , https://ironix.in/sitemap_blogs_1.xml |
| R-15 | `/products.json` returned 429 and repeated `curl` requests were challenged with 403. Real browser requests returned 200. The bot protection is Shopify's, **not** a robots.txt block. | fetch log in this session |

## 2. On-page signals (rendered DOM)

| ID | URL | Title | Meta description | H1 | JSON-LD |
|---|---|---|---|---|---|
| R-20 | https://ironix.in/ | "IRONIX \| Premium Streetwear & Gym Wear India" | value is literally `Shop premium men&#39;s vests … everyday perfor...` | **"Black Friday Drop"** (promo hero, still live on 7 Dec) | OnlineStore |
| R-21 | https://ironix.in/products/the-keeper-black | "The Keeper – Black Ribbed Vest for Men \| IRONIX" | good, unique | "The Keeper" | BreadcrumbList, OnlineStore, ProductGroup |
| R-22 | https://ironix.in/products/ribbed-vests-combo-green-black | "The Keeper Combo - Green & Black \| IRONIX" | good, unique | "The Keeper Combo" | same |
| R-23 | https://ironix.in/products/the-keeper-trio-black-maroon-green | "The Keeper Trio - Green + Black + Maroon \| IRONIX" | good | "The Keeper Pack of 3" | same |
| R-24 | https://ironix.in/collections/men | "Men – IRONIX" | literally `men&#39;s` | **none** | BreadcrumbList, OnlineStore |
| R-25 | https://ironix.in/collections/combo-ribs | "The Keeper Combo Packs – IRONIX" | literally `Men&#39;s Collection…`, generic, doesn't describe combo packs | **none** | BreadcrumbList, OnlineStore |
| R-26 | https://ironix.in/collections/rib-tanks | "The Keeper – IRONIX" | product-specific | **none** | BreadcrumbList, OnlineStore |
| R-27 | https://ironix.in/pages/faqs | "FAQ'S – IRONIX" | **missing** (og:description falls back to the homepage copy) | **none** | OnlineStore only. Sections are numbered 1, 2, 3, 4, **6** (no 5). |
| R-28 | https://ironix.in/collections/all | "Products – IRONIX" | – | none | – |

- **R-29 Double-escaped meta description.** In the live DOM, `document.querySelector('meta[name=description]').content` returns `men&#39;s` (literal entity text) on `/`, `/collections/men` and `/collections/combo-ribs`, while `og:description` on the same pages correctly reads `men's`. The homepage value is also hard-truncated mid-word ("everyday perfor..."). This points to a theme-level `escape` applied twice plus a `truncate` filter in the `<head>` snippet. **Assumption:** exact file is `layout/theme.liquid` or a `meta-tags` snippet. I can't see the theme code.
- **R-30 ProductGroup JSON-LD** (all 3 PDPs): has `name, url, description, brand, category, color, material, variesBy:size, hasVariant[]`. Variants have `sku, size, color, image, offers{price, priceCurrency INR, availability}`. **Missing:** group-level `image`; any `gtin`/`mpn`; `offers.shippingDetails`; `aggregateRating`/`review` (correctly absent, since there are 0 reviews per R-09). **Trio variants have no `sku`** (`/products/the-keeper-trio-black-maroon-green`).
- **R-31 Organisation JSON-LD** (`OnlineStore`, `@id …/#organization`): has name, url, logo, `hasMerchantReturnPolicy`. **No `sameAs`**, even though the footer links https://www.instagram.com/ironixindia and a Facebook page. No `WebSite` entity.
- **R-32 og:image** uses `http://ironix.in/cdn/...` (secure_url is https). Minor.
- **R-33 Image alt:** homepage hero `winter-drop.webp` `<img>` has no `alt` attribute (Lighthouse `image-alt` fails on `/`).
- **R-34 Homepage positioning:** the title says "Streetwear & Gym Wear", but the catalogue is only ribbed vests (R-02). The meta description does say "men's vests".

## 3. Performance (Lighthouse mobile, lab, 1 run each, 2026-12-07)

| ID | URL | Perf | A11y | Best Pr. | SEO | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|---|---|---|---|
| R-40 | https://ironix.in/ | **44** | 84 | 73 | 92 | **5.6 s** | **3,300 ms** | 0.003 | 4,439 KiB |
| R-41 | https://ironix.in/products/the-keeper-black | **51** | 87 | 73 | 100 | 4.0 s | **3,970 ms** | 0.01 | 4,455 KiB |

- R-42 Biggest main-thread cost: Shopify Web Pixels sandbox `cdn/wpm/…js` (2.5 s home / 1.9 s PDP scripting). Also `magic-shopify.js` from Razorpay Magic Checkout (0.9 s PDP), `shopify-perf-kit` (1.0 s PDP), `account.js` web component (0.8 s home), `fbevents.js` (0.4 s home). Unused JS ≈ 700 KiB.
- R-43 Third-party hosts loaded on `/`: fonts.googleapis.com, razorpay (magic-plugins, checkout, api, lumberjack), googletagmanager, google-analytics, merchant-center-analytics, connect.facebook.net, shop.app. App extensions seen: Judge.me, Globo (combined), Getsitecontrol countdown timer, Smart Automatic Discounts, Shopify Forms.
- R-44 Rendered DOM: 60 external `<script>` tags on `/`, 83 on the PDP; 34 stylesheets on the PDP.
- R-45 Lighthouse a11y failures: `/` aria-hidden-focus, aria-prohibited-attr, color-contrast, image-alt; PDP aria-prohibited-attr, button-name, color-contrast, heading-order. Best-practices: third-party cookies (3), console errors.
- Caveat: lab numbers vary between runs and machines. **No field (CrUX) data was checked.** Treat them as directional.

## 4. Brand tokens observed (for the portal design)

- Hero: near-black `#070707` / `#0a0a0a`, bone `#efe8d8`, red `#d80e18` / `#d3201b` (italic "FRIDAY"), grey `#8b867b`.
- Product colourways on swatches: green (≈ `#0b5d3b`), maroon (≈ `#8a1a2e`), black, white.
- Typography: Anton (condensed display, Google Fonts) for headlines; Montserrat for UI/nav. Italic serif for accent words in the hero.

## 5. Feature decision inputs

- One hero product × 4 colours × 4 sizes, sold as 1 / any 2 / any 3 bundles (R-02, R-04, R-08). Today the "Get Any 2/3" block is a radio list on each PDP, but every combo is a **separate product URL** (R-08). The buyer has to know which combo URL matches the colours they want.
- The fit is "body-hugging; size up by one" (R-05) and the return window is only 48 h (R-07). Sizing confidence plausibly drives exchanges. **Assumption:** I have no return-reason data.
- → Prototype: **Keeper Pack Builder** (pick any 2–3 colours + size → resolve to the real combo/trio product, or explain when no such SKU exists). Proposal 2: **Fit Finder** (chest/height/preference → size, using the published chart).

## 6. Coverage
16 HTML pages read: `/`, `/cart`, `/pages/faqs`, `/pages/contact`, `/pages/winter-drop`, `/pages/women`, `/blogs/news`, `/collections/men`, `/collections/combo-ribs`, `/collections/rib-tanks`, `/collections/all`, `/search?q=vest`, `/products/the-keeper-black`, `/products/ribbed-vests-combo-green-black`, `/products/the-keeper-trio-black-maroon-green`, `/products/the-keeper-black-white-green`. I also read 11 non-HTML files: robots.txt, sitemap.xml, 5 child sitemaps, llms.txt, agents.md, /.well-known/ucp and collections.json.
