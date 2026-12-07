"use client";
import { useMemo, useState } from "react";
import { LIQUID_SNIPPET, SAMEAS_SNIPPET, VERIFY_STEPS, buildJsonLd, sampleInput, validate, type JsonLdInput } from "@/lib/jsonld";
import CodeBlock from "../CodeBlock";
import Sheet from "../Sheet";

const TABS = [
  { id: "liquid", label: "product-jsonld.liquid" },
  { id: "sameas", label: "theme.liquid · sameAs" },
  { id: "verify", label: "Verify it" },
] as const;

function Field({ id, label, children, hint }: { id: string; label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="block font-mono text-[11px] text-ash">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-[11px] text-ash">{hint}</p> : null}
    </div>
  );
}

const inputCls = "mt-1 w-full border border-bone/20 bg-forge px-3 py-2 text-sm text-bone placeholder:text-ashdark focus:border-ember focus:outline-none";

export default function Proof() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("liquid");
  const [v, setV] = useState<JsonLdInput>(sampleInput);
  const set = <K extends keyof JsonLdInput>(k: K, val: JsonLdInput[K]) => setV((s) => ({ ...s, [k]: val }));

  const json = useMemo(() => JSON.stringify(buildJsonLd(v), null, 2), [v]);
  const issues = useMemo(() => validate(v), [v]);
  const errors = issues.filter((i) => i.level === "error").length;
  const warnings = issues.filter((i) => i.level === "warning").length;
  const price = Number(v.price);
  const reviews = Number(v.reviewCount);
  const rating = Number(v.ratingValue);

  return (
    <Sheet
      id="proof"
      n="05"
      label="Proof of execution"
      title={
        <>
          The fix, <span className="text-ember">in Liquid.</span>
        </>
      }
      intro={
        <>
          A drop-in <code className="font-mono text-base text-ember">snippets/product-jsonld.liquid</code> that keeps everything the live ProductGroup already has (R-30) and adds the missing merchant fields. The generator below shows what it outputs for The Keeper and checks it as you edit.
        </>
      }
    >
      <div data-tour="proof">
      <div role="tablist" aria-label="Snippet files" className="flex flex-wrap gap-px bg-bone/10">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`ptab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`ppanel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 font-mono text-xs ${tab === t.id ? "bg-ember text-forge" : "bg-forge text-bone/80 hover:text-bone"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`ppanel-${tab}`} aria-labelledby={`ptab-${tab}`} className="mt-px">
        {tab === "liquid" && <CodeBlock code={LIQUID_SNIPPET} label="snippets/product-jsonld.liquid" />}
        {tab === "sameas" && <CodeBlock code={SAMEAS_SNIPPET} label="layout/theme.liquid · inside the organisation JSON-LD" maxH="14rem" />}
        {tab === "verify" && (
          <ol className="space-y-4 border border-bone/15 bg-iron p-6">
            {VERIFY_STEPS.map((s, i) => (
              <li key={i} className="grid grid-cols-[2rem_1fr] gap-2 leading-relaxed">
                <span className="display text-2xl text-ember">{i + 1}</span>
                <span className="text-bone/90">{s}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      </div>

      <h3 className="mt-16 text-2xl font-semibold">Live generator</h3>
      <p className="mt-2 max-w-3xl text-bone/80">
        Change a field to see the JSON-LD, the checks and a rich-result style preview update. The checks follow Google&apos;s documented Product fields, but they&apos;re a guide, not
        Google&apos;s validator. Try typing a rating while reviews = 0.
      </p>
      <div className="mt-8 grid gap-6 xl:grid-cols-12">
        <form className="grid content-start gap-4 border border-bone/15 bg-iron p-5 xl:col-span-4" onSubmit={(e) => e.preventDefault()} aria-label="Product data">
          <Field id="g-name" label="name">
            <input id="g-name" className={inputCls} value={v.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field id="g-handle" label="handle">
            <input id="g-handle" className={inputCls} value={v.handle} onChange={(e) => set("handle", e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="g-price" label="price (INR)">
              <input id="g-price" inputMode="decimal" className={inputCls} value={v.price} onChange={(e) => set("price", e.target.value)} />
            </Field>
            <Field id="g-cmp" label="compare-at">
              <input id="g-cmp" inputMode="decimal" className={inputCls} value={v.compareAt} onChange={(e) => set("compareAt", e.target.value)} />
            </Field>
            <Field id="g-sku" label="sku prefix">
              <input id="g-sku" className={inputCls} value={v.sku} onChange={(e) => set("sku", e.target.value)} />
            </Field>
            <Field id="g-gtin" label="gtin (optional)">
              <input id="g-gtin" inputMode="numeric" className={inputCls} value={v.gtin} onChange={(e) => set("gtin", e.target.value)} placeholder="none" />
            </Field>
          </div>
          <Field id="g-image" label="image URL">
            <input id="g-image" className={inputCls} value={v.image} onChange={(e) => set("image", e.target.value)} />
          </Field>
          <fieldset>
            <legend className="font-mono text-[11px] text-ash">sizes</legend>
            <div className="mt-1 flex gap-2">
              {["S", "M", "L", "XL"].map((s) => {
                const on = v.sizes.includes(s);
                return (
                  <label key={s} className={`cursor-pointer border px-3 py-1.5 text-sm ${on ? "border-ember bg-ember text-forge" : "border-bone/25 text-bone"}`}>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={on}
                      onChange={() => set("sizes", on ? v.sizes.filter((x) => x !== s) : ["S", "M", "L", "XL"].filter((x) => x === s || v.sizes.includes(x)))}
                    />
                    {s}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <Field id="g-avail" label="availability">
            <select id="g-avail" className={inputCls} value={v.availability} onChange={(e) => set("availability", e.target.value as JsonLdInput["availability"])}>
              <option value="InStock">InStock</option>
              <option value="OutOfStock">OutOfStock</option>
              <option value="PreOrder">PreOrder</option>
            </select>
          </Field>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.shipping} onChange={(e) => set("shipping", e.target.checked)} className="accent-ember" /> shippingDetails
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={v.returns} onChange={(e) => set("returns", e.target.checked)} className="accent-ember" /> return policy
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field id="g-rc" label="review count">
              <input id="g-rc" inputMode="numeric" className={inputCls} value={v.reviewCount} onChange={(e) => set("reviewCount", e.target.value)} />
            </Field>
            <Field id="g-rv" label="rating (1–5)">
              <input id="g-rv" inputMode="decimal" className={inputCls} value={v.ratingValue} onChange={(e) => set("ratingValue", e.target.value)} placeholder="none" />
            </Field>
          </div>
          <button type="button" onClick={() => setV(sampleInput)} className="justify-self-start font-mono text-xs text-ember hover:underline">
            Reset to The Keeper (observed values)
          </button>
        </form>

        <div className="xl:col-span-5">
          <CodeBlock code={json} label="Output · application/ld+json" maxH="34rem" />
        </div>

        <div className="grid content-start gap-5 xl:col-span-3">
          <div className="border border-bone/15 bg-iron p-4" aria-live="polite">
            <p className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-ash">Checks</span>
              <span className="font-mono text-xs">
                <span className={errors ? "text-redsoft" : "text-greensoft"}>{errors} errors</span> · <span className="text-ember">{warnings} warnings</span>
              </span>
            </p>
            <ul className="mt-3 space-y-2 text-[13px] leading-snug">
              {issues.map((i, k) => (
                <li key={k} className="grid grid-cols-[1rem_1fr] gap-2">
                  <span aria-hidden="true" className={i.level === "error" ? "text-redsoft" : i.level === "warning" ? "text-ember" : "text-greensoft"}>
                    {i.level === "error" ? "✕" : i.level === "warning" ? "!" : "✓"}
                  </span>
                  <span>
                    <span className="sr-only">{i.level}: </span>
                    <span className="font-mono text-[11px] text-ash">{i.field}</span> {i.message}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-white p-4 text-[#202124]" style={{ fontFamily: "Arial, sans-serif" }}>
            <p className="font-mono text-[10px] text-[#5f6368]">Rich-result style preview (illustrative)</p>
            <p className="mt-2 text-xs text-[#4d5156]">ironix.in › products › {v.handle || "…"}</p>
            <p className="text-lg leading-snug text-[#1a0dab]">{v.name || "Untitled"} | IRONIX</p>
            <p className="mt-1 text-sm text-[#4d5156]">
              {reviews > 0 && rating >= 1 && rating <= 5 ? (
                <>
                  <span className="text-[#e37400]">{"★".repeat(Math.round(rating))}</span> {rating} ({reviews}) ·{" "}
                </>
              ) : null}
              {Number.isFinite(price) && price > 0 ? `₹${price.toLocaleString("en-IN")}` : "price ?"} ·{" "}
              {v.availability === "InStock" ? "In stock" : v.availability === "OutOfStock" ? "Out of stock" : "Pre-order"}
              {v.shipping ? " · Delivery info" : ""}
              {v.returns ? " · 2-day returns" : ""}
            </p>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
