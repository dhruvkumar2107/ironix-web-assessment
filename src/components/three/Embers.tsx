"use client";
import { useEffect, useRef } from "react";
import { onUserIntent } from "@/lib/idle";

/** Hero background: forge embers in WebGL. Loads on first interaction; skipped for reduced motion or no WebGL. */
export default function Embers({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dispose: (() => void) | undefined;
    let dead = false;
    const cancel = onUserIntent(async () => {
      const [{ webglAvailable }, { createEmbers }] = await Promise.all([import("./tank3d"), import("./embersEngine")]);
      if (dead || !host.current || !webglAvailable()) return;
      try {
        const small = window.innerWidth < 768;
        dispose = createEmbers(host.current, { count: small ? 220 : 560 }).dispose;
      } catch {
        /* decorative only */
      }
    });
    return () => {
      dead = true;
      cancel();
      dispose?.();
    };
  }, []);
  return <div ref={host} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />;
}
