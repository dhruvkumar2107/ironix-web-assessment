"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import catalog from "@/data/catalog.json";
import { cartTotals, lineLimit, useCart, useCartHydration } from "@/lib/cart";
import {
  COLORS,
  SIZES,
  colorName,
  decodeShare,
  encodeShare,
  findProduct,
  formatINR,
  resolvePack,
  SHOP,
  stockOf,
  type Alternative,
  type ColorId,
  type SizeId,
} from "@/lib/pack";
import CartDrawer from "./CartDrawer";
import FitFinder from "./FitFinder";
import Tank from "./Tank";

const hex = (id: ColorId) => COLORS.find((c) => c.id === id)!.hex;
const TIERS = catalog.tiers as Record<string, { label: string; price: number; compareAt: number }>;

function Burst({ k }: { k: number }) {
  // Small celebratory burst on add-to-cart. Skipped for reduced motion by the caller.
  const bits = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2, d: 40 + ((i * 37) % 30), c: ["#FFB224", "#EFE8D8", "#D80E18", "#4FBF8A"][i % 4] })), []);
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true" key={k}>
      {bits.map((b, i) => (
        <m.i
          key={i}
          className="absolute h-1.5 w-1.5"
          style={{ background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: Math.cos(b.a) * b.d, y: Math.sin(b.a) * b.d, opacity: 0, rotate: 180 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ))}
    </span>
  );
}

