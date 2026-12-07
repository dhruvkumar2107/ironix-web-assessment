export type Pos = { impact: number; effort: number };

export function quadrant(p: Pos): { key: string; label: string } {
  const hiI = p.impact >= 3;
  const loE = p.effort <= 2;
  if (hiI && loE) return { key: "quick", label: "Quick win" };
  if (hiI) return { key: "bet", label: "Big bet" };
  if (loE) return { key: "fill", label: "Fill-in" };
  return { key: "defer", label: "Defer" };
}

/** Priority: impact counts double, effort subtracts. */
export const score = (p: Pos) => p.impact * 2 - p.effort;
