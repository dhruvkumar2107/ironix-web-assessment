/** Fill these via Vercel environment variables after deploying; the portal shows "pending" until then. */
export const LINKS = {
  repo: process.env.NEXT_PUBLIC_REPO_URL ?? "",
  demo: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  video: process.env.NEXT_PUBLIC_VIDEO_URL ?? "",
};

export const DELIVERABLES: { part: string; item: string; where: string; href: string }[] = [
  { part: "Part 1", item: "Top 5 prioritised audit items (URL, observation, why, fix)", where: "Sheet 01 · report p.1", href: "#audit" },
  { part: "Part 1", item: "Shopify implementation plan by impact / effort", where: "Sheets 02–03 · report p.2", href: "#matrix" },
  { part: "Part 1", item: "3 AI-discovery steps, sound vs unverified", where: "Sheet 04 · report p.2", href: "#ai" },
  { part: "Part 1", item: "Proof of execution: JSON-LD Liquid snippet, file location, verification", where: "Sheet 05 · report p.3", href: "#proof" },
  { part: "Part 2", item: "Two feature proposals", where: "Sheet 06", href: "#proposals" },
  { part: "Part 2", item: "Working prototype: core flow, sample data, edge cases", where: "Sheet 07 · /prototype", href: "#prototype" },
  { part: "Part 2", item: "Shopify integration explanation with limits", where: "Sheet 08", href: "#integration" },
  { part: "Part 2", item: "Code, README, setup, 3–5 min walkthrough", where: "GitHub repo · docs/walkthrough.md", href: "#submit" },
  { part: "Submit", item: "SEO report, max 3 pages, PDF", where: "/report · /ironix-seo-report.pdf", href: "/report" },
  { part: "Submit", item: "Tools used", where: "Below", href: "#disclosure" },
];

export const DISCLOSURE = `An AI coding assistant, Playwright, Lighthouse and axe-core. All research, decisions and code were reviewed by me.`;

export const ASSUMPTIONS = [
  "Theme file names (layout/theme.liquid, sections/main-product.liquid, main-collection-banner.liquid) are inferred from standard Shopify themes. I can't see IRONIX's theme code.",
  "The current ProductGroup output comes from Shopify's structured_data filter. I'm inferring that from its shape.",
  "Shipping rate and transit days in the Liquid snippet are placeholders.",
  "Impact and effort scores are my judgement. No traffic, ranking, revenue or return data was available.",
  "Lighthouse figures come from one mobile lab run per URL on 7 Dec 2026, not field data.",
  "Prototype stock levels and the 5-per-order limit are sample values. Prices, handles and the size chart are real.",
  "Whether a merchant can edit /llms.txt on Shopify, and whether AI engines use it, is unverified.",
];
