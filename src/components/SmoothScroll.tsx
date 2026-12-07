"use client";
import { useEffect } from "react";
import type Lenis from "lenis";
import { onFirstScrollIntent } from "@/lib/idle";

/** Lenis smooth scroll wired into GSAP's ticker. Disabled entirely for reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cleanup = () => {};
    let dead = false;
    // GSAP + Lenis (~120 KB) are fetched and evaluated only once the visitor starts scrolling.
    const cancel = onFirstScrollIntent(async () => {
      const [{ default: LenisCtor }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      if (!dead) cleanup = start(LenisCtor, gsap, ScrollTrigger);
    });
    return () => {
      dead = true;
      cancel();
      cleanup();
    };
  }, []);
  return null;
}

type Gsap = typeof import("gsap").gsap;
type ST = typeof import("gsap/ScrollTrigger").ScrollTrigger;

function start(LenisCtor: typeof Lenis, gsap: Gsap, ScrollTrigger: ST) {
  {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new LenisCtor({ duration: 1.05, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // In-page anchor links go through Lenis so they stay smooth and offset for the nav.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -64 });
      history.replaceState(null, "", `#${id}`);
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (el: HTMLElement, o: { offset: number }) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -64 });
  else el.scrollIntoView({ behavior: "auto", block: "start" });
  el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
