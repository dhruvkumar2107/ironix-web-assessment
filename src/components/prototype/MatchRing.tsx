"use client";
import { m, useReducedMotion } from "framer-motion";

/** Animated confidence ring for the fit recommendation. */
export default function MatchRing({ value, label }: { value: number; label: string }) {
  const reduce = useReducedMotion();
  const r = 34;
  const c = 2 * Math.PI * r;
  const color = value >= 75 ? "#4FBF8A" : value >= 55 ? "#FFB224" : "#FF5A4E";
  return (
    <div className="relative h-24 w-24 shrink-0" role="img" aria-label={`${label}, ${value}% match`}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(239,232,216,0.12)" strokeWidth="7" />
        <m.circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: reduce ? 0 : 0.9, ease: [0.2, 0.7, 0.1, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className="display text-3xl leading-none">{label}</span>
        <span className="font-mono text-[10px] text-ash">{value}%</span>
      </div>
    </div>
  );
}
