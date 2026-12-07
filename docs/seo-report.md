# IRONIX.in: SEO and AI-search audit

*IRONIX Web Development Assessment · Round 02 · Part 1 · Candidate: Tejas · Observed: 2026-12-07*
*Three pages. The print-ready version is `/report` in the portal and `public/ironix-seo-report.pdf` (A4, exactly 3 pages). This file is generated from the same data by `scripts/gen-docs.cjs`.*

---

## Page 1: Scope and top 5 issues

**Scope and method.** 16 public pages plus robots.txt, sitemaps, llms.txt and agents.md, read as raw HTML (curl) and rendered DOM (Playwright, Chromium). Lighthouse 13 mobile lab, one run per URL. The store is Shopify (theme Ritual 4.1.1) and sells one product line: the Keeper rib tank in 4 colours as singles, 10 two-packs and 4 trios. **No access** to Search Console, analytics, Shopify admin or field (CrUX) data, so this report makes no traffic or ranking claims. Evidence IDs (R-xx) refer to `docs/research.md`.

| # | Issue and URLs | Observation (evidence) | Why it matters | Fix in Shopify |
|---|---|---|---|---|
| 1 | **Third-party scripts block the mobile main thread for 3 to 4 seconds**<br><https://ironix.in/><br><https://ironix.in/products/the-keeper-black><br>*critical · impact 5 · effort 3* | Lighthouse mobile lab run: Performance 44 (home) and 51 (PDP). Total Blocking Time 3,300 ms and 3,970 ms. LCP 5.6 s and 4.0 s. Page weight 4,439 KiB and 4,455 KiB. The heaviest scripts are the Web Pixels sandbox (2.5 s of scripting on home), Razorpay Magic Checkout (0.9 s on PDP), shopify-perf-kit (1.0 s) and fbevents (0.4 s). The DOM has 60 external script tags on home and 83 on the PDP. (R-40, R-41, R-42, R-43, R-44) | Slow, unresponsive mobile pages hurt Core Web Vitals, which feed Google's page-experience signals. They also lose shoppers before the size picker becomes tappable. Lab numbers are directional: no field (CrUX) data was checked. | Online Store › Themes › Customize › App embeds: switch off anything not earning revenue. The Getsitecontrol countdown-timer embed (seen in the page source) is a candidate if it only served the Black Friday sale.<br>• Settings › Customer events: review the pixels loading today (GTM, GA4, Meta, Merchant Center were all observed) and remove any that duplicate each other. I didn't verify duplicates; that needs Admin access.<br>• Load Razorpay Magic Checkout only where checkout starts (PDP and cart) if the app allows it. Confirm with the app.<br>• Give the hero image fetchpriority="high" and a correct sizes attribute, and lazy-load everything below the fold.<br>• Re-measure with PageSpeed Insights field data after 28 days. |
| 2 | **Meta descriptions render a literal “&#39;” and are cut mid-word**<br><https://ironix.in/><br><https://ironix.in/collections/men><br><https://ironix.in/collections/combo-ribs><br>*high · impact 3 · effort 1* | In the live DOM, meta[name=description] contains the text “men&#39;s” (double-escaped), while og:description on the same pages correctly reads “men's”. The homepage description is also hard-truncated: “…everyday perfor...”. The combo-ribs description describes the “Men's Collection”, not combo packs. (R-20, R-24, R-25, R-29) | The description is the snippet Google may show under the title. A visible HTML entity and a broken word look careless in the one line that sells the click. It's a sitewide template bug, so one fix repairs every page. | In layout/theme.liquid (or the meta-tags snippet; the exact file is an assumption), output the description once: content="{{ page_description | escape }}". Remove the second escape and any truncate filter.<br>• Rewrite the combo-ribs collection's SEO description in Admin › Collections › The Keeper Combo Packs › Search engine listing.<br>• Verify by viewing source on /, /collections/men and /collections/combo-ribs. |
| 3 | **The homepage H1 is an expired promo and collections have no H1 at all**<br><https://ironix.in/><br><https://ironix.in/collections/men><br><https://ironix.in/collections/combo-ribs><br><https://ironix.in/collections/rib-tanks><br><https://ironix.in/pages/faqs><br>*high · impact 4 · effort 2* | The homepage's only H1 is “Black Friday Drop”, still live on 7 Dec. The title targets “Premium Streetwear & Gym Wear India”, but the whole catalogue is ribbed vests. /collections/men, /combo-ribs, /rib-tanks and /pages/faqs have no H1. (R-02, R-20, R-24, R-25, R-26, R-27, R-34) | The H1 and title are the strongest on-page relevance hints. Today the homepage says “Black Friday” instead of “ribbed vests for men”, and the collection pages that should rank for “ribbed vest 2 pack” say nothing in a heading. | Homepage: keep the promo visual, but render its heading as an <h2> (a section setting), and add a permanent H1 such as “Premium ribbed vests for men”.<br>• Online Store › Preferences: change the homepage title to describe what is sold, e.g. “Men's Ribbed Vests & Gym Tanks | IRONIX India”.<br>• sections/main-collection-banner.liquid: output <h1>{{ collection.title }}</h1> plus a unique 60 to 120 word intro per collection.<br>• Add an H1 and a meta description to /pages/faqs. |
| 4 | **Product and organisation schema is close, but missing merchant fields**<br><https://ironix.in/products/the-keeper-black><br><https://ironix.in/products/the-keeper-trio-black-maroon-green><br><https://ironix.in/><br>*medium · impact 3 · effort 2* | ProductGroup is present with variants, price, INR and availability. Missing: gtin or mpn, shippingDetails, and a group-level image. Trio variants have no sku. The OnlineStore entity has no sameAs, although the footer links Instagram (@ironixindia) and Facebook. Ratings are correctly absent: Judge.me shows 0 reviews. (R-09, R-30, R-31) | Complete Product data makes the store eligible for richer merchant listings and gives any parser (Google, Bing, AI shopping surfaces) unambiguous facts. sameAs ties the brand to its social profiles. No rating markup should be added until real reviews exist. | Add SKUs to trio variants in Admin (Products › The Keeper Pack of 3 › Variants).<br>• Extend the ProductGroup JSON-LD with group image, mpn (from SKU), shippingDetails and a return policy reference (see the Proof section).<br>• Add sameAs (Instagram, Facebook) to the organisation entity.<br>• Validate with the Rich Results Test and Schema Markup Validator. |
| 5 | **There is little answerable content: no articles, a thin FAQ and a generic llms.txt**<br><https://ironix.in/blogs/news><br><https://ironix.in/pages/faqs><br><https://ironix.in/llms.txt><br>*medium · impact 4 · effort 3* | The blog has 0 articles. The FAQ page has no H1 and no meta description, and its sections jump from 4 to 6. /llms.txt is Shopify's generic agent text (identical to /agents.md) with no brand, fit, fabric or return facts. The facts shoppers ask about (220 GSM, 95/5 cotton-elastane, “size up by one”, 48-hour exchange) live only inside PDP accordions. (R-05, R-06, R-07, R-13, R-14, R-27) | Search engines and AI answer engines can only cite what is written plainly on crawlable pages. Questions like “how does the IRONIX vest fit?” have no page that answers them directly. | Publish a sizing and fit guide and a care guide as articles, and link them from the PDPs.<br>• Rebuild /pages/faqs with a real H1, a meta description and question-style headings (fit, fabric, shipping, exchange).<br>• Mirror the 3 to 5 key PDP facts as visible text above the fold, not only in accordions. |

