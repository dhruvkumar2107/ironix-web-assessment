"use client";
import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { recommendSize, SIZES, type FitInput, type FitResult, type SizeId } from "@/lib/pack";
import MatchRing from "./MatchRing";

export default function FitFinder({ onUse, idPrefix }: { onUse: (s: SizeId) => void; idPrefix: string }) {
  const [input, setInput] = useState<FitInput>({ chest: "", unit: "in", pref: "body" });
  const [res, setRes] = useState<FitResult | null>(null);
  const [why, setWhy] = useState(false);
  const id = (s: string) => `${idPrefix}-${s}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setRes(recommendSize(input));
    setWhy(false);
  };

  return (
    <div className="border border-bone/15 bg-forge p-4">
      <form onSubmit={submit} noValidate className="grid gap-3" aria-label="Fit finder">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor={id("chest")} className="block font-mono text-[11px] text-ash">
              Chest, measured around the fullest part
            </label>
            <input
              id={id("chest")}
              inputMode="decimal"
              value={input.chest}
              onChange={(e) => setInput({ ...input, chest: e.target.value })}
              aria-invalid={res?.ok === false}
              aria-describedby={res?.ok === false ? id("err") : undefined}
              placeholder={input.unit === "in" ? "e.g. 39" : "e.g. 99"}
              className="mt-1 w-full border border-bone/25 bg-iron px-3 py-2 text-bone placeholder:text-ashdark focus:border-ember focus:outline-none"
            />
          </div>
          <div role="radiogroup" aria-label="Unit" className="flex border border-bone/25">
            {(["in", "cm"] as const).map((u) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={input.unit === u}
                onClick={() => setInput({ ...input, unit: u })}
                className={`px-3 py-2 font-mono text-xs ${input.unit === u ? "bg-bone text-forge" : "text-bone/80"}`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        <fieldset className="flex flex-wrap gap-2 text-sm">
          <legend className="mb-1 font-mono text-[11px] text-ash">How do you like it?</legend>
          {(
            [
              ["body", "Body-hugging (as designed)"],
              ["relaxed", "Relaxed"],
            ] as const
          ).map(([v, l]) => (
            <label key={v} className={`cursor-pointer border px-3 py-1.5 ${input.pref === v ? "border-ember text-bone" : "border-bone/20 text-bone/75"}`}>
              <input type="radio" name={id("pref")} className="sr-only" checked={input.pref === v} onChange={() => setInput({ ...input, pref: v })} />
              {l}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="justify-self-start bg-bone px-4 py-2 text-sm font-semibold text-forge hover:bg-ember">
          Find my size
        </button>
      </form>

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {res && !res.ok ? (
            <m.p key="err" id={id("err")} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-sm text-redsoft">
              {res.error}
            </m.p>
          ) : null}
          {res && res.ok ? (
            <m.div key={`ok-${res.size}-${res.confidence}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4">
              <div className="flex items-center gap-4">
                <MatchRing value={res.confidence} label={res.size} />
                <div>
                  <p className="text-sm text-bone/85">
                    Recommended: <strong className="text-bone">{res.size}</strong>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" onClick={() => onUse(res.size)} className="bg-ember px-3 py-1.5 text-sm font-semibold text-forge">
                      Use {res.size}
                    </button>
                    <button type="button" aria-expanded={why} onClick={() => setWhy((w) => !w)} className="border border-bone/25 px-3 py-1.5 text-sm text-bone hover:border-bone">
                      Why {res.size}?
                    </button>
                  </div>
                </div>
              </div>
              {why ? (
                <ul className="mt-3 space-y-1.5 border-l-2 border-ember pl-3 text-[13px] leading-snug text-bone/85">
                  {res.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                  <li className="text-ash">
                    Chart: {SIZES.map((s) => `${s.id} ${s.chestIn[0]}–${s.chestIn[1]}"`).join(" · ")} (ironix.in size guide)
                  </li>
                </ul>
              ) : null}
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
