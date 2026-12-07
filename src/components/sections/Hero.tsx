"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, m, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import audit from "@/data/audit.json";
import shot from "../../../public/ironix/home-1440.png";
import Embers from "../three/Embers";
import HeroTank from "../three/HeroTank";

type Pin = { key: string; x: number; y: number; label: string; finding?: string; positive?: boolean };

const PINS: Pin[] = [
  ...audit.findings.filter((f) => f.pin).map((f) => ({ key: f.id, finding: f.id, ...(f.pin as { x: number; y: number; label: string }) })),
  { key: "ok-women", x: 13.6, y: 6.6, label: "/pages/women is noindex ✓", positive: true },
].sort((a, b) => a.y - b.y);

const SCAN_MS = 3600;

export default function Hero() {
  const reduce = useReducedMotion();
  const progress = useMotionValue(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [done, setDone] = useState(false);
  const beamTop = useTransform(progress, (v) => `${v}%`);
  const frameRef = useRef<HTMLDivElement>(null);

  const run = useCallback(() => {
    setDone(false);
    if (reduce) {
      progress.set(100);
      setRevealed(new Set(PINS.map((p) => p.key)));
      setDone(true);
      return;
    }
    progress.set(0);
    setRevealed(new Set());
    // Linear sweep, so a pin at y% is reached at y% of the duration: one state update per pin, not per frame.
    const ctl = animate(progress, 100, { duration: SCAN_MS / 1000, ease: "linear", onComplete: () => setDone(true) });
    const timers = PINS.map((p) => window.setTimeout(() => setRevealed((s) => new Set(s).add(p.key)), (p.y / 100) * SCAN_MS));
    return () => {
      ctl.stop();
      timers.forEach(clearTimeout);
    };
  }, [progress, reduce]);

  useEffect(() => {
    // Start the scan once the frame is visible (it's above the fold on most screens).
    const el = frameRef.current;
    if (!el) return;
    let stop: (() => void) | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          stop = run();
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop?.();
    };
  }, [run]);

  const goFinding = (id?: string) => {
    if (!id) return;
    window.dispatchEvent(new CustomEvent("ironix:finding", { detail: id }));
  };

  const issues = PINS.filter((p) => !p.positive).length;

  return (
    <section id="scan" aria-labelledby="scan-title" className="grid-paper relative overflow-hidden pt-14">
      {/* Forge glow + WebGL embers behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_100%,rgba(216,14,24,0.22),transparent_70%),radial-gradient(ellipse_45%_40%_at_15%_90%,rgba(255,178,36,0.14),transparent_70%)]" />
      <Embers />
      <div className="relative mx-auto grid max-w-[1360px] gap-10 px-5 pb-16 pt-10 sm:px-8 md:pt-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5 lg:pt-6">
          <p className="font-mono text-xs text-ash">
            <span className="text-ember">Sheet 00</span> / Round 02 submission · Tejas · 7 Dec 2026
          </p>
          <h1 id="scan-title" className="display mt-5 text-[clamp(3.4rem,9.2vw,7.4rem)]">
            Ironix,
            <br />
            <span className="text-ember">inspected.</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-bone/85">
            An evidence-first SEO and AI-search audit of <span className="text-bone">ironix.in</span>, a Shopify plan ranked by impact and effort,
            and a working <span className="text-bone">Pack Builder</span> that turns “any 2 / any 3” into the right real product.
          </p>
          <dl className="mt-8 grid max-w-md grid-cols-3 border-y border-bone/15 py-4 text-sm">
            <div>
              <dt className="text-ash">Findings</dt>
              <dd className="display mt-1 text-3xl">5</dd>
            </div>
            <div>
              <dt className="text-ash">Pages read</dt>
              <dd className="display mt-1 text-3xl">16</dd>
            </div>
            <div>
              <dt className="text-ash">Mobile perf*</dt>
              <dd className="display mt-1 text-3xl text-redsoft">44</dd>
            </div>
          </dl>
          <p className="mt-2 font-mono text-[11px] text-ash">*Lighthouse mobile lab score, homepage, one run. Not field data.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#audit" data-magnetic className="shine bg-ember px-5 py-3 font-semibold text-forge shadow-[0_10px_40px_-10px_rgba(255,178,36,0.7)]">
              Read the audit
            </a>
            <a href="#prototype" data-magnetic className="border border-bone/30 bg-forge/40 px-5 py-3 font-semibold text-bone backdrop-blur-sm hover:border-bone">
              Try the prototype
            </a>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("ironix:tour"))}
              className="group flex items-center gap-2 px-2 py-3 text-sm text-bone/85 underline-offset-4 hover:text-ember hover:underline"
            >
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full border border-ember text-[10px] text-ember group-hover:bg-ember group-hover:text-forge">
                ▶
              </span>
              Guided tour · 4 min
            </button>
          </div>
        </div>

        <div className="relative lg:col-span-7">
          <HeroTank className="absolute -bottom-16 -right-6 z-20 hidden h-[300px] w-[240px] lg:block xl:-right-14" />
          <div ref={frameRef} data-tour="scan" data-tilt="5" className="relative border border-bone/20 bg-iron shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            {/* Browser chrome */}
            <div className="flex items-center gap-3 border-b border-bone/10 px-3 py-2">
              <span className="flex gap-1.5" aria-hidden="true">
                <i className="h-2.5 w-2.5 rounded-full bg-bone/20" />
                <i className="h-2.5 w-2.5 rounded-full bg-bone/20" />
                <i className="h-2.5 w-2.5 rounded-full bg-bone/20" />
              </span>
              <span className="min-w-0 flex-1 truncate rounded-sm bg-forge px-2 py-1 font-mono text-[11px] text-ash">
                ironix.in · “IRONIX | Premium Streetwear &amp; Gym Wear India”
              </span>
              <button
                type="button"
                onClick={() => run()}
                className="shrink-0 font-mono text-[11px] text-ember underline-offset-2 hover:underline"
                >
                <span aria-hidden="true">↻ </span>re-scan
              </button>
            </div>
            <div className="relative overflow-hidden">
              <Image
                src={shot}
                alt="The ironix.in homepage as captured on 7 December 2026: a dark warehouse hero with four models in ribbed tanks and the headline Black Friday Drop."
                priority
                sizes="(min-width: 1024px) 760px, 100vw"
                className="block h-auto w-full"
                placeholder="blur"
              />
              {/* Full-height track moved with transform only (no layout per frame); the beam sits at its top edge. */}
              <m.div aria-hidden="true" className="pointer-events-none absolute inset-0 will-change-transform" style={{ y: beamTop, opacity: done ? 0 : 1 }}>
                <div className="scan-beam absolute inset-x-0 top-0 h-24 -translate-y-1/2" />
              </m.div>
              {PINS.map((p, idx) => {
                const visible = revealed.has(p.key);
                const right = p.x > 60;
                return (
                  <m.div
                    key={p.key}
                    className="absolute"
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    initial={false}
                    animate={{ opacity: visible ? 1 : 0, scale: visible ? 1 : 0.6 }}
                    transition={{ duration: reduce ? 0 : 0.35, ease: [0.2, 0.7, 0.1, 1] }}
                  >
                    <button
                      type="button"
                      onClick={() => goFinding(p.finding)}
                      disabled={!p.finding}
                      tabIndex={visible ? 0 : -1}
                      className={`group relative -ml-3 -mt-3 flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                        p.positive ? "bg-greensoft text-forge" : "bg-ember text-forge"
                      } ring-4 ring-forge/50`}
                    >
                      {idx + 1}
                      <span
                        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap border border-bone/25 bg-forge/95 px-2 py-1 text-[12px] font-medium text-bone max-md:sr-only ${
                          right ? "right-8" : "left-8"
                        }`}
                      >
                        {p.label}
                        {p.finding ? <span className="sr-only">. Open finding {p.finding}</span> : null}
                      </span>
                    </button>
                  </m.div>
                );
              })}
            </div>
          </div>
          <ol className="mt-4 grid gap-x-6 gap-y-1.5 text-sm text-bone/80 sm:grid-cols-2 md:hidden" aria-label="Scan annotations">
            {PINS.map((p, idx) => (
              <li key={p.key} className="flex gap-2">
                <span className={`font-mono ${p.positive ? "text-greensoft" : "text-ember"}`}>{idx + 1}</span>
                {p.label}
              </li>
            ))}
          </ol>
          <p className="mt-3 font-mono text-[11px] text-ash" aria-live="polite">
            {done ? `Scan complete: ${issues} issues pinned on this screen, 1 good practice. Click a pin to open its finding.` : "Scanning the captured homepage…"}
          </p>
        </div>
      </div>
    </section>
  );
}
