// Full-page screenshots of every route at 375 / 768 / 1440 + console errors + horizontal overflow check.
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:3100';
const OUT = process.argv[2] ?? 'qa/shots';
fs.mkdirSync(OUT, { recursive: true });
const routes = ['/', '/prototype', '/report'];
const widths = [375, 768, 1440];
const b = await chromium.launch();
const report = [];
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  p.on('pageerror', e => errs.push('PAGEERROR ' + e.message.slice(0, 200)));
  for (const r of routes) {
    errs.length = 0;
    await p.goto(BASE + r, { waitUntil: 'networkidle' });
    await p.waitForTimeout(600);
    const overflow = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const bad = [];
      for (const el of document.querySelectorAll('body *')) { const rc = el.getBoundingClientRect(); if (rc.width && rc.right > W + 1 && getComputedStyle(el).position !== 'fixed') { let anc = el.parentElement, clipped = false; while (anc) { const o = getComputedStyle(anc); if (/(auto|scroll|hidden|clip)/.test(o.overflowX)) { clipped = true; break; } anc = anc.parentElement; } if (!clipped) bad.push(el.tagName + '.' + String(el.className).slice(0, 60) + ' right=' + Math.round(rc.right)); } }
      return { docW: document.documentElement.scrollWidth, W, bad: bad.slice(0, 8) };
    });
    const name = `${OUT}/${(r === '/' ? 'home' : r.slice(1))}-${w}.png`;
    await p.screenshot({ path: name, fullPage: true });
    report.push({ route: r, width: w, consoleErrors: [...errs], overflow });
    console.log(w, r, 'errors:', errs.length, 'docW', overflow.docW, '/', overflow.W, overflow.bad.length ? overflow.bad : '');
  }
  await ctx.close();
}
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
await b.close();
