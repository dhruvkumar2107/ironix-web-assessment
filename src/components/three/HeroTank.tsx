"use client";
import { useEffect, useRef, useState } from "react";
import type { PackStage } from "./packStageEngine";
import { onUserIntent } from "@/lib/idle";

/** A single floating, slowly turning 3D Keeper tank in Keeper Red, used as the hero's showpiece. */
export default function HeroTank({ hex = "#D80E18", className = "" }: { hex?: string; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stage: PackStage | undefined;
    let dead = false;
    const cancel = onUserIntent(async () => {
      const [{ webglAvailable }, { createPackStage }] = await Promise.all([import("./tank3d"), import("./packStageEngine")]);
      if (dead || !host.current || !webglAvailable()) return;
      try {
        stage = createPackStage(host.current, { reduce, plinth: false, spinSpeed: 0.6, fov: 24, drag: false });
        stage.setColors([hex]);
        setOn(true);
      } catch {
        /* decorative */
      }
    });
    return () => {
      dead = true;
      cancel();
      stage?.dispose();
    };
  }, [hex]);
  return (
    <div
      ref={host}
      aria-hidden="true"
      className={`pointer-events-none transition-opacity duration-1000 ${on ? "opacity-100" : "opacity-0"} [filter:drop-shadow(0_30px_40px_rgba(0,0,0,0.8))] ${className}`}
    />
  );
}
