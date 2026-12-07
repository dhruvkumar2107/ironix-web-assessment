import catalog from "@/data/catalog.json";

export type ColorId = "black" | "white" | "green" | "maroon";
export type SizeId = "S" | "M" | "L" | "XL";
export type Tier = 1 | 2 | 3;

export const COLORS = catalog.colors as { id: ColorId; name: string; hex: string }[];
export const SIZES = catalog.sizes as { id: SizeId; chestIn: [number, number]; lengthIn: number }[];
export const MAX_PER_LINE = catalog.maxPerLine;
export const SHOP = "https://ironix.in";

export interface Product {
  handle: string;
  colors: ColorId[];
  tier: Tier;
  title: string;
  price: number;
  compareAt: number;
}

const tierOf = (n: number) => n as Tier;
const tiers = catalog.tiers as Record<string, { label: string; price: number; compareAt: number }>;

export const PRODUCTS: Product[] = catalog.products.map((p) => {
  const t = tiers[String(p.colors.length)];
  const colors = p.colors as ColorId[];
  return {
    handle: p.handle,
    colors,
    tier: tierOf(colors.length),
    title: `${t.label} – ${colors.map(colorName).join(" + ")}`,
    price: t.price,
    compareAt: t.compareAt,
  };
});

export function colorName(id: ColorId | string): string {
  return COLORS.find((c) => c.id === id)?.name ?? id;
}

export function isColor(x: string): x is ColorId {
  return COLORS.some((c) => c.id === x);
}
export function isSize(x: string): x is SizeId {
  return SIZES.some((s) => s.id === x);
}

const key = (colors: ColorId[]) => [...colors].sort().join("|");

/** Units available for a product + size. Sample data, see catalog.json. */
export function stockOf(handle: string, size: SizeId): number {
  const overrides = (catalog.sampleStock as Record<string, Partial<Record<SizeId, number>>>)[handle];
  const v = overrides?.[size];
  return typeof v === "number" ? v : catalog.defaultStock;
}

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");

export interface Alternative {
  kind: "product" | "split" | "size";
  label: string;
  detail: string;
  colors?: ColorId[];
  size?: SizeId;
  price: number;
}

export type PackResult =
  | { status: "empty" }
  | { status: "need-size"; product: Product }
  | { status: "ok"; product: Product; size: SizeId; stock: number; saving: number; perPiece: number }
  | { status: "out-of-stock"; product: Product; size: SizeId; alternatives: Alternative[] }
  | { status: "no-product"; colors: ColorId[]; reason: string; alternatives: Alternative[] };

export function findProduct(colors: ColorId[]): Product | undefined {
  const k = key(colors);
  return PRODUCTS.find((p) => key(p.colors) === k);
}

/** Resolve a colour selection (1–3 picks, repeats allowed) + size to a real IRONIX product. */
export function resolvePack(colors: ColorId[], size: SizeId | null): PackResult {
  if (colors.length === 0) return { status: "empty" };
  const product = findProduct(colors);
  if (!product) {
    return {
      status: "no-product",
      colors,
      reason:
        colors.length === 3
          ? "IRONIX sells 3-packs only as three different colours. There's no trio with a repeated colour in the catalogue."
          : "This combination isn't sold as a single product.",
      alternatives: alternativesFor(colors, size),
    };
  }
  if (!size) return { status: "need-size", product };
  const stock = stockOf(product.handle, size);
  if (stock <= 0) {
    return { status: "out-of-stock", product, size, alternatives: outOfStockAlternatives(product, size) };
  }
  return {
    status: "ok",
    product,
    size,
    stock,
    saving: product.compareAt - product.price,
    perPiece: Math.round(product.price / product.tier),
  };
}

function overlap(a: ColorId[], b: ColorId[]): number {
  const pool = [...b];
  let n = 0;
  for (const c of a) {
    const i = pool.indexOf(c);
    if (i >= 0) {
      n++;
      pool.splice(i, 1);
    }
  }
  return n;
}

