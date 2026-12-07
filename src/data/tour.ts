/**
 * Guided tour steps. The same text is the spoken walkthrough script (docs/walkthrough.md),
 * so the screen recording can simply follow the tour.
 */
export interface TourStep {
  target: string; // CSS selector of the element to spotlight
  title: string;
  body: string;
  say: string; // what to say while recording
  seconds: number; // rough timing for a 3–5 minute walkthrough
}

export const TOUR: TourStep[] = [
  {
    target: "[data-tour='scan']",
    title: "A live scan of the real store",
    body: "This is ironix.in as captured on 7 Dec. Each pin is a finding observed on this exact screen. The green one is something the store already does well.",
    say: "I'm Tejas, and this is my Round 02 submission. I started by auditing ironix.in itself: real pages, real source code, real Lighthouse runs. The hero replays that scan on a screenshot of the live homepage, and each pin is something I observed: the H1 still says Black Friday, the meta description shows a literal &#39;, and mobile pages block for over three seconds.",
    seconds: 30,
  },
  {
    target: "[data-tour='audit']",
    title: "Five findings, in priority order",
    body: "Every item has the live URL, what I observed, why it matters and the exact place to fix it in Shopify. The R-numbers point to evidence in docs/research.md.",
    say: "Here are the top five, ranked. Each one cites the URL and an evidence ID from my research log, so you can check every claim. I had no Search Console or analytics access, so I deliberately make no traffic claims.",
    seconds: 35,
  },
  {
    target: "[data-tour='matrix']",
    title: "Drag to re-prioritise",
    body: "Tasks sit by impact and effort. Drag one, or use the arrow keys, and the roadmap below re-ranks itself.",
    say: "The plan is a live impact/effort matrix. These scores are my judgement, so I made them editable. If your team thinks something is harder, drag it and the roadmap re-orders.",
    seconds: 25,
  },
  {
    target: "[data-tour='ai']",
    title: "AI discovery, without promises",
    body: "Three steps, each split into sound practice and what nobody can verify yet. The sliders compare today's snippet and citable pages with the plan.",
    say: "For AI search I separated what's sound practice from what's unverified. For example, nobody can promise that schema or llms.txt gets you cited, and today IRONIX's llms.txt is generic Shopify text.",
    seconds: 30,
  },
  {
    target: "[data-tour='proof']",
    title: "Proof: the fix in Liquid",
    body: "A drop-in snippet for the product JSON-LD, its file location and verification steps. The generator validates as you type, including refusing fake ratings.",
    say: "Proof of execution: this Liquid snippet replaces the product JSON-LD. It's tested by rendering it with a Liquid engine and parsing the output. Watch: if I add a rating with zero reviews, the validator calls it out.",
    seconds: 35,
  },
  {
    target: "[data-tour='proposals']",
    title: "Two features from what IRONIX sells",
    body: "One product line, four colours, sold as singles, 10 two-packs and 4 trios. A Pack Builder and a Fit Finder both come from that.",
    say: "For the feature, I looked at what the store actually sells: one tank, four colours, eighteen separate bundle products. So I proposed a Pack Builder and a Fit Finder, and prototyped the first.",
    seconds: 20,
  },
  {
    target: "[data-tour='prototype']",
    title: "The working prototype",
    body: "Pick colours and a size; it resolves to the real product. Try a repeated-colour trio, a sold-out size, the quantity limit, or the fit finder.",
    say: "Here it is working. Green and Maroon resolve to the real combo URL at ₹1,799. Three Blacks isn't a real product, so it explains why and offers the closest trio or an exact-colour split. White ×2 in XL is sold out in the sample stock, so it suggests sizes that are in stock. The cart persists on refresh, and the URL is shareable.",
    seconds: 60,
  },
  {
    target: "[data-tour='integration']",
    title: "How it ships on Shopify",
    body: "A theme section with a Liquid data island, metafields for pack colours, and the Ajax Cart API, plus the limits, stated plainly.",
    say: "In production this is a theme section: Liquid outputs a data island, metafields tag each combo's colours, and add-to-cart goes through the Ajax Cart API. I've listed the limits too, like combo inventory being separate from singles.",
    seconds: 30,
  },
  {
    target: "[data-tour='submit']",
    title: "Everything in one place",
    body: "The checklist maps each brief item to where it lives, with the 3-page PDF and the links.",
    say: "Finally, the checklist maps every deliverable in the brief to where it lives, with the three-page PDF report. Thanks for watching.",
    seconds: 15,
  },
];
