"use client";
import { m, useReducedMotion } from "framer-motion";
import { quadrant, ranked, score, usePlan } from "@/lib/plan";
import Sheet from "../Sheet";

const QCLS: Record<string, string> = {
  quick: "bg-greensoft text-forge",
  bet: "bg-ember text-forge",
  fill: "bg-bone/80 text-forge",
  defer: "border border-bone/40 text-bone/80",
};

export default function Roadmap() {
  const { pos, focus, setFocus } = usePlan();
  const rows = ranked(pos);
  const reduce = useReducedMotion();

  return (
    <Sheet
      id="roadmap"
      n="03"
      label="Roadmap"
      title={
        <>
          Shopify plan, <span className="text-ember">ranked live.</span>
        </>
      }
      intro={<>Order = impact × 2 − effort, recalculated from the matrix above. The phase column is my suggested calendar; the rank is what to do first if time runs short.</>}
    >
      <ol className="border-t border-bone/15" aria-label="Roadmap tasks in priority order">
        {rows.map(({ t, p }, i) => {
          const q = quadrant(p);
          return (
            <m.li
              key={t.id}
              layout={!reduce}
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
              className={`grid grid-cols-[2.5rem_1fr] gap-x-4 gap-y-2 border-b border-bone/15 py-5 md:grid-cols-[3.5rem_7rem_1fr_13rem_8rem] md:items-center ${
                focus === t.id ? "bg-iron" : ""
              }`}
              onMouseEnter={() => setFocus(t.id)}
            >
              <span className="display row-span-3 text-4xl text-bone/55 md:row-span-1 md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-mono text-xs text-ash">{t.phase}</span>
              <span>
                <span className="block font-medium leading-snug">{t.title}</span>
                <span className="mt-1 block text-sm text-ash">{t.where}</span>
              </span>
              <span className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`px-1.5 py-0.5 font-mono ${QCLS[q.key]}`}>{q.label}</span>
                <span className="font-mono text-ash">
                  I{p.impact} · E{p.effort} · score {score(p)}
                </span>
              </span>
              <span className="text-sm text-bone/80 md:text-right">
                {t.owner}
                <span className="block font-mono text-xs text-ash">{t.time}</span>
              </span>
            </m.li>
          );
        })}
      </ol>
      <p className="mt-6 max-w-3xl text-sm text-ash">
        Measure after each phase: view-source checks for T1 to T4, the Rich Results Test for T4, and PageSpeed Insights field data 28 days after T5. Search Console impressions and
        CTR need access I don’t have. They’re the right success metrics, but I haven’t seen any baseline.
      </p>
    </Sheet>
  );
}
