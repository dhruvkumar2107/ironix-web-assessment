"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useRouter } from "next/navigation";
import { SECTIONS } from "@/data/nav";
import audit from "@/data/audit.json";
import { scrollToId } from "./SmoothScroll";

type Cmd = { id: string; label: string; hint: string; run: () => void };

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const commands = useMemo<Cmd[]>(() => {
    const go = (id: string) => () => {
      onClose();
      if (location.pathname !== "/") router.push(`/#${id}`);
      else setTimeout(() => scrollToId(id), 30);
    };
    return [
      ...SECTIONS.map((s) => ({ id: `s-${s.id}`, label: s.label, hint: `Sheet ${s.n}`, run: go(s.id) })),
      ...audit.findings.map((f) => ({
        id: `f-${f.id}`,
        label: `${f.id}: ${f.title}`,
        hint: "Finding",
        run: () => {
          onClose();
          window.dispatchEvent(new CustomEvent("ironix:finding", { detail: f.id }));
          setTimeout(() => scrollToId("audit"), 30);
        },
      })),
      { id: "p-full", label: "Open the prototype full-screen", hint: "Route", run: () => (onClose(), router.push("/prototype")) },
      { id: "p-report", label: "Open the 3-page SEO report", hint: "Route", run: () => (onClose(), router.push("/report")) },
      {
        id: "p-pdf",
        label: "Download the SEO report as PDF",
        hint: "File",
        run: () => {
          onClose();
          window.open("/ironix-seo-report.pdf", "_blank", "noopener");
        },
      },
      {
        id: "p-tour",
        label: "Start the guided tour",
        hint: "Tour",
        run: () => {
          onClose();
          window.dispatchEvent(new CustomEvent("ironix:tour"));
        },
      },
    ];
  }, [onClose, router]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return commands;
    return commands.filter((c) => (c.label + " " + c.hint).toLowerCase().includes(t));
  }, [q, commands]);

  useEffect(() => {
    if (open) {
      restoreRef.current = document.activeElement as HTMLElement;
      setQ("");
      setI(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    } else restoreRef.current?.focus?.();
  }, [open]);

  useEffect(() => setI(0), [q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return onClose();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setI((v) => Math.min(v + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setI((v) => Math.max(v - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[i]?.run();
    } else if (e.key === "Tab") {
      e.preventDefault(); // focus stays in the palette
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-forge/70 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label="Jump to a sheet, finding or action"
            className="w-full max-w-xl border border-bone/20 bg-iron shadow-2xl"
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0.7, 0.1, 1] }}
            onKeyDown={onKey}
          >
            <label htmlFor="cmdk" className="sr-only">
              Search commands
            </label>
            <input
              id="cmdk"
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Type a sheet, finding or action…"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={results[i] ? `cmd-${results[i].id}` : undefined}
              autoComplete="off"
              className="w-full border-b border-bone/15 bg-transparent px-4 py-4 text-base text-bone placeholder:text-ash focus:outline-none"
            />
            <ul id="cmdk-list" role="listbox" aria-label="Commands" className="code-scroll max-h-[50vh] overflow-y-auto py-2">
              {results.length === 0 ? (
                <li className="px-4 py-6 text-sm text-ash" role="option" aria-selected="false" aria-disabled="true">
                  Nothing matches “{q}”. Try “audit”, “pdf” or “A2”.
                </li>
              ) : (
                results.map((c, idx) => (
                  <li
                    key={c.id}
                    id={`cmd-${c.id}`}
                    role="option"
                    aria-selected={idx === i}
                    onMouseEnter={() => setI(idx)}
                    onClick={() => c.run()}
                    className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-sm ${
                      idx === i ? "bg-ember text-forge" : "text-bone/90"
                    }`}
                  >
                    <span className="truncate">{c.label}</span>
                    <span className={`shrink-0 font-mono text-[11px] ${idx === i ? "text-forge/75" : "text-ash"}`}>{c.hint}</span>
                  </li>
                ))
              )}
            </ul>
            <p className="border-t border-bone/10 px-4 py-2 font-mono text-[11px] text-ash">↑↓ move · Enter open · Esc close</p>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