export default function PackBuilder({ mode }: { mode: "embedded" | "page" }) {
  const ready = useCartHydration();
  const reduce = useReducedMotion();
  const [colors, setColors] = useState<ColorId[]>([]);
  const [size, setSize] = useState<SizeId | null>(null);
  const [qty, setQty] = useState(1);
  const [fit, setFit] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "warn" | "err"; text: string } | null>(null);
  const [burst, setBurst] = useState(0);
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");
  const loadedRef = useRef(false);
  const { lines, add, setOpen } = useCart();
  const t = cartTotals(lines);
  const uid = mode === "page" ? "pg" : "em";
  // Standalone page: steps sit under the h1. Embedded: under the prototype sheet's h2.
  const H = mode === "page" ? "h2" : "h3";

  // Load shared state from the URL (page mode only), sanitising bad params.
  useEffect(() => {
    if (mode !== "page" || loadedRef.current) return;
    loadedRef.current = true;
    const d = decodeShare(window.location.search);
    if (d.colors.length) setColors(d.colors);
    if (d.size) setSize(d.size);
    if (d.warnings.length) setMsg({ tone: "warn", text: `Shared link fixed: ${d.warnings.join(" ")}` });
    else if (d.colors.length) setMsg({ tone: "ok", text: "Loaded a shared pack." });
  }, [mode]);

  // Keep the URL in sync so any state can be shared or refreshed.
  useEffect(() => {
    if (mode !== "page" || !loadedRef.current) return;
    const q = encodeShare(colors, size);
    const url = `${window.location.pathname}${q ? `?${q}` : ""}`;
    window.history.replaceState(null, "", url);
  }, [colors, size, mode]);

  const result = resolvePack(colors, size);

  const pick = (c: ColorId) => {
    if (colors.length >= 3) {
      setMsg({ tone: "warn", text: "A pack holds up to 3 tanks. Remove one to swap a colour." });
      return;
    }
    setColors([...colors, c]);
    setQty(1);
    setMsg(null);
  };
  const unpick = (i: number) => {
    setColors(colors.filter((_, k) => k !== i));
    setQty(1);
    setMsg(null);
  };

  const applyAlt = (a: Alternative) => {
    if (a.kind === "split" && a.colors && size) {
      const [x, y, z] = a.colors;
      const combo = findProduct([x, y])!;
      const one = findProduct([z])!;
      const r1 = add(combo.handle, size, 1);
      const r2 = add(one.handle, size, 1);
      if (r1.ok && r2.ok) {
        setMsg({ tone: "ok", text: `Added ${combo.title} and ${one.title} (size ${size}).` });
        setOpen(true);
      } else setMsg({ tone: "err", text: (!r1.ok ? r1.error : !r2.ok ? r2.error : "") || "Couldn't add both." });
      return;
    }
    if (a.kind === "split" && !size) {
      setMsg({ tone: "warn", text: "Pick a size first, then add the split." });
      return;
    }
    if (a.colors) setColors(a.colors);
    if (a.size) setSize(a.size);
    setMsg({ tone: "ok", text: `Switched to ${a.label}${a.size ? ` in ${a.size}` : ""}.` });
  };

  const addToCart = () => {
    if (result.status !== "ok") return;
    const r = add(result.product.handle, result.size, qty);
    if (!r.ok) {
      setMsg({ tone: "err", text: r.error });
      return;
    }
    setMsg({
      tone: r.capped ? "warn" : "ok",
      text: r.capped ? `Added, but capped at ${r.qty} in cart: max ${lineLimit(result.product.handle, result.size)} per order.` : `Added ${result.product.title}, size ${result.size}.`,
    });
    if (!reduce) setBurst((b) => b + 1);
    setOpen(true);
  };

  const share = useCallback(async () => {
    const url = `${window.location.origin}/prototype?${encodeShare(colors, size)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareState("copied");
    } catch {
      setShareState("failed");
    }
    setTimeout(() => setShareState("idle"), 2000);
  }, [colors, size]);

  const nextTier = colors.length < 3 ? TIERS[String(colors.length + 1)] : null;
  const curTier = colors.length ? TIERS[String(colors.length)] : null;
  const perPieceNow = curTier ? Math.round(curTier.price / colors.length) : null;
  const perPieceNext = nextTier ? Math.round(nextTier.price / (colors.length + 1)) : null;
  const sizeStock = (s: SizeId) => {
    const p = colors.length ? findProduct(colors) : null;
    return p ? stockOf(p.handle, s) : null;
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-forge text-bone">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-bone/10 px-4 py-3">
        <p className="display text-lg tracking-wide">
          Keeper <span className="text-ember">pack builder</span>
        </p>
        <button type="button" onClick={() => setOpen(true)} className="relative flex items-center gap-2 border border-bone/25 px-3 py-1.5 text-sm hover:border-ember" >
          Cart
          <span className="min-w-5 bg-ember px-1 text-center font-mono text-xs text-forge">{ready ? t.count : 0}</span>
          <span className="sr-only"> items, open cart</span>
        </button>
      </div>

      <div className="code-scroll flex-1 overflow-y-auto px-4 pb-10 pt-5">
        {/* Step 1 */}
        <H className="font-mono text-[11px] text-ash">1 · Pick up to 3 tanks (repeats allowed)</H>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => pick(c.id)}
              aria-label={`Add ${c.name}`}
              aria-disabled={colors.length >= 3}
              className={`group flex flex-col items-center border px-1 pb-2 pt-3 transition-colors ${colors.length >= 3 ? "border-bone/10 opacity-50" : "border-bone/20 hover:border-ember"}`}
            >
              <Tank hex={c.hex} size={44} className="transition-transform group-hover:-translate-y-0.5" />
              <span className="mt-1 text-xs">{c.name}</span>
            </button>
          ))}
        </div>

        {/* Slots */}
        <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Your pack">
          {[0, 1, 2].map((i) => {
            const c = colors[i];
            return (
              <li key={i} className={`relative flex h-24 items-center justify-center border ${c ? "border-bone/25 bg-iron" : "border-dashed border-bone/20"}`}>
                <AnimatePresence mode="popLayout">
                  {c ? (
                    <m.div key={`${c}-${i}`} initial={reduce ? false : { y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex flex-col items-center">
                      <Tank hex={hex(c)} size={40} />
                      <button type="button" onClick={() => unpick(i)} className="mt-1 text-[11px] text-ash hover:text-redsoft" aria-label={`Remove ${colorName(c)} from slot ${i + 1}`}>
                        {colorName(c)} ✕
                      </button>
                    </m.div>
                  ) : (
                    <span className="font-mono text-[11px] text-ash">Slot {i + 1}</span>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        {/* Price ladder */}
        <div className="mt-4 grid grid-cols-3 border border-bone/15 text-center" aria-label="Bundle pricing observed on ironix.in">
          {["1", "2", "3"].map((k) => {
            const tier = TIERS[k];
            const on = String(colors.length) === k;
            return (
              <div key={k} className={`relative px-1 py-2 ${on ? "text-forge" : ""}`}>
                {on ? <m.span layoutId={`tier-${uid}`} className="absolute inset-0 bg-bone" transition={{ type: "spring", stiffness: 500, damping: 38 }} aria-hidden="true" /> : null}
                <p className={`relative font-mono text-[10px] ${on ? "text-forge/75" : "text-ash"}`}>{k === "1" ? "Single" : `Any ${k}`}</p>
                <p className="relative text-sm font-semibold">{formatINR(tier.price)}</p>
                <p className={`relative text-[10px] line-through ${on ? "text-forge/70" : "text-ash"}`}>{formatINR(tier.compareAt)}</p>
              </div>
            );
          })}
        </div>
        {nextTier && perPieceNext && perPieceNow ? (
          <p className="mt-2 text-xs text-greensoft">
            Add one more and each tank drops from {formatINR(perPieceNow)} to {formatINR(perPieceNext)}.
          </p>
        ) : null}

        {/* Step 2 */}
        <div className="mt-6 flex items-baseline justify-between">
          <H className="font-mono text-[11px] text-ash">2 · Size</H>
          <button type="button" onClick={() => setFit((f) => !f)} aria-expanded={fit} className="text-xs text-ember underline-offset-2 hover:underline">
            {fit ? "Hide fit finder" : "Not sure? Find my size"}
          </button>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Size">
          {SIZES.map((s) => {
            const st = sizeStock(s.id);
            const out = st === 0;
            const on = size === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`Size ${s.id}, chest ${s.chestIn[0]} to ${s.chestIn[1]} inches${out ? ", out of stock for this pack" : ""}`}
                onClick={() => {
                  setSize(s.id);
                  setQty(1);
                  setMsg(null);
                }}
                className={`relative border py-2 text-sm font-semibold ${on ? "border-ember bg-ember text-forge" : "border-bone/25 hover:border-bone"} ${out && !on ? "text-ash line-through" : ""}`}
              >
                {s.id}
                <span className={`block font-mono text-[9px] font-normal ${on ? "text-forge/70" : "text-ash"}`}>
                  {out ? "sold out" : `${s.chestIn[0]}–${s.chestIn[1]}"`}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-ash">“{catalog.fitNote}” (ironix.in)</p>
        {fit ? (
          <div className="mt-3">
            <FitFinder
              idPrefix={`fit-${uid}`}
              onUse={(s) => {
                setSize(s);
                setFit(false);
                setMsg({ tone: "ok", text: `Size ${s} selected from the fit finder.` });
              }}
            />
          </div>
        ) : null}

        {/* Step 3: result */}
        <H className="mt-6 font-mono text-[11px] text-ash">3 · Your product</H>
        <div className="mt-2 border border-bone/15 bg-iron p-4" aria-live="polite">
          {result.status === "empty" && <p className="text-sm text-bone/80">Pick a colour to start. Two tanks unlock {formatINR(TIERS["2"].price)}, three unlock {formatINR(TIERS["3"].price)}.</p>}

          {(result.status === "need-size" || result.status === "ok" || result.status === "out-of-stock") && (
            <div>
              <p className="text-base font-semibold leading-snug">{result.product.title}</p>
              <a href={`${SHOP}/products/${result.product.handle}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[11px] text-ash hover:text-ember">
                ironix.in/products/{result.product.handle} ↗
              </a>
            </div>
          )}

          {result.status === "need-size" && <p className="mt-3 text-sm text-ember">Choose a size to see stock and add to cart.</p>}

          {result.status === "ok" && (
            <div className="mt-3">
              <p className="flex items-baseline gap-2">
                <span className="display text-3xl">{formatINR(result.product.price)}</span>
                <span className="text-sm text-ash line-through">{formatINR(result.product.compareAt)}</span>
                <span className="text-sm text-greensoft">save {formatINR(result.saving)}</span>
              </p>
              <p className="text-xs text-ash">
                {formatINR(result.perPiece)} per tank · size {result.size}
                {result.stock <= 3 ? <span className="text-ember"> · only {result.stock} left (sample stock)</span> : null}
              </p>
              <div className="relative mt-3 flex items-center gap-2">
                <div className="flex items-center border border-bone/25" role="group" aria-label="Quantity">
                  <button type="button" className="h-10 w-9 hover:text-ember disabled:opacity-30" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
                    −
                  </button>
                  <span className="w-8 text-center text-sm" aria-live="polite" aria-label={`Quantity ${qty}`}>
                    {qty}
                  </span>
                  <button
                    type="button"
                    className="h-10 w-9 hover:text-ember disabled:opacity-30"
                    onClick={() => {
                      const lim = lineLimit(result.product.handle, result.size);
                      if (qty >= lim) setMsg({ tone: "warn", text: `Max ${lim} of this pack per order.` });
                      else setQty(qty + 1);
                    }}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button type="button" onClick={addToCart} className="relative h-10 flex-1 bg-ember font-semibold text-forge transition-transform active:scale-[0.98]">
                  Add to cart · {formatINR(result.product.price * qty)}
                  {burst ? <Burst k={burst} /> : null}
                </button>
              </div>
            </div>
          )}

          {result.status === "out-of-stock" && (
            <div className="mt-3">
              <p className="text-sm text-redsoft">Size {result.size} is sold out for this pack (sample stock).</p>
              <AltList alts={result.alternatives} onPick={applyAlt} />
            </div>
          )}

          {result.status === "no-product" && (
            <div>
              <p className="font-semibold">No matching product</p>
              <p className="mt-1 text-sm text-bone/80">{result.reason}</p>
              <AltList alts={result.alternatives} onPick={applyAlt} />
            </div>
          )}
        </div>

        {msg ? (
          <p role="status" className={`mt-3 text-sm ${msg.tone === "err" ? "text-redsoft" : msg.tone === "warn" ? "text-ember" : "text-greensoft"}`}>
            {msg.text}
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-bone/10 pt-4">
          <button type="button" onClick={share} disabled={!colors.length} className="border border-bone/25 px-3 py-1.5 text-sm hover:border-ember disabled:opacity-40">
            {shareState === "copied" ? "Link copied ✓" : shareState === "failed" ? "Copy blocked" : "Copy share link"}
          </button>
          {colors.length ? (
            <button type="button" onClick={() => (setColors([]), setSize(null), setMsg(null))} className="text-sm text-ash hover:text-bone">
              Start over
            </button>
          ) : null}
          <span className="ml-auto font-mono text-[10px] text-ash">Prices observed 7 Dec 2026 · stock is sample</span>
        </div>
      </div>
      <CartDrawer contained={mode === "embedded"} />
    </div>
  );
}

function AltList({ alts, onPick }: { alts: Alternative[]; onPick: (a: Alternative) => void }) {
  if (!alts.length) return <p className="mt-2 text-sm text-ash">No close alternative is in stock. Try another size.</p>;
  return (
    <ul className="mt-3 space-y-2">
      {alts.map((a) => (
        <li key={a.kind + a.label + (a.size ?? "")}>
          <button type="button" onClick={() => onPick(a)} className="flex w-full items-center gap-3 border border-bone/20 px-3 py-2 text-left hover:border-ember">
            {a.colors ? (
              <span className="flex -space-x-4" aria-hidden="true">
                {a.colors.map((c, i) => (
                  <Tank key={i} hex={hex(c)} size={26} />
                ))}
              </span>
            ) : null}
            <span className="flex-1">
              <span className="block text-sm">{a.label}</span>
              <span className="block text-[11px] text-ash">{a.detail}</span>
            </span>
            <span className="text-sm font-semibold">{formatINR(a.price)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
