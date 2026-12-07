"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { TOUR } from "@/data/tour";

type Rect = { top: number; left: number; width: number; height: number };
type LenisLike = { scrollTo: (el: HTMLElement, o: { offset: number; immediate?: boolean }) => void };

function scrollTarget(el: HTMLElement, reduce: boolean) {
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -96, immediate: reduce });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: reduce ? "auto" : "smooth" });
}

export default function Tour({ autoStart = false }: { autoStart?: boolean }) {
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [notes, setNotes] = useState(false);
  const reduce = !!useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setStep(null);
    setRect(null);
    restoreRef.current?.focus?.();
  }, []);

  useEffect(() => {
    const start = () => {
      restoreRef.current = document.activeElement as HTMLElement;
      setStep(0);
    };
    window.addEventListener("ironix:tour", start);
    if (autoStart || new URLSearchParams(location.search).get("tour") === "1") start();
    return () => window.removeEventListener("ironix:tour", start);
  }, [autoStart]);

  // Scroll to the step's target, then track its rect while it settles and on scroll/resize.
  useEffect(() => {
    if (step === null) return;
    const el = document.querySelector<HTMLElement>(TOUR[step].target);
    if (!el) return;
    scrollTarget(el, reduce);
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // Clamp tall targets to the viewport so the spotlight never extends off-screen.
        const top = Math.max(r.top, 64);
        const bottom = Math.min(r.bottom, vh - 8);
        setRect({ top: top - 8, left: r.left - 8, width: r.width + 16, height: Math.max(0, bottom - top) + 16 });
      });
    };
    measure();
    const settle = window.setInterval(measure, 120);
    const stopSettle = window.setTimeout(() => window.clearInterval(settle), 1400);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    cardRef.current?.focus();
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(settle);
      window.clearTimeout(stopSettle);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [step, reduce]);

  const next = useCallback(() => {
    if (step === null) return;
    if (step >= TOUR.length - 1) close();
    else setStep(step + 1);
  }, [step, close]);
  const back = useCallback(() => setStep((s) => (s === null ? s : Math.max(0, s - 1))), []);

  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, next, back, close]);

  if (step === null) return null;
  const s = TOUR[step];
  const total = TOUR.reduce((a, t) => a + t.seconds, 0);
  const elapsed = TOUR.slice(0, step).reduce((a, t) => a + t.seconds, 0);
  const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div className="no-print fixed inset-0 z-[70]" style={{ pointerEvents: "none" }}>
      {/* Spotlight: one box with a huge shadow dims everything else; the target stays interactive. */}
      {rect ? (
        <m.div
          aria-hidden="true"
          className="absolute rounded-sm border-2 border-ember"
          style={{ boxShadow: "0 0 0 200vmax rgba(10,10,10,0.72)" }}
          initial={false}
          animate={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
          transition={{ duration: reduce ? 0 : 0.45, ease: [0.2, 0.7, 0.1, 1] }}
        />
      ) : null}
      <AnimatePresence mode="wait">
        <m.div
          key={step}
          ref={cardRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="tour-title"
          aria-describedby="tour-body"
          tabIndex={-1}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: 8 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-x-3 bottom-3 max-h-[60vh] overflow-y-auto border border-bone/25 bg-iron p-5 text-bone shadow-2xl focus:outline-none sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px]"
          style={{ pointerEvents: "auto" }}
        >
          <div className="flex items-center justify-between font-mono text-[11px] text-ash">
            <span>
              <span className="text-ember">Tour</span> {step + 1} / {TOUR.length}
            </span>
            <span>
              {fmt(elapsed)} / ~{fmt(total)}
            </span>
          </div>
          <div className="mt-2 h-0.5 bg-bone/10" aria-hidden="true">
            <div className="h-full bg-ember transition-[width] duration-300" style={{ width: `${((step + 1) / TOUR.length) * 100}%` }} />
          </div>
          <h2 id="tour-title" className="display mt-4 text-3xl">
            {s.title}
          </h2>
          <p id="tour-body" className="mt-2 leading-relaxed text-bone/85">
            {s.body}
          </p>
          <button type="button" onClick={() => setNotes((n) => !n)} aria-expanded={notes} className="mt-3 font-mono text-[11px] text-ember hover:underline">
            {notes ? "Hide" : "Show"} presenter script (~{s.seconds}s)
          </button>
          {notes ? <p className="mt-2 border-l-2 border-ember pl-3 text-sm italic leading-relaxed text-bone/80">“{s.say}”</p> : null}
          <div className="mt-5 flex items-center gap-2">
            <button type="button" onClick={close} className="mr-auto text-sm text-ash hover:text-bone">
              Exit tour
            </button>
            <button type="button" onClick={back} disabled={step === 0} className="border border-bone/25 px-3 py-2 text-sm disabled:opacity-30">
              ← Back
            </button>
            <button type="button" onClick={next} className="bg-ember px-4 py-2 text-sm font-semibold text-forge">
              {step === TOUR.length - 1 ? "Finish" : "Next →"}
            </button>
          </div>
          <p className="mt-3 font-mono text-[10px] text-ash">← → to move · Esc to exit · the highlighted area stays interactive</p>
        </m.div>
      </AnimatePresence>
    </div>
  );
}
