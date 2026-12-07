"use client";
import { useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import plan from "@/data/plan.json";
import { quadrant, usePlan } from "@/lib/plan";
import Sheet from "../Sheet";

// Plot coordinates: effort 1..5 → x 10%..90%, impact 1..5 → y 90%..10%
const toX = (effort: number) => 10 + (effort - 1) * 20;
const toY = (impact: number) => 90 - (impact - 1) * 20;
const fromPct = (x: number, y: number) => ({ effort: 1 + (x - 10) / 20, impact: 1 + (90 - y) / 20 });

export default function Matrix() {
  const { pos, move, focus, setFocus, reset } = usePlan();
  const plotRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const reduce = useReducedMotion();
  const [plot, setPlot] = useState({ w: 800, h: 500 });
  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setPlot({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Several tasks can share a cell; fan them out so all stay clickable.
  const offsets: Record<string, { dx: number; dy: number }> = {};
  const cells: Record<string, string[]> = {};
  for (const t of plan.roadmap) {
    const p = pos[t.id];
    const k = `${p.impact}-${p.effort}`;
    (cells[k] ??= []).push(t.id);
  }
  for (const ids of Object.values(cells))
    ids.forEach((id, i) => {
      const n = ids.length;
      offsets[id] = n === 1 ? { dx: 0, dy: 0 } : {
              // Fixed pixel radius (just over one dot) so shared cells never overlap on narrow screens.
              dx: (Math.cos((i / n) * Math.PI * 2) * (plot.w < 500 ? 22 : 34) * 100) / plot.w,
              dy: (Math.sin((i / n) * Math.PI * 2) * (plot.w < 500 ? 18 : 26) * 100) / plot.h,
            };
    });

  const pctFromEvent = (e: React.PointerEvent) => {
    const r = plotRef.current!.getBoundingClientRect();
    return {
      x: Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.max(4, Math.min(96, ((e.clientY - r.top) / r.height) * 100)),
    };
  };

  const commit = (id: string, impact: number, effort: number) => {
    move(id, { impact, effort });
    const p = usePlan.getState().pos[id];
    const t = plan.roadmap.find((x) => x.id === id)!;
    setAnnounce(`${t.id} moved to impact ${p.impact}, effort ${p.effort}: ${quadrant(p).label}. Roadmap re-ranked.`);
  };

  const onKey = (id: string) => (e: React.KeyboardEvent) => {
    const p = pos[id];
    const map: Record<string, [number, number]> = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    commit(id, p.impact + d[0], p.effort + d[1]);
  };

  const sel = plan.roadmap.find((t) => t.id === focus) ?? null;

  return (
    <Sheet
      id="matrix"
      n="02"
      label="Impact / effort"
      tone="bone"
      title={
        <>
          Drag the work. <span className="text-red">Watch the plan re-rank.</span>
        </>
      }
      intro={
        <>
          Eight Shopify tasks placed by my estimate of impact and effort (1 to 5). These scores are judgement, not measurements. Disagree? Drag a
          task, or focus it and use the arrow keys, and the roadmap below re-orders itself.
        </>
      }
    >
      <div className="grid gap-8 lg:grid-cols-12">
        <div data-tour="matrix" className="lg:col-span-8">
          <div className="relative pb-10 pl-10">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 rotate-180 font-mono text-xs text-forge/70 [writing-mode:vertical-rl]">Impact →</span>
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-xs text-forge/70">Effort →</span>
            <div
              ref={plotRef}
              className="relative aspect-[4/5] touch-none select-none border-2 border-forge bg-bone sm:aspect-[16/10]"
              onPointerMove={(e) => drag && setDrag({ id: drag.id, ...pctFromEvent(e) })}
              onPointerUp={() => {
                if (!drag) return;
                const v = fromPct(drag.x, drag.y);
                commit(drag.id, v.impact, v.effort);
                setDrag(null);
              }}
              onPointerLeave={() => drag && setDrag(null)}
            >
              {/* Quadrants split at impact 2.5 / effort 2.5, the same thresholds quadrant() uses. */}
              <div className="absolute inset-0" aria-hidden="true">
                <div className="absolute left-0 top-0 h-[60%] w-[40%] border-b border-r border-dashed border-forge/40 bg-green/[0.08]" />
                <div className="absolute bottom-0 left-[40%] top-[60%] border-l border-dashed border-forge/40" />
                <span className="display absolute left-2 top-1.5 text-base text-green sm:left-3 sm:top-2 sm:text-3xl">Quick wins</span>
                <span className="display absolute right-2 top-1.5 text-base text-forge/70 sm:right-3 sm:top-2 sm:text-3xl">Big bets</span>
                <span className="display absolute bottom-1.5 left-2 text-base text-forge/70 sm:bottom-2 sm:left-3 sm:text-3xl">Fill-ins</span>
                <span className="display absolute bottom-1.5 right-2 text-base text-forge/70 sm:bottom-2 sm:right-3 sm:text-3xl">Defer</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="absolute -bottom-5 -translate-x-1/2 font-mono text-[10px] text-forge/70" style={{ left: `${toX(n)}%` }}>
                    {n}
                  </span>
                ))}
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={`i${n}`} className="absolute -left-5 -translate-y-1/2 font-mono text-[10px] text-forge/70" style={{ top: `${toY(n)}%` }}>
                    {n}
                  </span>
                ))}
              </div>
              {plan.roadmap.map((t) => {
                const p = pos[t.id];
                const live = drag?.id === t.id;
                const x = live ? drag!.x : toX(p.effort) + offsets[t.id].dx;
                const y = live ? drag!.y : toY(p.impact) + offsets[t.id].dy;
                const on = focus === t.id;
                return (
                  <m.button
                    key={t.id}
                    type="button"
                    aria-label={`${t.id}: ${t.title}. Impact ${p.impact}, effort ${p.effort}, ${quadrant(p).label}. Arrow keys move it.`}
                    aria-pressed={on}
                    className={`absolute -ml-[17px] -mt-[17px] flex h-[34px] w-[34px] text-[11px] sm:-ml-[22px] sm:-mt-[22px] sm:h-11 sm:w-11 cursor-grab items-center justify-center rounded-full border-2 font-mono text-xs font-bold active:cursor-grabbing ${
                      on ? "z-20 border-forge bg-red text-white" : "z-10 border-forge bg-forge text-bone hover:bg-red"
                    }`}
                    style={live || reduce ? { left: `${x}%`, top: `${y}%` } : undefined}
                    initial={false}
                    animate={live || reduce ? undefined : { left: `${x}%`, top: `${y}%`, scale: on ? 1.12 : 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    onPointerDown={(e) => {
                      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                      setFocus(t.id);
                      setDrag({ id: t.id, ...pctFromEvent(e) });
                    }}
                    onFocus={() => setFocus(t.id)}
                    onKeyDown={onKey(t.id)}
                  >
                    {t.id}
                  </m.button>
                );
              })}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {announce}
          </p>
        </div>
        <aside className="lg:col-span-4" aria-label="Selected task">
          {sel ? (
            <div data-tilt="6" className="relative border-2 border-forge bg-bone p-5">
              <p className="font-mono text-xs text-forge/70">
                {sel.id} · fixes {sel.finding} · {quadrant(pos[sel.id]).label}
              </p>
              <h3 className="mt-2 text-xl font-semibold leading-snug">{sel.title}</h3>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="font-mono text-[11px] text-forge/70">Impact</dt>
                  <dd className="display text-3xl">{pos[sel.id].impact}/5</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-forge/70">Effort</dt>
                  <dd className="display text-3xl">{pos[sel.id].effort}/5</dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-[11px] text-forge/70">Where in Shopify</dt>
                  <dd>{sel.where}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-forge/70">Owner</dt>
                  <dd>{sel.owner}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-forge/70">Estimate</dt>
                  <dd>{sel.time}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="border-2 border-dashed border-forge/40 p-5 text-forge/80">Pick a task on the matrix to see where the change happens in Shopify, who owns it and roughly how long it takes.</p>
          )}
          <button type="button" onClick={() => (reset(), setAnnounce("Matrix reset to my original estimates."))} className="mt-4 border-2 border-forge px-4 py-2 text-sm font-semibold hover:bg-forge hover:text-bone">
            Reset to my estimates
          </button>
        </aside>
      </div>
    </Sheet>
  );
}