**Lighthouse lab baseline (mobile, one run each)**

| URL | Perf | A11y | Best pr. | SEO | LCP | TBT | Weight |
|---|---|---|---|---|---|---|---|
| <https://ironix.in/> | 44 | 84 | 73 | 92 | 5.6 s | 3,300 ms | 4,439 KiB |
| <https://ironix.in/products/the-keeper-black> | 51 | 87 | 73 | 100 | 4.0 s | 3,970 ms | 4,455 KiB |

**Also observed:** The homepage hero image winter-drop.webp has no alt attribute (Lighthouse image-alt fails). (R-33, R-45) og:image uses http:// (og:image:secure_url is https). (R-32) Lighthouse accessibility failures: color-contrast, aria-prohibited-attr, aria-hidden-focus (home) and button-name, heading-order (PDP). (R-45) Handle naming is inconsistent: ribbed-vest-combo-green-maroon vs ribbed-vests-combo-… for the other nine combos. (R-02) Good practice: the unfinished /pages/women is noindex,nofollow, and robots.txt and sitemaps are clean defaults. (R-10, R-11, R-12)

---

## Page 2: Shopify plan by impact/effort, and AI discovery

Impact and effort are my 1 to 5 estimates, not measurements. Priority = impact × 2 − effort. “Quick win” = impact ≥ 3 and effort ≤ 2.

