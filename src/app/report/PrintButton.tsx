"use client";
export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="border border-bone/40 px-4 py-2 text-sm font-semibold text-bone hover:border-bone">
      Print / Save as PDF
    </button>
  );
}
