"use client";
import { useEffect, useRef } from "react";
import type { ScrollTrigger as ST } from "gsap/ScrollTrigger";
import { onFirstScrollIntent, onIdle } from "@/lib/idle";

/**
 * Scroll motion for the portal.
 * - IntersectionObserver (from load, no layout cost): sheet titles fade up, ruler ticks draw in.
 * - GSAP ScrollTrigger (created on first scroll intent): progress bar, parallax on the giant
 *   sheet numerals, and the hero screenshot receding as you leave it. All transform-only.
 * Nothing here runs with prefers-reduced-motion.
 */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Reduced motion: no scroll effects; just draw all sheet numerals once the page is idle.
    if (reduce) return onIdle(() => document.documentElement.classList.add("nums-all"));
    document.documentElement.classList.add("fx");
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section.sheet-lazy"));
    const heads = sections.map((s) => s.querySelector("h2")).filter(Boolean) as HTMLElement[];
    heads.forEach((h) => h.classList.add("reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            e.target.querySelector("h2")?.classList.add("is-in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    sections.forEach((s) => io.observe(s));

    const triggers: ST[] = [];
    let dead = false;
    const cancel = onFirstScrollIntent(async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      triggers.push(ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }) }));
      for (const s of sections) {
        const num = s.querySelector(".sheet-num");
        if (!num) continue;
        const tw = gsap.fromTo(num, { yPercent: 18 }, { yPercent: -18, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: 0.4 } });
        if (tw.scrollTrigger) triggers.push(tw.scrollTrigger);
      }
      const frame = document.querySelector("[data-tour='scan']");
      if (frame) {
        const tw = gsap.to(frame, { scale: 0.94, yPercent: 6, opacity: 0.55, ease: "none", scrollTrigger: { trigger: "#scan", start: "top top", end: "bottom top", scrub: 0.3 } });
        if (tw.scrollTrigger) triggers.push(tw.scrollTrigger);
      }
    });
    return () => {
      dead = true;
      cancel();
      io.disconnect();
      triggers.forEach((t) => t.kill());
      document.documentElement.classList.remove("fx");
    };
  }, []);
  return <div ref={bar} aria-hidden="true" className="no-print fixed left-0 right-0 top-14 z-40 h-0.5 origin-left scale-x-0 bg-ember" />;
}
