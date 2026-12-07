// Render /report to public/ironix-seo-report.pdf (A4) and assert it is exactly 3 pages.
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:3100';
const out = 'public/ironix-seo-report.pdf';
const b = await chromium.launch();
const p = await b.newPage();
await p.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
await p.goto(BASE + '/report', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const overflow = await p.$$eval('.report-page', (els) => els.map((e) => e.scrollHeight - e.clientHeight));
await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await b.close();
const pdf = fs.readFileSync(out, 'latin1');
const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`wrote ${out}: ${pages} pages, ${Math.round(fs.statSync(out).size / 1024)} KB, per-page overflow px: ${overflow.join(', ')}`);
if (pages !== 3 || overflow.some((o) => o > 1)) { console.error('PDF must be exactly 3 pages with no clipped content'); process.exit(1); }
