"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { cartTotals, lineLimit, useCart } from "@/lib/cart";
import { COLORS, formatINR, SHOP } from "@/lib/pack";
import Tank from "./Tank";

const hex = (id: string) => COLORS.find((c) => c.id === id)?.hex ?? "#777";

export default function CartDrawer({ contained }: { contained: boolean }) {
  const { lines, open, setOpen, setQty, remove, clear } = useCart();
  const [note, setNote] = useState("");
  const [showPayload, setShowPayload] = useState(false);
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const t = cartTotals(lines);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>("button, input, a[href], [tabindex='0']");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, setOpen]);

  const change = (id: string, qty: number) => {
    const r = setQty(id, qty);
    if (!r.ok) setNote(r.error);
    else if (r.capped) setNote(`Capped at ${r.qty}: that's the per-order limit for this pack (sample stock).`);
    else setNote(r.qty === 0 ? "Removed from cart." : "");
  };

  const payload = JSON.stringify({ items: lines.map((l) => ({ id: `<variant id of ${l.handle} / ${l.size}>`, quantity: l.qty })) }, null, 2);
  const pos = contained ? "absolute" : "fixed";

  return (
    <AnimatePresence>
      {open ? (
        <>
          <m.div
            className={`${pos} inset-0 z-40 bg-forge/70`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className={`${pos} inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-bone/15 bg-iron`}
            initial={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.1, 1] }}
          >
            <div className="flex items-center justify-between border-b border-bone/10 px-5 py-4">
              <h3 id="cart-title" className="display text-2xl">
                Cart <span className="font-sans text-sm font-normal text-ash">({t.count})</span>
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="px-2 py-1 font-mono text-xs text-bone/80 hover:text-ember" aria-label="Close cart">
                Close ✕
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex -space-x-4 opacity-40">
                  <Tank hex="#2a2825" size={48} />
                  <Tank hex="#2a2825" size={48} />
                </div>
                <p className="mt-4 font-semibold">Your cart is empty.</p>
                <p className="mt-1 text-sm text-ash">Pick 2 or 3 colours to unlock the pack price.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-5 bg-ember px-4 py-2 text-sm font-semibold text-forge">
                  Build a pack
                </button>
              </div>
            ) : (
              <>
                <ul className="code-scroll flex-1 divide-y divide-bone/10 overflow-y-auto px-5">
                  {lines.map((l) => {
                    const limit = lineLimit(l.handle, l.size);
                    return (
                      <li key={l.id} className="py-4">
                        <div className="flex gap-3">
                          <div className="flex -space-x-5">
                            {l.colors.map((c, i) => (
                              <Tank key={i} hex={hex(c)} size={34} />
                            ))}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium leading-snug">{l.title}</p>
                            <p className="font-mono text-[11px] text-ash">
                              Size {l.size} · {formatINR(l.price)}
                            </p>
                          </div>
                          <p className="text-sm font-semibold">{formatINR(l.price * l.qty)}</p>
                        </div>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="flex items-center border border-bone/20" role="group" aria-label={`Quantity for ${l.title} size ${l.size}`}>
                            <button type="button" className="h-8 w-8 hover:text-ember" onClick={() => change(l.id, l.qty - 1)} aria-label="Decrease quantity">
                              −
                            </button>
                            <input
                              aria-label="Quantity"
                              inputMode="numeric"
                              value={l.qty}
                              onChange={(e) => {
                                const v = e.target.value.trim();
                                if (v === "") return;
                                change(l.id, Number(v));
                              }}
                              className="h-8 w-10 bg-transparent text-center text-sm focus:outline-none"
                            />
                            <button
                              type="button"
                              className="h-8 w-8 hover:text-ember disabled:cursor-not-allowed disabled:opacity-30"
                              onClick={() => change(l.id, l.qty + 1)}
                              disabled={l.qty >= limit}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-mono text-[10px] text-ash">max {limit}</span>
                          <button type="button" onClick={() => (remove(l.id), setNote("Removed from cart."))} className="ml-auto text-xs text-ash underline-offset-2 hover:text-redsoft hover:underline">
                            Remove
                          </button>
                        </div>
                        <a href={`${SHOP}/products/${l.handle}`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block font-mono text-[10px] text-ash hover:text-ember">
                          /products/{l.handle} ↗
                        </a>
                      </li>
                    );
                  })}
                </ul>
                <div className="border-t border-bone/10 px-5 py-4">
                  <dl className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ash">Tanks</dt>
                      <dd>{t.pieces}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ash">You save vs compare-at</dt>
                      <dd className="text-greensoft">{formatINR(t.saving)}</dd>
                    </div>
                    <div className="flex justify-between text-base font-semibold">
                      <dt>Subtotal</dt>
                      <dd>{formatINR(t.subtotal)}</dd>
                    </div>
                  </dl>
                  <button type="button" onClick={() => setShowPayload((s) => !s)} aria-expanded={showPayload} className="mt-4 w-full bg-ember py-3 font-semibold text-forge">
                    {showPayload ? "Hide" : "Checkout (demo): show"} the /cart/add.js request
                  </button>
                  {showPayload ? (
                    <pre className="code-scroll mt-3 max-h-40 overflow-auto bg-forge p-3 font-mono text-[11px] text-bone/85" tabIndex={0}>
                      {`POST /cart/add.js\n${payload}`}
                    </pre>
                  ) : null}
                  <button type="button" onClick={() => (clear(), setNote("Cart cleared."))} className="mt-3 text-xs text-ash hover:text-redsoft">
                    Clear cart
                  </button>
                </div>
              </>
            )}
            <p className="sr-only" aria-live="polite">
              {note}
            </p>
            {note ? <p className="border-t border-bone/10 px-5 py-2 text-xs text-ember">{note}</p> : null}
          </m.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
