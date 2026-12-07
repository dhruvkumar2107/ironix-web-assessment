"use client";
import { useState, type ReactNode } from "react";

/** Tiny highlighter for Liquid + JSON: Liquid tags, strings, keys and comments. Builds React nodes (no innerHTML). */
function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\{%-?[\s\S]*?-?%\}|\{\{-?[\s\S]*?-?\}\})|("(?:[^"\\]|\\.)*")(\s*:)?|(\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    if (m[1]) out.push(<span key={k++} className="text-ember">{m[1]}</span>);
    else if (m[2] && m[3]) out.push(<span key={k++} className="text-[#9ecbff]">{m[2]}</span>, m[3]);
    else if (m[2]) out.push(<span key={k++} className="text-[#a5e3b5]">{m[2]}</span>);
    else if (m[4]) out.push(<span key={k++} className="text-[#f4a6c0]">{m[4]}</span>);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export default function CodeBlock({ code, label, maxH = "28rem" }: { code: string; label: string; maxH?: string }) {
  const [copied, setCopied] = useState<"idle" | "ok" | "err">("idle");
  const lines = code.split("\n");
  let inComment = false;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("ok");
    } catch {
      setCopied("err");
    }
    setTimeout(() => setCopied("idle"), 1800);
  };
  return (
    <div className="border border-bone/15 bg-[#0d0c0b]">
      <div className="flex items-center justify-between border-b border-bone/10 px-4 py-2">
        <span className="truncate font-mono text-xs text-ash">{label}</span>
        <button type="button" onClick={copy} className="shrink-0 font-mono text-xs text-ember hover:underline">
          {copied === "ok" ? "Copied ✓" : copied === "err" ? "Copy blocked: select manually" : "Copy"}
        </button>
      </div>
      <pre className="code-scroll code-numbered overflow-auto py-3 text-[12.5px] leading-[1.65]" style={{ maxHeight: maxH }} tabIndex={0} aria-label={`${label} source code`}>
        <code>
          {lines.map((l, i) => {
            const startsComment = /\{%-?\s*comment/.test(l);
            const endsComment = /endcomment\s*-?%\}/.test(l);
            const isComment = inComment || startsComment;
            if (startsComment && !endsComment) inComment = true;
            if (endsComment) inComment = false;
            return (
              <span key={i} className={`code-line ${isComment ? "text-ash italic" : "text-bone/90"}`}>
                {l === "" ? " " : isComment ? l : highlight(l)}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