| Task | Fixes | Where in Shopify | I / E | Type | Owner · time | When |
|---|---|---|---|---|---|---|
| **T2** Permanent homepage H1 + title that says “ribbed vests for men” | A3 | Theme section setting + Online Store › Preferences | 4 / 1 | Quick win | Theme dev + marketing · 1 h | Week 1 |
| **T5** App and pixel audit: remove expired or duplicate scripts, then re-measure | A1 | Theme editor › App embeds, Settings › Customer events | 5 / 3 | Big bet | Dev + marketing · 2–3 days | Week 2–4 |
| **T3** H1 + unique intro copy on all 3 collections and the FAQ page | A3 | sections/main-collection-banner.liquid, Admin › Collections | 4 / 2 | Quick win | Theme dev + copy · ½ day | Week 1–2 |
| **T1** Fix the double-escaped meta description in the theme head | A2 | layout/theme.liquid (Assumption: or a meta-tags snippet) | 3 / 1 | Quick win | Theme dev · 30 min | Week 1 |
| **T6** Fit guide, care guide and a rebuilt FAQ as crawlable answer content | A5 | Online Store › Blog posts, /pages/faqs | 4 / 3 | Big bet | Content · 1 week | Week 3–6 |
| **T4** Complete Product JSON-LD + trio SKUs + organisation sameAs | A4 | snippets/product-jsonld.liquid, Admin › Products | 3 / 2 | Quick win | Theme dev · ½ day | Week 2 |
| **T7** Review collection (post-purchase email) so rating markup becomes honest | A4 | Judge.me settings | 3 / 2 | Quick win | CRM · Setup ½ day | Ongoing |
| **T8** Alt text on the hero image + og:image over https | R-32/33 | Theme editor image settings, theme.liquid | 2 / 1 | Fill-in | Theme dev · 30 min | Week 1 |

Measure: view-source checks (T1 to T4), the Rich Results Test (T4), and PageSpeed Insights field data 28 days after T5. Search Console CTR and impressions are the right KPIs, but I haven't seen any baseline.

### Three steps for AI discovery

**1. Write the facts down where crawlers can read them**

Put fit (“body-hugging, size up by one”), fabric (220 GSM, 95% cotton / 5% elastane), price per pack and the 48-hour exchange rule in visible text on PDPs, collections and a real FAQ. Mirror them in Product and Organization JSON-LD. (R-05, R-06, R-07, R-30)

- **Sound practice:** Clear, consistent and crawlable facts help Google rich results and help any system that reads the page to answer accurately.
- **Unverified:** No AI engine publishes a rule that structured data or FAQ markup earns a citation. Treat any “schema = AI ranking” claim as unproven.

**2. Keep access open and the store's own agent files accurate**

robots.txt already allows public pages for all user agents, and Shopify serves /agents.md and a UCP endpoint. Don't add blocks for AI crawlers unless that's a deliberate choice. Submit the sitemap to Google Search Console and Bing Webmaster Tools. (R-11, R-12, R-13)

- **Sound practice:** Pages that aren't crawled can't be quoted. Sitemap submission and crawl monitoring are standard, measurable hygiene.
- **Unverified:** /llms.txt is currently generic Shopify text (R-13). Whether major AI engines read llms.txt at all is not confirmed, and I haven't verified that a merchant can customise it on Shopify. Don't invest heavily in it.

**3. Earn corroboration away from the site**

Collect real reviews (Judge.me shows 0 today), add sameAs for Instagram and Facebook, and list the catalogue in Google Merchant Center via the Google & YouTube channel app. (R-09, R-31)

- **Sound practice:** Reviews and consistent brand identity across profiles are trust signals people and systems can check, and Merchant Center free listings are an established Google surface.
- **Unverified:** There's no guaranteed path to being named in ChatGPT, Gemini or Perplexity answers. Any vendor promising placement is selling an assumption.

---

## Page 3: Proof of execution: Product JSON-LD in Liquid

