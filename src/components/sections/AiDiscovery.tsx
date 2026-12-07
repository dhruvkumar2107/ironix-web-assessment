"use client";
import { useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import plan from "@/data/plan.json";
import Sheet from "../Sheet";

function Serp({ after }: { after: boolean }) {
  return (
    <div className="bg-white p-5 text-left text-[#202124] sm:p-6" style={{ fontFamily: "Arial, sans-serif" }}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111] text-[10px] font-bold text-white">IX</span>
        <span className="leading-tight">
          <span className="block text-sm">IRONIX</span>
          <span className="block text-xs text-[#4d5156]">https://ironix.in</span>
        </span>
      </div>
      <p className="mt-2 text-xl leading-snug text-[#1a0dab]">
        {after ? "Men's Ribbed Vests & Gym Tanks | IRONIX India" : "IRONIX | Premium Streetwear & Gym Wear India"}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">
        {after ? (
          <>Shop men&apos;s ribbed vests at IRONIX: 220 GSM cotton-rich rib with a body-hugging fit. Any 2 for ₹1,799, any 3 for ₹2,549. 48-hour size exchange.</>
        ) : (
          <>
            Shop premium men<mark className="bg-[#ffe7a3] px-0.5 text-[#202124]">&amp;#39;</mark>s vests in India at IRONIX. Discover heavyweight-quality ribbed tank tops designed for superior comfort, perfect fit
            and everyday <mark className="bg-[#ffe7a3] px-0.5 text-[#202124]">perfor...</mark>
          </>
        )}
      </p>
    </div>
  );
}

function Citations({ after }: { after: boolean }) {
  const rows = after
    ? [
        ["Fit guide article", "/blogs/news/keeper-fit-guide", "proposed"],
        ["FAQ with H1 + question headings", "/pages/faqs", "rebuilt"],
        ["PDP facts above the fold", "/products/the-keeper-black", "visible text"],
        ["Product JSON-LD with mpn, shipping", "all 18 PDPs", "T4"],
      ]
    : [
        ["Fit note inside a PDP accordion", "/products/the-keeper-black", "R-05"],
        ["FAQ page, no H1, no meta", "/pages/faqs", "R-27"],
        ["Blog articles", "/blogs/news", "0 (R-14)"],
        ["llms.txt brand facts", "/llms.txt", "none (R-13)"],
      ];
  return (
    <div className="bg-iron p-5 text-left sm:p-6">
      <p className="font-mono text-[11px] text-ash">Question: “How does the IRONIX Keeper vest fit?”</p>
      <p className="mt-1 text-sm text-bone/85">{after ? "Pages that would answer it directly after the plan:" : "Pages on ironix.in that answer it today:"}</p>
      <ul className="mt-3 divide-y divide-bone/10 text-sm">
        {rows.map(([a, b, c]) => (
          <li key={a} className="grid grid-cols-[1fr_auto] gap-3 py-2">
            <span>
              {a}
              <span className="block font-mono text-[11px] text-ash">{b}</span>
            </span>
            <span className={`self-center font-mono text-[11px] ${after ? "text-greensoft" : "text-redsoft"}`}>{c}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StateTag({ after }: { after: boolean }) {
  return (
    <p className={`flex items-center gap-2 px-4 py-2 font-mono text-[11px] text-forge ${after ? "bg-greensoft" : "bg-redsoft"}`}>
      <span aria-hidden="true">{after ? "✓" : "✕"}</span>
      {after ? "After the plan" : "Today, observed 7 Dec"}
    </p>
  );
}

/**
 * Before/after for text. A wipe slider garbles prose at the seam (two different line layouts
 * collide), so wide screens show both states side by side and phones get an animated toggle.
 */
function Compare({ label, render }: { label: string; render: (after: boolean) => React.ReactNode }) {
  const [after, setAfter] = useState(false);
  const reduce = useReducedMotion();
  return (
    <figure>
      <div data-compare="side" className="hidden gap-px border border-bone/20 bg-bone/20 md:grid md:grid-cols-2">
        {[false, true].map((a) => (
          <div key={String(a)} className="flex flex-col bg-iron">
            <StateTag after={a} />
            <div className="flex-1 [&>*]:h-full">{render(a)}</div>
          </div>
        ))}
      </div>
      <div className="md:hidden">
        <div role="group" aria-label="Show state" className="mb-2 grid grid-cols-2 border border-bone/25 text-sm">
          {[false, true].map((a) => (
            <button
              key={String(a)}
              type="button"
              aria-pressed={after === a}
              onClick={() => setAfter(a)}
              className={`relative px-3 py-2 ${after === a ? "text-forge" : "text-bone/80"}`}
            >
              {after === a ? (
                <m.span layoutId={`cmp-${label.slice(0, 12)}`} aria-hidden="true" className={`absolute inset-0 ${a ? "bg-greensoft" : "bg-redsoft"}`} transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              ) : null}
              <span className="relative">{a ? "After the plan" : "Today"}</span>
            </button>
          ))}
        </div>
        <div className="overflow-hidden border border-bone/20" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={String(after)}
              initial={reduce ? false : { opacity: 0, x: after ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: after ? -24 : 24 }}
              transition={{ duration: 0.22 }}
            >
              {render(after)}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
      <figcaption className="mt-2 font-mono text-[11px] text-ash">{label}</figcaption>
    </figure>
  );
}

export default function AiDiscovery() {
  return (
    <Sheet
      id="ai"
      n="04"
      label="AI discovery"
      title={
        <>
          Three steps for AI search, <span className="text-ember">no promises.</span>
        </>
      }
      intro={<>Each step separates what is sound, checkable practice from claims no one can currently verify. If someone guarantees placement in AI answers, ask for the evidence.</>}
    >
      <div data-tour="ai" className="border-t border-bone/15">
        <div className="hidden grid-cols-[3rem_1.2fr_1fr_1fr] gap-6 border-b border-bone/15 py-3 font-mono text-[11px] text-ash md:grid">
          <span>Step</span>
          <span>Do this</span>
          <span className="text-greensoft">Sound practice</span>
          <span className="text-redsoft">Unverified / don&apos;t rely on</span>
        </div>
        {plan.aiDiscovery.map((s, i) => (
          <div key={s.step} className="grid gap-4 border-b border-bone/15 py-7 md:grid-cols-[3rem_1.2fr_1fr_1fr] md:gap-6">
            <span className="display text-5xl text-ember">{i + 1}</span>
            <div>
              <h3 className="text-xl font-semibold leading-snug">{s.step}</h3>
              <p className="mt-2 leading-relaxed text-bone/85">{s.do}</p>
              <p className="mt-2 font-mono text-[11px] text-ash">Evidence: {s.evidence.join(", ")}</p>
            </div>
            <div className="border-l-2 border-greensoft pl-4">
              <p className="font-mono text-[11px] text-greensoft md:hidden">Sound practice</p>
              <p className="leading-relaxed text-bone/85">{s.sound}</p>
            </div>
            <div className="border-l-2 border-dashed border-redsoft pl-4">
              <p className="font-mono text-[11px] text-redsoft md:hidden">Unverified</p>
              <p className="leading-relaxed text-bone/85">{s.unverified}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 grid gap-12">
        <Compare label="Search snippet: today's live title and meta (R-20, R-29) vs the proposed copy. Illustrative mock-up; Google may rewrite snippets." render={(a) => <Serp after={a} />} />
        <Compare label="Citation inventory: pages that answer a common fit question. Not an AI output; it lists what an engine could quote." render={(a) => <Citations after={a} />} />
      </div>
    </Sheet>
  );
}
