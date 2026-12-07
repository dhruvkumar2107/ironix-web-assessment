import Link from "next/link";
import { ASSUMPTIONS, DELIVERABLES, DISCLOSURE, LINKS } from "@/data/submission";
import Sheet from "../Sheet";

function LinkRow({ label, href, note }: { label: string; href: string; note: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-forge/20 py-3">
      <span className="font-semibold">{label}</span>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="truncate font-mono text-sm underline underline-offset-4 hover:text-red">
          {href.replace(/^https?:\/\//, "")} ↗
        </a>
      ) : (
        <span className="font-mono text-xs text-forge/70">pending · {note}</span>
      )}
    </div>
  );
}

export default function Submission() {
  return (
    <Sheet
      id="submit"
      n="09"
      label="Submission"
      tone="bone"
      title={
        <>
          Everything the brief asked for, <span className="text-red">one place.</span>
        </>
      }
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <div data-tour="submit" className="lg:col-span-7">
          <h3 className="font-mono text-xs text-forge/70">Deliverables checklist</h3>
          <ul className="mt-3 border-t-2 border-forge">
            {DELIVERABLES.map((d) => (
              <li key={d.item} className="grid grid-cols-[4rem_1fr] gap-3 border-b border-forge/20 py-3 sm:grid-cols-[4rem_1fr_13rem]">
                <span className="font-mono text-xs text-forge/70">{d.part}</span>
                <span className="flex gap-2">
                  <span aria-hidden="true" className="text-green">✓</span>
                  {d.item}
                </span>
                <a href={d.href} className="col-start-2 font-mono text-xs text-forge/80 underline-offset-4 hover:text-red hover:underline sm:col-start-3 sm:text-right">
                  {d.where}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <h3 className="font-mono text-xs text-forge/70">Links</h3>
          <div className="mt-3 border-t-2 border-forge">
            <LinkRow label="GitHub repo" href={LINKS.repo} note="set NEXT_PUBLIC_REPO_URL" />
            <LinkRow label="Live demo" href={LINKS.demo} note="set NEXT_PUBLIC_SITE_URL" />
            {LINKS.video && <LinkRow label="Walkthrough video" href={LINKS.video} note="set NEXT_PUBLIC_VIDEO_URL" />}
          </div>
          {LINKS.video && (
            <figure className="mt-8">
              <video
                controls
                preload="none"
                playsInline
                poster="/ironix/walkthrough-poster.jpg"
                src={LINKS.video}
                className="aspect-video w-full border-2 border-forge bg-forge"
                aria-label="Walkthrough video of the portal and the Pack Builder prototype"
              />
              <figcaption className="mt-2 font-mono text-xs text-forge/70">Walkthrough, about 5 minutes, narrated in on-screen captions</figcaption>
            </figure>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/ironix-seo-report.pdf" download className="bg-forge px-5 py-3 font-semibold text-bone hover:bg-red">
              Download SEO report (PDF, 3 pages)
            </a>
            <Link href="/report" className="border-2 border-forge px-5 py-3 font-semibold hover:bg-forge hover:text-bone">
              Read it on the web
            </Link>
          </div>
          <h3 className="mt-12 font-mono text-xs text-forge/70">Assumptions and anything unverified</h3>
          <ul className="mt-3 space-y-2.5 border-t-2 border-forge pt-3 text-sm leading-relaxed">
            {ASSUMPTIONS.map((a) => (
              <li key={a} className="grid grid-cols-[1rem_1fr] gap-2">
                <span aria-hidden="true" className="text-red">?</span>
                {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div id="disclosure" className="mt-16 scroll-mt-20 border-l-4 border-red pl-6">
        <h3 className="display text-3xl">Tools used</h3>
        <p className="mt-4 max-w-4xl leading-relaxed text-forge/85">{DISCLOSURE}</p>
      </div>
    </Sheet>
  );
}
