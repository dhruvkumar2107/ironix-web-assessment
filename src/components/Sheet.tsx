import type { ReactNode } from "react";

interface Props {
  id: string;
  n: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "dark" | "bone";
  children: ReactNode;
}

/** A numbered "sheet" of the dossier. Sheet number + short label in mono, Anton title, optional intro. */
export default function Sheet({ id, n, label, title, intro, tone = "dark", children }: Props) {
  const bone = tone === "bone";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`sheet-lazy relative overflow-clip scroll-mt-16 border-t ${bone ? "grid-paper-bone on-bone border-forge/20 text-forge" : "grid-paper border-bone/10"}`}
    >
      {/* Glyph comes from data-n via CSS, drawn only once the sheet is in view (keeps first layout cheap). */}
      <span aria-hidden="true" data-n={n} className={`sheet-num display pointer-events-none absolute right-2 top-6 select-none sm:right-6 ${bone ? "sheet-num-bone" : ""}`} />
      <div className="relative mx-auto max-w-[1360px] px-5 py-20 sm:px-8 md:py-28">
        <div className="mb-10 grid gap-6 md:mb-14 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className={`font-mono text-xs ${bone ? "text-forge/70" : "text-ash"}`}>
              <span className={bone ? "text-red" : "text-ember"}>Sheet {n}</span> / {label}
            </p>
            <div className={`ruler sheet-ruler mt-3 w-28 ${bone ? "text-forge" : "text-bone"}`} aria-hidden="true" />
          </div>
          <div className="md:col-span-9">
            <h2 id={`${id}-title`} className="display text-[clamp(2.4rem,6vw,5.2rem)]">
              {title}
            </h2>
            {intro ? <div className={`mt-5 max-w-3xl text-lg leading-relaxed ${bone ? "text-forge/80" : "text-bone/80"}`}>{intro}</div> : null}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
