"use client";
import { create } from "zustand";
import plan from "@/data/plan.json";
import { score, type Pos } from "./priority";
export { quadrant, score } from "./priority";

export type Task = (typeof plan.roadmap)[number];

interface PlanState {
  pos: Record<string, Pos>;
  focus: string | null;
  move: (id: string, p: Pos) => void;
  setFocus: (id: string | null) => void;
  reset: () => void;
}

const initial = () => Object.fromEntries(plan.roadmap.map((t) => [t.id, { impact: t.impact, effort: t.effort }]));
const clamp = (n: number) => Math.max(1, Math.min(5, Math.round(n)));

export const usePlan = create<PlanState>()((set) => ({
  pos: initial(),
  focus: "T2",
  move: (id, p) => set((s) => ({ pos: { ...s.pos, [id]: { impact: clamp(p.impact), effort: clamp(p.effort) } } })),
  setFocus: (id) => set({ focus: id }),
  reset: () => set({ pos: initial() }),
}));

export function ranked(pos: Record<string, Pos>) {
  return plan.roadmap
    .map((t, i) => ({ t, i, p: pos[t.id] }))
    .sort((a, b) => score(b.p) - score(a.p) || a.i - b.i);
}
