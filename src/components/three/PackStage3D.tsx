"use client";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import Tank from "../prototype/Tank";
import type { PackStage } from "./packStageEngine";
import { onUserIntent } from "@/lib/idle";

export interface PackStageHandle {
  spin(): void;
}

/**
 * Live 3D preview of the pack. three.js loads on the visitor's first interaction (pointer, key,
 * touch or scroll), so it never competes with first paint. Until then, and without WebGL,
 * a 2D fan of the same tanks stands in.
 */
const PackStage3D = forwardRef<PackStageHandle, { hexes: string[]; label: string }>(function PackStage3D({ hexes, label }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<PackStage | null>(null);
  const hexRef = useRef(hexes);
  const [live, setLive] = useState(false);
  const reduce = !!useReducedMotion();
  hexRef.current = hexes;

  useImperativeHandle(ref, () => ({ spin: () => stage.current?.spin() }), []);

  useEffect(() => {
    let dead = false;
    const cancel = onUserIntent(async () => {
      const [{ webglAvailable }, { createPackStage }] = await Promise.all([import("./tank3d"), import("./packStageEngine")]);
      if (dead || !host.current || !webglAvailable()) return;
      try {
        stage.current = createPackStage(host.current, { reduce });
        stage.current.setColors(hexRef.current);
        setLive(true);
      } catch {
        /* keep the 2D fallback */
      }
    });
    return () => {
      dead = true;
      cancel();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [reduce]);

  const key = hexes.join(",");
  useEffect(() => {
    stage.current?.setColors(hexes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div className="relative h-52 overflow-hidden rounded-sm border border-bone/10 bg-[radial-gradient(ellipse_at_50%_85%,rgba(255,178,36,0.16),transparent_60%),radial-gradient(ellipse_at_50%_0%,rgba(216,14,24,0.12),transparent_55%)]">
      <div ref={host} className="absolute inset-0" />
      {!live ? (
        <div className="absolute inset-0 flex items-end justify-center pb-6" aria-hidden="true">
          {hexes.length ? (
            <div className="flex -space-x-6">
              {hexes.map((h, i) => (
                <Tank key={i} hex={h} size={86} className={i === 1 ? "relative z-10 -translate-y-2" : "opacity-90"} />
              ))}
            </div>
          ) : (
            <Tank hex="#2a2723" size={86} className="opacity-60" />
          )}
        </div>
      ) : null}
      <p className="pointer-events-none absolute left-3 top-2 font-mono text-[10px] text-ash">
        {live ? "3D preview · drag to spin" : "Preview"}
      </p>
      <p className="sr-only">{label}</p>
    </div>
  );
});

export default PackStage3D;
