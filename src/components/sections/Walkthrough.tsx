import { LINKS } from "@/data/submission";
import Sheet from "../Sheet";

const VIDEO = LINKS.video || "/ironix-walkthrough.mp4";

const CHAPTERS = [
  "The live scan of ironix.in and the top five issues",
  "Impact/effort plan, AI discovery and the JSON-LD proof",
  "The two feature proposals",
  "Pack Builder: Green + Maroon resolves to the real combo",
  "Edge cases: a trio that doesn't exist, a sold-out size, quantity limits",
  "Fit Finder: invalid input, cm vs inches, relaxed fit",
  "Cart persistence and a cleaned share link",
  "Shopify integration, its limits, and the 3-page report",
];

export default function Walkthrough() {
  return (
    <Sheet
      id="walkthrough"
      n="10"
      label="Walkthrough"
      title={
        <>
          Watch it work. <span className="text-ember">Five minutes.</span>
        </>
      }
      intro={<>A screen recording of the whole submission, narrated in on-screen captions: the audit, the plan, the proof and the Pack Builder handling its edge cases.</>}
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <figure className="lg:col-span-8">
          <video
            controls
            preload="none"
            playsInline
            poster="/ironix/walkthrough-poster.jpg"
            src={VIDEO}
            className="aspect-video w-full border border-bone/20 bg-black"
            aria-label="Walkthrough video of the portal and the Pack Builder prototype"
          />
          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-ash">
            <span>About 5 minutes · 1440×900 · captions on screen</span>
            <a href={VIDEO} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ember">
              Open the video file ↗
            </a>
          </figcaption>
        </figure>
        <div className="lg:col-span-4">
          <h3 className="font-mono text-xs text-ash">What you&apos;ll see, in order</h3>
          <ol className="mt-3 border-t border-bone/20">
            {CHAPTERS.map((c, i) => (
              <li key={c} className="grid grid-cols-[2rem_1fr] gap-2 border-b border-bone/10 py-3 text-bone/85">
                <span className="font-mono text-xs text-ember">{String(i + 1).padStart(2, "0")}</span>
                {c}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Sheet>
  );
}
