import type { Metadata } from "next";
import Link from "next/link";
import audit from "@/data/audit.json";
import plan from "@/data/plan.json";
import { LIQUID_SNIPPET, VERIFY_STEPS } from "@/lib/jsonld";
import { quadrant } from "@/lib/priority";
import PrintButton from "./PrintButton";

export const metadata: Metadata = {
  title: "SEO and AI-search report for ironix.in (3 pages)",
  description: "Three-page SEO and AI-search audit of ironix.in: top five issues, a Shopify plan by impact and effort, AI-discovery steps and a Product JSON-LD snippet.",
  alternates: { canonical: "/report" },
};

const short = (u: string) => u.replace("https://ironix.in", "") || "/";

function Page({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <article tabIndex={0} className="report-page relative mx-auto mb-8 bg-white text-[#111] shadow-xl print:mb-0 print:shadow-none" aria-label={`Report page ${n} of 3`}>
      {children}
      <footer className="absolute inset-x-[12mm] bottom-[7mm] flex justify-between border-t border-[#ccc] pt-1 text-[7.5pt] text-[#555]">
        <span>IRONIX · Round 02 · SEO and AI-search report · Tejas · observed 7 Dec 2026</span>
        <span>
          {n} / 3
        </span>
      </footer>
    </article>
  );
}