**File:** `snippets/product-jsonld.liquid`, rendered once from `sections/main-product.liquid` with `{% render 'product-jsonld', product: product %}`. It replaces the current output (which matches Shopify's `structured_data` filter: an Assumption) and keeps every existing field. It adds group image, mpn/gtin, shippingDetails and a return-policy reference (R-30). No rating markup while reviews = 0 (R-09). Shipping values are placeholders to replace with IRONIX's policy. The snippet is rendered with a Liquid engine and parsed as JSON in `tests/unit/liquid.test.ts`.

```liquid
{%- comment -%}
  File: snippets/product-jsonld.liquid
  Render it from sections/main-product.liquid (once, outside any loop):
    {% render 'product-jsonld', product: product %}
  Then remove the theme's existing product JSON-LD (Assumption: the live
  ProductGroup output matches Shopify's {{ product | structured_data }} filter,
  so search the section for "structured_data" or "application/ld+json").

  ASSUMPTION: shipping values below are placeholders. Replace them with
  IRONIX's real shipping policy before publishing.
{%- endcomment -%}
{%- liquid
  assign shop_url = request.origin
  assign ship_rate = 0
  assign transit_min = 2
  assign transit_max = 7
-%}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "@id": {{ shop_url | append: product.url | append: '#product' | json }},
  "productGroupID": "{{ product.id }}",
  "name": {{ product.title | json }},
  "description": {{ product.description | strip_html | strip_newlines | truncate: 4000 | json }},
  "url": {{ shop_url | append: product.url | json }},
  {%- if product.featured_image %}
  "image": [{{ product.featured_image | image_url: width: 1200 | prepend: 'https:' | json }}],
  {%- endif %}
  "brand": { "@type": "Brand", "name": {{ product.vendor | json }} },
  {%- if product.type != blank %}
  "category": {{ product.type | json }},
  {%- endif %}
  "variesBy": ["https://schema.org/size"],
  "hasVariant": [
    {%- for variant in product.variants %}
    {%- assign v_image = variant.featured_image | default: product.featured_image -%}
    {
      "@type": "Product",
      "@id": {{ shop_url | append: variant.url | append: '#variant' | json }},
      "name": {{ product.title | append: ' - ' | append: variant.title | json }},
      "sku": {{ variant.sku | default: variant.id | append: '' | json }},
      {%- if variant.barcode != blank %}
      "gtin": {{ variant.barcode | json }},
      {%- else %}
      "mpn": {{ variant.sku | default: variant.id | append: '' | json }},
      {%- endif %}
      "size": {{ variant.option1 | json }},
      {%- if v_image %}
      "image": {{ v_image | image_url: width: 1200 | prepend: 'https:' | json }},
      {%- endif %}
      "offers": {
        "@type": "Offer",
        "url": {{ shop_url | append: variant.url | json }},
        "price": {{ variant.price | divided_by: 100.0 | json }},
        "priceCurrency": {{ cart.currency.iso_code | json }},
        "availability": "https://schema.org/{% if variant.available %}InStock{% else %}OutOfStock{% endif %}",
        "itemCondition": "https://schema.org/NewCondition",
        "hasMerchantReturnPolicy": { "@id": {{ shop_url | append: '/policies/refund-policy#return-policy' | json }} },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "IN" },
          "shippingRate": { "@type": "MonetaryAmount", "value": {{ ship_rate }}, "currency": "INR" },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
            "transitTime": { "@type": "QuantitativeValue", "minValue": {{ transit_min }}, "maxValue": {{ transit_max }}, "unitCode": "DAY" }
          }
        }
      }
    }{% unless forloop.last %},{% endunless %}
    {%- endfor %}
  ]
}
</script>
```

### Verification steps

1. Online Store › Themes › ⋯ › Duplicate the live theme. Never edit the live theme directly.
2. Edit code on the duplicate. Add snippets/product-jsonld.liquid, render it in sections/main-product.liquid, and remove the old product JSON-LD so there's exactly one ProductGroup.
3. Preview the duplicate on /products/the-keeper-black and /products/the-keeper-trio-black-maroon-green. View source and copy the JSON-LD block.
4. Paste it into validator.schema.org (syntax and types), then the Rich Results Test 'Code' tab (merchant listing and product snippet eligibility). Expect 0 errors.
5. Publish. In Search Console, run URL Inspection › Test live URL on both PDPs. Watch Shopping › Merchant listings for new errors over the next 1 to 2 weeks.

### Assumptions

- Theme file names (layout/theme.liquid, sections/main-product.liquid, main-collection-banner.liquid) are inferred from standard Shopify themes. I can't see IRONIX's theme code.
- The current ProductGroup output comes from Shopify's structured_data filter. I'm inferring that from its shape.
- Shipping rate and transit days in the Liquid snippet are placeholders.
- Impact and effort scores are my judgement. No traffic, ranking, revenue or return data was available.
- Lighthouse figures come from one mobile lab run per URL on 7 Dec 2026, not field data.
- Prototype stock levels and the 5-per-order limit are sample values. Prices, handles and the size chart are real.
- Whether a merchant can edit /llms.txt on Shopify, and whether AI engines use it, is unverified.

### Tools used

An AI coding assistant, Playwright, Lighthouse and axe-core. All research, decisions and code were reviewed by me.
