"use client";
import { useEffect } from "react";

/**
 * Site-wide pointer effects via event delegation (works on server-rendered markup too):
 *  - [data-tilt]      3D tilt toward the cursor with a moving glare highlight
 *  - [data-magnetic]  element eases toward the cursor while hovered
 * Off for touch-only devices and prefers-reduced-motion. Transform-only, no React re-renders.
 */
export default function GlobalFx() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    document.documentElement.classList.add("fx-pointer");

    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;
    let raf = 0;
    let last: PointerEvent | null = null;

    const resetTilt = (el: HTMLElement) => {
      el.style.transform = "";
      el.style.removeProperty("--gx");
      el.style.removeProperty("--gy");
      el.classList.remove("is-tilting");
    };
    const resetMag = (el: HTMLElement) => (el.style.transform = "");

    const frame = () => {
      raf = 0;
      const e = last;
      if (!e) return;
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tiltEl && tiltEl !== t) resetTilt(tiltEl);
      tiltEl = t;
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const max = Number(t.dataset.tilt) || 6;
        t.classList.add("is-tilting");
        t.style.transform = `perspective(1100px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`;
        t.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        t.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }
      const mg = (e.target as Element | null)?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (magEl && magEl !== mg) resetMag(magEl);
      magEl = mg;
      if (mg) {
        const r = mg.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        mg.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px)`;
      }
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeaveWindow = () => {
      if (tiltEl) resetTilt(tiltEl);
      if (magEl) resetMag(magEl);
      tiltEl = magEl = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeaveWindow);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeaveWindow);
      cancelAnimationFrame(raf);
      onLeaveWindow();
      document.documentElement.classList.remove("fx-pointer");
    };
  }, []);
  return null;
}