export default function Report() {
  return (
    <main id="main" className="min-h-screen bg-[#2a2826] py-10 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 text-bone">
        <Link href="/" className="font-mono text-xs hover:text-ember">
          ← Back to the portal
        </Link>
        <div className="flex gap-3">
          <a href="/ironix-seo-report.pdf" download className="bg-ember px-4 py-2 text-sm font-semibold text-forge">
            Download PDF
          </a>
          <PrintButton />
        </div>
      </div>

      {/* PAGE 1 */}
      <Page n={1}>
        <header className="flex items-end justify-between border-b-[3px] border-[#111] pb-2">
          <div>
            <p className="text-[8pt] tracking-wide text-[#D80E18]">IRONIX web development assessment · Round 02 · Part 1</p>
            <h1 className="display mt-1 text-[26pt] leading-none">ironix.in: SEO and AI-search audit</h1>
          </div>
          <p className="text-right text-[8pt] leading-tight text-[#444]">
            Candidate: Tejas
            <br />
            Observed: 7 Dec 2026
          </p>
        </header>
        <p className="mt-2.5 text-[8.6pt] leading-snug text-[#333]">
          <b>Scope and method.</b> 16 public pages plus robots.txt, sitemaps, llms.txt and agents.md, read as raw HTML (curl) and rendered DOM (Playwright, Chromium). Lighthouse 13 mobile lab, one run per URL. The store is
          Shopify (theme Ritual 4.1.1) and sells one product line: the Keeper rib tank in 4 colours as singles, 10 two-packs and 4 trios. <b>No access</b> to Search Console, analytics, Shopify admin or field (CrUX) data, so this report
          makes no traffic or ranking claims. Evidence IDs (R-xx) refer to docs/research.md in the repo.
        </p>
        <h2 className="mt-3 text-[11pt] font-bold">Top 5 issues, in priority order</h2>
        <table className="mt-1.5 w-full border-collapse text-[7.9pt] leading-[1.32]">
          <thead>
            <tr className="border-b-2 border-[#111] text-left">
              <th className="w-[4%] py-1 pr-1">#</th>
              <th className="w-[25%] py-1 pr-2">Issue and URLs</th>
              <th className="w-[30%] py-1 pr-2">Observation (evidence)</th>
              <th className="w-[15%] py-1 pr-2">Why it matters</th>
              <th className="w-[26%] py-1">Fix in Shopify</th>
            </tr>
          </thead>
          <tbody>
            {audit.findings.map((f) => (
              <tr key={f.id} className="border-b border-[#bbb] align-top">
                <td className="py-1.5 pr-1 font-bold">{f.rank}</td>
                <td className="py-1.5 pr-2">
                  <b>{f.title}</b>
                  <span className="mt-0.5 block font-mono text-[6.8pt] text-[#555]">{f.urls.map(short).join("  ")}</span>
                  <span className="mt-0.5 block text-[7pt] text-[#D80E18]">
                    {f.severity} · impact {f.impact} · effort {f.effort}
                  </span>
                </td>
                <td className="py-1.5 pr-2">
                  {f.observation} <span className="text-[#666]">({f.evidence.join(", ")})</span>
                </td>
                <td className="py-1.5 pr-2">{f.why.split(". ")[0]}.</td>
                <td className="py-1.5">{f.fix.slice(0, 2).join(" ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[7.6pt] leading-snug text-[#444]">
          <b>Also observed:</b> hero image without alt (R-33); og:image served over http (R-32); Lighthouse a11y failures for contrast and ARIA (R-45); inconsistent combo handle (ribbed-vest-combo-green-maroon). Good practice: the
          unfinished /pages/women is noindex, and robots.txt and sitemaps are clean defaults.
        </p>
      </Page>

      {/* PAGE 2 */}
      <Page n={2}>
        <h2 className="border-b-[3px] border-[#111] pb-1 text-[13pt] font-bold">Shopify implementation plan, by impact and effort</h2>
        <p className="mt-1.5 text-[8.4pt] text-[#333]">
          Impact and effort are my 1 to 5 estimates, not measurements. Priority = impact × 2 − effort. “Quick win” = impact ≥ 3 and effort ≤ 2.
        </p>
        <table className="mt-2 w-full border-collapse text-[8.2pt] leading-snug">
          <thead>
            <tr className="border-b-2 border-[#111] text-left">
              <th className="py-1 pr-2">Task</th>
              <th className="py-1 pr-2">Fixes</th>
              <th className="py-1 pr-2">Where in Shopify</th>
              <th className="py-1 pr-2">I / E</th>
              <th className="py-1 pr-2">Type</th>
              <th className="py-1">When</th>
            </tr>
          </thead>
          <tbody>
            {[...plan.roadmap]
              .sort((a, b) => b.impact * 2 - b.effort - (a.impact * 2 - a.effort))
              .map((t) => (
                <tr key={t.id} className="border-b border-[#bbb] align-top">
                  <td className="py-1.5 pr-2">
                    <b>{t.id}</b> {t.title}
                  </td>
                  <td className="py-1.5 pr-2">{t.finding}</td>
                  <td className="py-1.5 pr-2 text-[#333]">{t.where}</td>
                  <td className="py-1.5 pr-2 whitespace-nowrap">
                    {t.impact} / {t.effort}
                  </td>
                  <td className="py-1.5 pr-2 whitespace-nowrap">{quadrant(t).label}</td>
                  <td className="py-1.5 whitespace-nowrap">{t.phase}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <p className="mt-1.5 text-[7.8pt] text-[#444]">
          Measure: view-source checks (T1 to T4), the Rich Results Test (T4), and PageSpeed Insights field data 28 days after T5. Search Console CTR and impressions are the right KPIs, but I haven&apos;t seen any baseline.
        </p>

        <h2 className="mt-4 border-b-[3px] border-[#111] pb-1 text-[13pt] font-bold">Three steps for AI discovery</h2>
        <div className="mt-2 space-y-2.5">
          {plan.aiDiscovery.map((s, i) => (
            <div key={s.step} className="grid grid-cols-[6mm_1fr] gap-2 text-[8.2pt] leading-snug">
              <span className="display text-[16pt] leading-none text-[#D80E18]">{i + 1}</span>
              <div>
                <p className="font-bold">{s.step}</p>
                <p className="mt-0.5">{s.do}</p>
                <p className="mt-1">
                  <b className="text-[#0B5D3B]">Sound practice:</b> {s.sound}
                </p>
                <p className="mt-0.5">
                  <b className="text-[#D80E18]">Unverified:</b> {s.unverified}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Page>

      {/* PAGE 3 */}
      <Page n={3}>
        <h2 className="border-b-[3px] border-[#111] pb-1 text-[13pt] font-bold">Proof of execution: Product JSON-LD in Liquid</h2>
        <p className="mt-1.5 text-[8.2pt] leading-snug text-[#333]">
          <b>File:</b> <code>snippets/product-jsonld.liquid</code>, rendered once from <code>sections/main-product.liquid</code> with <code>{"{% render 'product-jsonld', product: product %}"}</code>. It replaces the
          current output (which matches Shopify&apos;s <code>structured_data</code> filter: an Assumption) and keeps every existing field. It adds group image, mpn/gtin, shippingDetails and a return-policy reference (R-30). No rating
          markup while reviews = 0 (R-09). Shipping values are placeholders to replace with IRONIX&apos;s policy.
        </p>
        <pre tabIndex={0} className="report-code mt-2 border border-[#ccc] bg-[#f6f4ef] p-2 font-mono text-[6.15pt] leading-[1.28] text-[#111]">{LIQUID_SNIPPET}</pre>
        <h3 className="mt-2.5 text-[10pt] font-bold">Verification steps</h3>
        <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-[7.9pt] leading-snug">
          {VERIFY_STEPS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p className="mt-2 text-[7.4pt] leading-snug text-[#444]">
          <b>Assumptions:</b> the theme file names (theme.liquid / main-product.liquid) are inferred from standard Shopify themes, since I can&apos;t see IRONIX&apos;s theme code; shipping figures are placeholders; Lighthouse is lab data from one run. <b>Evidence tools:</b> curl, Playwright, Lighthouse and axe-core.
        </p>
      </Page>
    </main>
  );
}
