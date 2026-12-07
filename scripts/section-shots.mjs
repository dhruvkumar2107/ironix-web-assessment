// Per-section screenshots for visual review.
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE ?? 'http://localhost:3100';
const OUT = process.argv[2] ?? 'qa/sections';
const widths = (process.argv[3] ?? '1440,375').split(',').map(Number);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  await p.addStyleTag({ content: 'header{visibility:hidden!important}' });
  for (const id of ['scan', 'audit', 'matrix', 'roadmap', 'ai', 'proof', 'proposals', 'prototype', 'integration', 'submit']) {
    const el = await p.$('#' + id);
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    await el.screenshot({ path: `${OUT}/${id}-${w}.png` });
  }
  await p.close();
}
await b.close();
console.log('done');
