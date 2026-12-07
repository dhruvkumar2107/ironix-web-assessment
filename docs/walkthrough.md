# Walkthrough video script (≈4:40)

Record the deployed portal at 1440 px with the **guided tour** running: open `/?tour=1` (or click "Guided tour" in the hero), press **Show presenter script** on each card, and read it while you do the action. The tour spotlights exactly what each line talks about. Generated from `src/data/tour.ts`.

**Before recording:** a fresh browser profile (empty cart), system "reduce motion" off, zoom 100%, notifications muted.

| # | Time | On screen | Do | Say |
|---|---|---|---|---|
| 1 | 0:00–0:30 | A live scan of the real store | Click ↻ re-scan, then hover pin 2. | “I'm Tejas, and this is my Round 02 submission. I started by auditing ironix.in itself: real pages, real source code, real Lighthouse runs. The hero replays that scan on a screenshot of the live homepage, and each pin is something I observed: the H1 still says Black Friday, the meta description shows a literal &#39;, and mobile pages block for over three seconds.” |
| 2 | 0:30–1:05 | Five findings, in priority order | Click finding 2, then 3. Point at the R-IDs and URLs. | “Here are the top five, ranked. Each one cites the URL and an evidence ID from my research log, so you can check every claim. I had no Search Console or analytics access, so I deliberately make no traffic claims.” |
| 3 | 1:05–1:30 | Drag to re-prioritise | Drag T8 up into Quick wins; the roadmap re-ranks. Click Reset. | “The plan is a live impact/effort matrix. These scores are my judgement, so I made them editable. If your team thinks something is harder, drag it and the roadmap re-orders.” |
| 4 | 1:30–2:00 | AI discovery, without promises | Drag the first before/after slider across. | “For AI search I separated what's sound practice from what's unverified. For example, nobody can promise that schema or llms.txt gets you cited, and today IRONIX's llms.txt is generic Shopify text.” |
| 5 | 2:00–2:35 | Proof: the fix in Liquid | Show the Liquid tab. In the generator, set rating 4.8 with 0 reviews to show the error. | “Proof of execution: this Liquid snippet replaces the product JSON-LD. It's tested by rendering it with a Liquid engine and parsing the output. Watch: if I add a rating with zero reviews, the validator calls it out.” |
| 6 | 2:35–2:55 | Two features from what IRONIX sells | Scroll the comparison table. | “For the feature, I looked at what the store actually sells: one tank, four colours, eighteen separate bundle products. So I proposed a Pack Builder and a Fit Finder, and prototyped the first.” |
| 7 | 2:55–3:55 | The working prototype | Green + Maroon, size L → result. Then Black ×3 → alternatives. White ×2, XL → sold out. Add to cart, bump qty to the limit, reload: the cart persists. Copy the share link. | “Here it is working. Green and Maroon resolve to the real combo URL at ₹1,799. Three Blacks isn't a real product, so it explains why and offers the closest trio or an exact-colour split. White ×2 in XL is sold out in the sample stock, so it suggests sizes that are in stock. The cart persists on refresh, and the URL is shareable.” |
| 8 | 3:55–4:25 | How it ships on Shopify | Point at the data island and cart/add.js code. | “In production this is a theme section: Liquid outputs a data island, metafields tag each combo's colours, and add-to-cart goes through the Ajax Cart API. I've listed the limits too, like combo inventory being separate from singles.” |
| 9 | 4:25–4:40 | Everything in one place | Show the checklist and click Download PDF. | “Finally, the checklist maps every deliverable in the brief to where it lives, with the three-page PDF report. Thanks for watching.” |

**Total ≈ 4:40**, inside the 3–5 minute window. If you run long, shorten step 7 to the happy path plus one edge case.
