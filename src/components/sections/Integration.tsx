import { ADD_JS, LIMITS, SECTION_LIQUID, STEPS } from "@/lib/integration";
import CodeBlock from "../CodeBlock";
import Sheet from "../Sheet";

export default function Integration() {
  return (
    <Sheet
      id="integration"
      n="08"
      label="Shopify integration"
      title={
        <>
          How it ships, <span className="text-ember">and where it stops.</span>
        </>
      }
      intro={<>The prototype is Next.js for speed of demo. In production it’s a theme section that reads Shopify data in Liquid and talks to the Ajax Cart API. There’s no separate backend.</>}
    >
      <ol data-tour="integration" className="grid gap-px bg-bone/10 md:grid-cols-3">
        {STEPS.map(([k, v], i) => (
          <li key={k} data-tilt="7" className="relative bg-forge p-5">
            <p className="flex items-baseline gap-3">
              <span className="display text-3xl text-ember">{i + 1}</span>
              <span className="font-semibold">{k}</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-bone/80">{v}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <CodeBlock code={SECTION_LIQUID} label="sections/pack-builder.liquid" maxH="30rem" />
        <CodeBlock code={ADD_JS} label="assets/pack-builder.js · add to cart" maxH="30rem" />
      </div>
      <h3 className="mt-14 text-2xl font-semibold">Limits, stated plainly</h3>
      <dl className="mt-5 divide-y divide-bone/10 border-y border-bone/10">
        {LIMITS.map(([k, v]) => (
          <div key={k} className="grid gap-2 py-4 md:grid-cols-[18rem_1fr] md:gap-8">
            <dt className="font-semibold text-redsoft">{k}</dt>
            <dd className="leading-relaxed text-bone/85">{v}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
