"use client";
import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MAX_PER_LINE, stockOf, type ColorId, type SizeId, PRODUCTS } from "./pack";

export interface CartLine {
  id: string; // handle:size
  handle: string;
  title: string;
  colors: ColorId[];
  size: SizeId;
  qty: number;
  price: number;
  compareAt: number;
}

export type AddOutcome = { ok: true; capped: boolean; qty: number } | { ok: false; error: string };

interface CartState {
  lines: CartLine[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (handle: string, size: SizeId, qty?: number) => AddOutcome;
  setQty: (id: string, qty: number) => AddOutcome;
  remove: (id: string) => void;
  clear: () => void;
}

export const lineLimit = (handle: string, size: SizeId) => Math.min(MAX_PER_LINE, stockOf(handle, size));

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      setOpen: (v) => set({ open: v }),
      add: (handle, size, qty = 1) => {
        const p = PRODUCTS.find((x) => x.handle === handle);
        if (!p) return { ok: false, error: "Unknown product." };
        if (!Number.isInteger(qty) || qty < 1) return { ok: false, error: "Quantity must be a whole number of at least 1." };
        const limit = lineLimit(handle, size);
        if (limit <= 0) return { ok: false, error: `Size ${size} is out of stock.` };
        const id = `${handle}:${size}`;
        const existing = get().lines.find((l) => l.id === id);
        const want = (existing?.qty ?? 0) + qty;
        const next = Math.min(want, limit);
        if (existing && existing.qty >= limit) {
          return { ok: false, error: `Limit reached: max ${limit} of this pack per order.` };
        }
        set({
          lines: existing
            ? get().lines.map((l) => (l.id === id ? { ...l, qty: next } : l))
            : [...get().lines, { id, handle, title: p.title, colors: p.colors, size, qty: next, price: p.price, compareAt: p.compareAt }],
        });
        return { ok: true, capped: next < want, qty: next };
      },
      setQty: (id, qty) => {
        const line = get().lines.find((l) => l.id === id);
        if (!line) return { ok: false, error: "Line not found." };
        if (!Number.isFinite(qty) || !Number.isInteger(qty)) return { ok: false, error: "Enter a whole number." };
        if (qty < 1) {
          get().remove(id);
          return { ok: true, capped: false, qty: 0 };
        }
        const limit = lineLimit(line.handle, line.size);
        const next = Math.min(qty, limit);
        set({ lines: get().lines.map((l) => (l.id === id ? { ...l, qty: next } : l)) });
        return { ok: true, capped: next < qty, qty: next };
      },
      remove: (id) => set({ lines: get().lines.filter((l) => l.id !== id) }),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "ironix-pack-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      version: 1,
      // Rehydrated in an effect (see useCartHydration) so SSR and first client render match.
      skipHydration: true,
      // Drop corrupted or stale lines instead of crashing on refresh.
      merge: (persisted, current) => {
        const raw = (persisted as { lines?: unknown })?.lines;
        const lines = Array.isArray(raw)
          ? (raw as CartLine[]).filter(
              (l) => l && typeof l.id === "string" && PRODUCTS.some((p) => p.handle === l.handle) && Number.isInteger(l.qty) && l.qty > 0,
            )
          : [];
        return { ...current, lines };
      },
    },
  ),
);

export const cartTotals = (lines: CartLine[]) => {
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const compare = lines.reduce((a, l) => a + l.compareAt * l.qty, 0);
  const pieces = lines.reduce((a, l) => a + l.colors.length * l.qty, 0);
  return { subtotal, saving: compare - subtotal, pieces, count: lines.reduce((a, l) => a + l.qty, 0) };
};

/** Load the persisted cart after mount; returns true once ready. */
export function useCartHydration() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const done = () => setReady(true);
    const unsub = useCart.persist.onFinishHydration(done);
    if (useCart.persist.hasHydrated()) done();
    else void useCart.persist.rehydrate();
    return unsub;
  }, []);
  return ready;
}
