import Link from "next/link";
import PackBuilder from "../prototype/PackBuilder";
import Sheet from "../Sheet";

const CASES = [
  ["Trio with a repeated colour", "Pick Black, Black, Green → no such product; offers the closest trios or an exact-colour split."],
  ["Out of stock", "White + White in XL (sample stock 0) → sold-out size plus in-stock alternatives."],
  ["Quantity limits", "Max 5 per pack per order, or less when sample stock is lower (Maroon ×2 in S has 1)."],
  ["Invalid input", "Fit finder rejects letters, blank input and implausible measurements, with a unit hint."],
  ["Empty cart", "The cart drawer has a designed empty state."],
  ["Refresh persistence", "The cart survives reloads (localStorage). Corrupted saved data is dropped safely."],
  ["Shareable URL", "/prototype?c=green.maroon&s=L restores a pack; bad params are cleaned with a notice."],
];

export default function PrototypeSection() {
  return (
    <Sheet
      id="prototype"
      n="07"
      label="Working prototype"
      title={
        <>
          Any two. Any three. <span className="text-ember">The right SKU.</span>
        </>
      }
      intro={
        <>
          The real core flow on sample data: the 18 real product handles and observed prices, with invented stock levels so the edge cases can be shown. Use it here, or{" "}
          <Link href="/prototype" className="text-ember underline underline-offset-4">
            open it full-screen
          </Link>{" "}
          to get a shareable URL.
        </>
      }
    >
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div data-tour="prototype" className="relative mx-auto w-full max-w-[400px] lg:col-span-5">
          <div aria-hidden="true" className="halo pointer-events-none absolute -inset-10 rounded-full opacity-60" />
          <div className="relative rounded-[2.6rem] border border-bone/25 bg-iron p-3 shadow-[0_40px_90px_-40px_rgba(0,0,0,1)]">
            <div className="relative h-[760px] overflow-hidden rounded-[2rem] border border-bone/10">
              <PackBuilder mode="embedded" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <h3 className="font-mono text-xs text-ash">Edge cases to try</h3>
          <ul className="mt-4 divide-y divide-bone/10 border-y border-bone/10">
            {CASES.map(([t, d]) => (
              <li key={t} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
                <span className="font-semibold">{t}</span>
                <span className="text-bone/80">{d}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ash">
            Logic lives in <code className="font-mono text-ember">src/lib/pack.ts</code> (pure functions with unit tests) and <code className="font-mono text-ember">src/lib/cart.ts</code> (Zustand + persist).
            Nothing is sent to ironix.in. Product links open the real product pages.
          </p>
        </div>
      </div>
    </Sheet>
  );
}
