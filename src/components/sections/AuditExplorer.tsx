"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import audit from "@/data/audit.json";
import Sheet from "../Sheet";
import { scrollToId } from "../SmoothScroll";

export const SEV: Record<string, string> = {
  critical: "bg-redsoft text-forge",
  high: "bg-ember text-forge",
  medium: "bg-bone/85 text-forge",
};

const short = (u: string) => u.replace("https://ironix.in", "") || "/";

export default function AuditExplorer() {
  const [sel, setSel] = useState("A1");
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (audit.findings.some((f) => f.id === id)) {
        setSel(id);
        scrollToId("audit");
      }
    };
    window.addEventListener("ironix:finding", on);
    return () => window.removeEventListener("ironix:finding", on);
  }, []);

  const f = audit.findings.find((x) => x.id === sel)!;
  const idx = audit.findings.findIndex((x) => x.id === sel);

  const onKey = (e: React.KeyboardEvent) => {
    const n = audit.findings.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      setSel(audit.findings[next].id);
      (tabsRef.current?.querySelectorAll("[role=tab]")[next] as HTMLElement | undefined)?.focus();
    }
  };

  return (
    <Sheet
      id="audit"
      n="01"
      label="Audit"
      title={
        <>
          Five things to fix, <span className="text-ember">in order.</span>
        </>
      }
      intro={
        <>
          Every finding below cites the live URL and an evidence ID from <code className="font-mono text-base text-ember">docs/research.md</code>. Observed on {audit.observedOn}. I had no Search Console, analytics or
          ranking data, so nothing here claims traffic impact.
        </>
      }
    >
      <div data-tour="audit" className="grid gap-6 lg:grid-cols-12">
        <div ref={tabsRef} role="tablist" aria-orientation="vertical" aria-label="Findings by priority" className="flex flex-col gap-px self-start bg-bone/10 lg:sticky lg:top-20 lg:col-span-5" onKeyDown={onKey}>
          {audit.findings.map((x) => {
            const on = x.id === sel;
            return (
              <button
                key={x.id}
                role="tab"
                id={`tab-${x.id}`}
                aria-selected={on}
                aria-controls={`panel-${x.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => {
                  setSel(x.id);
                  if (window.innerWidth < 1024) setTimeout(() => document.getElementById(`panel-${x.id}`)?.scrollIntoView({ block: "start" }), 50);
                }}
                className={`group grid grid-cols-[3rem_1fr] items-start gap-3 px-4 py-4 text-left transition-colors ${on ? "bg-bone text-forge" : "bg-forge hover:bg-iron"}`}
              >
                <span className={`display text-4xl leading-none ${on ? "text-forge" : "text-bone/40 group-hover:text-bone/70"}`}>{String(x.rank).padStart(2, "0")}</span>
                <span>
                  <span className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className={`px-1.5 py-0.5 font-mono text-[10px] uppercase ${SEV[x.severity]}`}>{x.severity}</span>
                    <span className={`font-mono text-[11px] ${on ? "text-forge/70" : "text-ash"}`}>{x.area}</span>
                  </span>
                  <span className="block font-medium leading-snug">{x.title}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <m.article
              key={f.id}
              style={{ scrollMarginTop: 72 }}
              role="tabpanel"
              id={`panel-${f.id}`}
              aria-labelledby={`tab-${f.id}`}
              tabIndex={0}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.2, 0.7, 0.1, 1] }}
              className="border border-bone/15 bg-iron p-6 md:p-8"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-ash">
                <span className="text-ember">{f.id}</span>
                <span>Impact {f.impact}/5</span>
                <span>Effort {f.effort}/5</span>
                <span>Evidence: {f.evidence.join(", ")}</span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold leading-tight md:text-[1.7rem]">{f.title}</h3>

              <h4 className="mt-6 font-mono text-xs text-ash">Where</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {f.urls.map((u) => (
                  <li key={u}>
                    <a href={u} target="_blank" rel="noopener noreferrer" className="inline-block border border-bone/20 px-2 py-1 font-mono text-xs text-bone hover:border-ember hover:text-ember">
                      {short(u)} ↗
                    </a>
                  </li>
                ))}
              </ul>

              <h4 className="mt-6 font-mono text-xs text-ash">Observed</h4>
              <p className="mt-2 leading-relaxed text-bone/90">{f.observation}</p>

              <h4 className="mt-6 font-mono text-xs text-ash">Why it matters</h4>
              <p className="mt-2 leading-relaxed text-bone/90">{f.why}</p>

              <h4 className="mt-6 font-mono text-xs text-ash">Fix in Shopify</h4>
              <ol className="mt-3 space-y-2.5">
                {f.fix.map((s, i) => (
                  <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2 leading-relaxed text-bone/90">
                    <span className="font-mono text-sm text-ember">{i + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </m.article>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h3 className="font-mono text-xs text-ash">Lighthouse, mobile lab: one run per URL, 7 Dec 2026 (R-40, R-41)</h3>
          <div className="code-scroll mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Lighthouse scores table, scrolls horizontally">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <caption className="sr-only">Lighthouse scores for ironix.in</caption>
              <thead>
                <tr className="border-b border-bone/20 font-mono text-[11px] text-ash">
                  <th scope="col" className="py-2 pr-3 font-normal">URL</th>
                  <th scope="col" className="py-2 pr-3 font-normal">Perf</th>
                  <th scope="col" className="py-2 pr-3 font-normal">A11y</th>
                  <th scope="col" className="py-2 pr-3 font-normal">Best pr.</th>
                  <th scope="col" className="py-2 pr-3 font-normal">SEO</th>
                  <th scope="col" className="py-2 pr-3 font-normal">LCP</th>
                  <th scope="col" className="py-2 pr-3 font-normal">TBT</th>
                  <th scope="col" className="py-2 font-normal">Weight</th>
                </tr>
              </thead>
              <tbody>
                {audit.lighthouse.map((r) => (
                  <tr key={r.url} className="border-b border-bone/10">
                    <th scope="row" className="py-2.5 pr-3 font-mono text-xs font-normal">{short(r.url)}</th>
                    <td className="py-2.5 pr-3 font-semibold text-redsoft">{r.performance}</td>
                    <td className="py-2.5 pr-3">{r.accessibility}</td>
                    <td className="py-2.5 pr-3">{r.bestPractices}</td>
                    <td className="py-2.5 pr-3">{r.seo}</td>
                    <td className="py-2.5 pr-3">{r.lcp}</td>
                    <td className="py-2.5 pr-3 text-redsoft">{r.tbt}</td>
                    <td className="py-2.5">{r.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="lg:col-span-5">
          <h3 className="font-mono text-xs text-ash">Also observed (lower priority)</h3>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed">
            {audit.alsoObserved.map((a) => (
              <li key={a.text} className="grid grid-cols-[1rem_1fr] gap-2">
                <span aria-hidden="true" className={a.positive ? "text-greensoft" : "text-ash"}>
                  {a.positive ? "✓" : "–"}
                </span>
                <span className="text-bone/85">
                  {a.text} <span className="font-mono text-[11px] text-ash">{a.evidence.join(", ")}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Sheet>
  );
}
