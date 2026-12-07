import Sheet from "../Sheet";

const ROWS: { k: string; a: React.ReactNode; b: React.ReactNode }[] = [
  {
    k: "Problem",
    a: "IRONIX sells 1 tank in 4 colours as singles, 10 two-packs and 4 trios: 18 separate product URLs (R-02, R-08). The PDP offers “Get any 2 / any 3”, but a shopper who wants Green + Maroon has to find the one combo URL that matches. A trio with a repeated colour doesn't exist at all.",
    b: "The tank is “designed for a body-hugging fit. Size up by one for your preferred fit” (R-05), and returns or exchanges close 48 hours after delivery (R-07). The size chart is hidden in a modal and gives chest ranges only.",
  },
  {
    k: "Feature",
    a: "Keeper Pack Builder: pick any 1 to 3 colours and a size. It resolves to the real product and variant, shows the bundle saving and per-tank price, and explains when a combination isn't sold, with the closest real pack or an exact-colour split.",
    b: "Fit Finder: chest + preferred fit, with optional height and weight later. It recommends a size with a confidence ring and a plain “why”, built on the published chart and the brand's own size-up rule. Later it can learn from exchange reasons.",
  },
  {
    k: "Why IRONIX",
    a: "The whole catalogue is built around bundles (₹1,249 → ₹1,799 → ₹2,549, R-04). Making “any 3” effortless pushes toward the highest-value pack.",
    b: "A short exchange window plus a deliberately tight fit is exactly where sizing guidance saves a return.",
  },
  {
    k: "Shopify build",
    a: "Theme section or app block + product metafields for pack colours + Ajax Cart API. No new products needed (see Sheet 08).",
    b: "Theme app block + a size-chart metaobject. A Shopify Flow or app records exchange reasons to tune it later.",
  },
  {
    k: "Measure",
    a: "Share of orders with 2+ tanks, AOV and builder → add-to-cart rate. Assumption: I have no baseline data.",
    b: "Size-exchange rate per variant and fit-finder usage → conversion. Assumption: no return data seen.",
  },
  {
    k: "Risk",
    a: "Combos keep separate inventory from singles, so the builder must hide sold-out sizes per combo, not per colour.",
    b: "Without return data, confidence is only chart-based, so the ring is labelled as a chart match, not a promise.",
  },
];

export default function Proposals() {
  return (
    <Sheet
      id="proposals"
      n="06"
      label="Proposals"
      tone="bone"
      title={
        <>
          Two features. <span className="text-red">One shipped.</span>
        </>
      }
      intro={<>Both come straight from what the store actually sells and says on its product pages. A is the working prototype on the next sheet. A compact version of B is inside it as the “Find my size” step.</>}
    >
      <div data-tour="proposals" className="code-scroll overflow-x-auto" tabIndex={0} role="region" aria-label="Proposal comparison table, scrolls horizontally">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <caption className="sr-only">Comparison of the two feature proposals</caption>
          <thead>
            <tr className="border-b-2 border-forge">
              <th scope="col" className="w-32 py-3 pr-4 align-bottom font-mono text-xs font-normal text-forge/70">Spec</th>
              <th scope="col" className="py-3 pr-6 align-bottom">
                <span className="font-mono text-xs text-red">A · prototyped</span>
                <span className="display mt-1 block text-4xl">Keeper Pack Builder</span>
              </th>
              <th scope="col" className="py-3 align-bottom">
                <span className="font-mono text-xs text-forge/70">B · proposed</span>
                <span className="display mt-1 block text-4xl">Fit Finder</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.k} className="border-b border-forge/20 align-top">
                <th scope="row" className="py-4 pr-4 font-mono text-xs font-normal text-forge/70">{r.k}</th>
                <td className="py-4 pr-6 leading-relaxed">{r.a}</td>
                <td className="py-4 leading-relaxed text-forge/85">{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Sheet>
  );
}
