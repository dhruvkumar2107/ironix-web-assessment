"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SECTIONS } from "@/data/nav";
import dynamic from "next/dynamic";

const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

export default function Nav() {
  const [active, setActive] = useState("scan");
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => {
    if (open) setEverOpened(true);
  }, [open]);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      io.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <header className="no-print fixed inset-x-0 top-0 z-40 border-b border-bone/10 bg-forge/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="display text-xl tracking-wide">Ironix</span>
            <span className="font-mono text-xs text-ember">R02</span>
          </Link>
          <nav aria-label="Sheets" className="ml-4 hidden flex-1 lg:block">
            <ul className="flex items-center gap-0.5 xl:gap-1">
              {SECTIONS.slice(1).map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={active === s.id ? "true" : undefined}
                    className={`whitespace-nowrap rounded-sm px-1.5 py-1.5 text-[13px] transition-colors xl:px-2 ${
                      active === s.id ? "bg-bone text-forge" : "text-bone/75 hover:text-bone"
                    }`}
                  >
                    <span className="mr-1 hidden font-mono text-[10px] opacity-70 xl:inline">{s.n}</span>
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border border-bone/25 px-3 py-1.5 text-sm text-bone/85 hover:border-ember hover:text-bone lg:ml-0"
            aria-haspopup="dialog"
          >
            Jump to
            <kbd className="font-mono text-[11px] text-ash">Ctrl K</kbd>
          </button>
        </div>
      </header>
      {open || everOpened ? <CommandPalette open={open} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
