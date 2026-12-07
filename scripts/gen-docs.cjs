// Generates docs/seo-report.md and docs/walkthrough.md from the same data the portal renders,
// so the written report can't drift from the site. Run: node scripts/gen-docs.cjs
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const jiti = require("jiti")(__filename, { alias: { "@": path.join(root, "src") }, interopDefault: true });
const audit = require("../src/data/audit.json");
const plan = require("../src/data/plan.json");
const { LIQUID_SNIPPET, VERIFY_STEPS } = jiti("../src/lib/jsonld.ts");
const { quadrant, score } = jiti("../src/lib/priority.ts");
const { ASSUMPTIONS, DISCLOSURE } = jiti("../src/data/submission.ts");
const { TOUR } = jiti("../src/data/tour.ts");

const short = (u) => u.replace("https://ironix.in", "") || "/";
const ev = (ids) => `(${ids.join(", ")})`;
const cell = (s) => String(s).replace(/\|/g, "\|").replace(/\n/g, " ");

let md = `# IRONIX.in: SEO and AI-search audit

*IRONIX Web Development Assessment · Round 02 · Part 1 · Candidate: Tejas · Observed: ${audit.observedOn}*
*Three pages. The print-ready version is \`/report\` in the portal and \`public/ironix-seo-report.pdf\` (A4, exactly 3 pages). This file is generated from the same data by \`scripts/gen-docs.cjs\`.*

---

## Page 1: Scope and top 5 issues

**Scope and method.** 16 public pages plus robots.txt, sitemaps, llms.txt and agents.md, read as raw HTML (curl) and rendered DOM (Playwright, Chromium). Lighthouse 13 mobile lab, one run per URL. The store is Shopify (theme Ritual 4.1.1) and sells one product line: the Keeper rib tank in 4 colours as singles, 10 two-packs and 4 trios. **No access** to Search Console, analytics, Shopify admin or field (CrUX) data, so this report makes no traffic or ranking claims. Evidence IDs (R-xx) refer to \`docs/research.md\`.

| # | Issue and URLs | Observation (evidence) | Why it matters | Fix in Shopify |
|---|---|---|---|---|
`;
for (const f of audit.findings) {
  md += `| ${f.rank} | **${cell(f.title)}**<br>${f.urls.map((u) => `<${u}>`).join("<br>")}<br>*${f.severity} · impact ${f.impact} · effort ${f.effort}* | ${cell(f.observation)} ${ev(f.evidence)} | ${cell(f.why)} | ${f.fix.map(cell).join("<br>• ")} |\n`;
}
md += `\n**Lighthouse lab baseline (mobile, one run each)**\n\n| URL | Perf | A11y | Best pr. | SEO | LCP | TBT | Weight |\n|---|---|---|---|---|---|---|---|\n`;
for (const r of audit.lighthouse) md += `| <${r.url}> | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.lcp} | ${r.tbt} | ${r.weight} |\n`;
md += `\n**Also observed:** ${audit.alsoObserved.map((o) => `${o.text} ${ev(o.evidence)}`).join(" ")}\n\n---\n\n## Page 2: Shopify plan by impact/effort, and AI discovery\n\nImpact and effort are my 1 to 5 estimates, not measurements. Priority = impact × 2 − effort. “Quick win” = impact ≥ 3 and effort ≤ 2.\n\n| Task | Fixes | Where in Shopify | I / E | Type | Owner · time | When |\n|---|---|---|---|---|---|---|\n`;
const ranked = [...plan.roadmap].sort((a, b) => score(b) - score(a) || a.effort - b.effort);
for (const t of ranked) md += `| **${t.id}** ${cell(t.title)} | ${t.finding} | ${cell(t.where)} | ${t.impact} / ${t.effort} | ${quadrant(t).label} | ${t.owner} · ${t.time} | ${t.phase} |\n`;
md += `\nMeasure: view-source checks (T1 to T4), the Rich Results Test (T4), and PageSpeed Insights field data 28 days after T5. Search Console CTR and impressions are the right KPIs, but I haven't seen any baseline.\n\n### Three steps for AI discovery\n\n`;
plan.aiDiscovery.forEach((s, i) => {
  md += `**${i + 1}. ${s.step}**\n\n${s.do} ${ev(s.evidence)}\n\n- **Sound practice:** ${s.sound}\n- **Unverified:** ${s.unverified}\n\n`;
});
md += `---\n\n## Page 3: Proof of execution: Product JSON-LD in Liquid\n\n**File:** \`snippets/product-jsonld.liquid\`, rendered once from \`sections/main-product.liquid\` with \`{% render 'product-jsonld', product: product %}\`. It replaces the current output (which matches Shopify's \`structured_data\` filter: an Assumption) and keeps every existing field. It adds group image, mpn/gtin, shippingDetails and a return-policy reference (R-30). No rating markup while reviews = 0 (R-09). Shipping values are placeholders to replace with IRONIX's policy. The snippet is rendered with a Liquid engine and parsed as JSON in \`tests/unit/liquid.test.ts\`.\n\n\`\`\`liquid\n${LIQUID_SNIPPET}\n\`\`\`\n\n### Verification steps\n\n${VERIFY_STEPS.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\n### Assumptions\n\n${ASSUMPTIONS.map((a) => `- ${a}`).join("\n")}\n\n### Tools used\n\n${DISCLOSURE}\n`;
fs.writeFileSync(path.join(root, "docs/seo-report.md"), md);

const total = TOUR.reduce((a, t) => a + t.seconds, 0);
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
let w = `# Walkthrough video script (≈${fmt(total)})\n\nRecord the deployed portal at 1440 px with the **guided tour** running: open \`/?tour=1\` (or click "Guided tour" in the hero), press **Show presenter script** on each card, and read it while you do the action. The tour spotlights exactly what each line talks about. Generated from \`src/data/tour.ts\`.\n\n**Before recording:** a fresh browser profile (empty cart), system "reduce motion" off, zoom 100%, notifications muted.\n\n| # | Time | On screen | Do | Say |\n|---|---|---|---|---|\n`;
let t0 = 0;
const actions = {
  scan: "Click ↻ re-scan, then hover pin 2.",
  audit: "Click finding 2, then 3. Point at the R-IDs and URLs.",
  matrix: "Drag T8 up into Quick wins; the roadmap re-ranks. Click Reset.",
  ai: "Drag the first before/after slider across.",
  proof: "Show the Liquid tab. In the generator, set rating 4.8 with 0 reviews to show the error.",
  proposals: "Scroll the comparison table.",
  prototype: "Green + Maroon, size L → result. Then Black ×3 → alternatives. White ×2, XL → sold out. Add to cart, bump qty to the limit, reload: the cart persists. Copy the share link.",
  integration: "Point at the data island and cart/add.js code.",
  submit: "Show the checklist and click Download PDF.",
};
TOUR.forEach((s, i) => {
  const key = s.target.match(/'(.+)'/)[1];
  w += `| ${i + 1} | ${fmt(t0)}–${fmt(t0 + s.seconds)} | ${s.title} | ${actions[key] ?? ""} | “${cell(s.say)}” |\n`;
  t0 += s.seconds;
});
w += `\n**Total ≈ ${fmt(total)}**, inside the 3–5 minute window. If you run long, shorten step 7 to the happy path plus one edge case.\n`;
fs.writeFileSync(path.join(root, "docs/walkthrough.md"), w);
console.log(`seo-report.md ${md.length} chars (~${Math.round(md.split(/\s+/).length)} words); walkthrough ${fmt(total)}`);