function alternativesFor(colors: ColorId[], size: SizeId | null): Alternative[] {
  const out: Alternative[] = [];
  // Closest real products of the same pack size, in stock for the chosen size.
  const same = PRODUCTS.filter((p) => p.tier === colors.length)
    .map((p) => ({ p, score: overlap(colors, p.colors) }))
    .filter(({ p, score }) => score >= colors.length - 1 && (!size || stockOf(p.handle, size) > 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
  for (const { p } of same) {
    out.push({
      kind: "product",
      label: p.colors.map(colorName).join(" + "),
      detail: `Closest real ${p.tier}-pack (swaps one colour)`,
      colors: p.colors,
      price: p.price,
    });
  }
  // Split: a 2-pack + a single keeps the exact colours.
  if (colors.length === 3) {
    const sorted = [...colors].sort();
    const dup = sorted.find((c, i) => sorted.indexOf(c) !== i)!;
    const rest = sorted.filter((c) => c !== dup);
    const single = rest.length ? rest[0] : dup;
    const pair: ColorId[] = [dup, dup];
    const combo = findProduct(pair);
    const one = findProduct([single]);
    if (combo && one) {
      out.push({
        kind: "split",
        label: `${colorName(dup)} ×2 combo + ${colorName(single)} single`,
        detail: "Keeps your exact colours as 2 products",
        colors: [...pair, single],
        price: combo.price + one.price,
      });
    }
  }
  return out;
}

function outOfStockAlternatives(product: Product, size: SizeId): Alternative[] {
  const out: Alternative[] = [];
  for (const s of SIZES) {
    if (s.id !== size && stockOf(product.handle, s.id) > 0) {
      out.push({ kind: "size", label: `Size ${s.id}`, detail: `Same pack, in stock`, size: s.id, colors: product.colors, price: product.price });
    }
  }
  const siblings = PRODUCTS.filter(
    (p) => p.tier === product.tier && p.handle !== product.handle && overlap(p.colors, product.colors) >= product.tier - 1 && stockOf(p.handle, size) > 0,
  ).slice(0, 2);
  for (const p of siblings) {
    out.unshift({ kind: "product", label: p.colors.map(colorName).join(" + "), detail: `Similar pack in ${size}`, colors: p.colors, size, price: p.price });
  }
  return out.slice(0, 3);
}

/* ---------------- Fit finder ---------------- */

export type FitPref = "body" | "relaxed";
export interface FitInput {
  chest: string;
  unit: "in" | "cm";
  pref: FitPref;
}
export type FitResult =
  | { ok: false; error: string }
  | { ok: true; size: SizeId; confidence: number; reasons: string[]; chestIn: number };

export function recommendSize(input: FitInput): FitResult {
  const raw = input.chest.trim().replace(",", ".");
  if (!raw) return { ok: false, error: "Enter your chest measurement." };
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(raw)) return { ok: false, error: "Use numbers only, e.g. 39 or 99.5." };
  const value = parseFloat(raw);
  const chestIn = input.unit === "cm" ? value / 2.54 : value;
  if (chestIn < 28 || chestIn > 56) {
    return {
      ok: false,
      error: input.unit === "cm" ? "That's outside 71 to 142 cm. Check the unit?" : "That's outside 28 to 56 in. Did you mean cm?",
    };
  }
  const reasons: string[] = [];
  let idx = SIZES.findIndex((s) => chestIn >= s.chestIn[0] && chestIn < s.chestIn[1]);
  const top = SIZES[SIZES.length - 1];
  if (chestIn === top.chestIn[1]) idx = SIZES.length - 1;
  let confidence: number;
  if (idx === -1) {
    if (chestIn < SIZES[0].chestIn[0]) {
      idx = 0;
      confidence = 55;
      reasons.push(`${chestIn.toFixed(1)} in is below the chart's smallest range (S: 36 to 38 in). S will fit loosely.`);
    } else {
      idx = SIZES.length - 1;
      confidence = 40;
      reasons.push(`${chestIn.toFixed(1)} in is above XL (42 to 44 in). XL may feel tight; the chart has no larger size.`);
    }
  } else {
    const s = SIZES[idx];
    const mid = (s.chestIn[0] + s.chestIn[1]) / 2;
    const half = (s.chestIn[1] - s.chestIn[0]) / 2;
    confidence = Math.round(96 - (Math.abs(chestIn - mid) / half) * 30);
    reasons.push(`Chest ${chestIn.toFixed(1)} in sits in ${s.id} (${s.chestIn[0]} to ${s.chestIn[1]} in) on the IRONIX size chart.`);
    if (Math.abs(chestIn - s.chestIn[0]) < 0.01 && idx > 0) reasons.push(`You're exactly on the ${SIZES[idx - 1].id}/${s.id} boundary, so the larger size wins.`);
  }
  reasons.push("IRONIX notes the tank is “designed for a body-hugging fit”.");
  if (input.pref === "relaxed") {
    if (idx < SIZES.length - 1) {
      idx += 1;
      reasons.push("You asked for relaxed, so this follows the brand's own advice to size up by one.");
    } else {
      confidence = Math.min(confidence, 45);
      reasons.push("Relaxed fit asked for, but XL is already the largest size.");
    }
  }
  return { ok: true, size: SIZES[idx].id, confidence: Math.max(30, Math.min(96, confidence)), reasons, chestIn };
}

/* ---------------- Share URL ---------------- */

export function encodeShare(colors: ColorId[], size: SizeId | null): string {
  const p = new URLSearchParams();
  if (colors.length) p.set("c", colors.join("."));
  if (size) p.set("s", size);
  return p.toString();
}

export function decodeShare(search: string): { colors: ColorId[]; size: SizeId | null; warnings: string[] } {
  const p = new URLSearchParams(search);
  const warnings: string[] = [];
  const rawC = p.get("c");
  const colors: ColorId[] = [];
  if (rawC) {
    for (const part of rawC.split(".").filter(Boolean)) {
      if (isColor(part) && colors.length < 3) colors.push(part);
      else if (!isColor(part)) warnings.push(`Ignored unknown colour “${part.slice(0, 20)}”.`);
      else warnings.push("A pack holds at most 3 tanks; extra colours were dropped.");
    }
  }
  const rawS = p.get("s");
  let size: SizeId | null = null;
  if (rawS) {
    const up = rawS.toUpperCase();
    if (isSize(up)) size = up;
    else warnings.push(`Ignored unknown size “${rawS.slice(0, 10)}”.`);
  }
  return { colors, size, warnings: Array.from(new Set(warnings)) };
}
