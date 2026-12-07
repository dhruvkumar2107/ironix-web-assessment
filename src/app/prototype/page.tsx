import type { Metadata } from "next";
import Link from "next/link";
import PackBuilder from "@/components/prototype/PackBuilder";

export const metadata: Metadata = {
  title: "Keeper Pack Builder prototype",
  description: "Working prototype: build any 1 to 3 colour IRONIX Keeper pack, resolve it to the real product, and handle sold-out sizes, invalid input and shared links.",
  alternates: { canonical: "/prototype" },
};

export default function PrototypePage() {
  return (
    <main id="main" className="grid-paper relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_0%,rgba(255,178,36,0.12),transparent_70%),radial-gradient(ellipse_60%_45%_at_50%_100%,rgba(216,14,24,0.16),transparent_70%)]" />
      <div className="relative mx-auto flex min-h-screen max-w-[520px] flex-col px-3 py-4 sm:py-8">
        <div className="mb-3 flex items-center justify-between px-1">
          <Link href="/#prototype" className="font-mono text-xs text-ash hover:text-ember">
            ← Back to the portal
          </Link>
          <span className="font-mono text-[11px] text-ash">Sheet 07 · prototype</span>
        </div>
        <h1 className="sr-only">Keeper Pack Builder prototype</h1>
        <div className="relative min-h-[720px] flex-1 overflow-hidden border border-bone/20 shadow-[0_50px_120px_-40px_rgba(0,0,0,1),0_0_0_1px_rgba(255,178,36,0.08)]">
          <PackBuilder mode="page" />
        </div>
      </div>
    </main>
  );
}
