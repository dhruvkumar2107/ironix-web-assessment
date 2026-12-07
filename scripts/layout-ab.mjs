// A/B: biggest main-thread tasks (4x CPU throttle) while hiding parts of the page with injected CSS.
// Median of 3 runs per variant. Usage: node scripts/layout-ab.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
const variants = {
  full: '',


  noSheetNum: '.sheet-num{display:none!important}',


  noFonts: '*{font-family:Arial!important}',
};
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const b = await chromium.launch();
for (const [name, css] of Object.entries(variants)) {
  const top = [], sum = [], lay = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true });
    const p = await ctx.newPage();
    if (css) await p.route('http://localhost:3100/', async (route) => { const r = await route.fetch(); const html = (await r.text()).replace('</head>', `<style>${css}</style></head>`); route.fulfill({ response: r, body: html }); });
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await b.startTracing(p, { path: 'qa/ab.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    await p.goto('http://localhost:3100/', { waitUntil: 'load' });
    await p.waitForTimeout(3500);
    await b.stopTracing();
    const ev = JSON.parse(fs.readFileSync('qa/ab.json', 'utf8')).traceEvents;
    const tasks = ev.filter((e) => e.name === 'RunTask' && e.dur > 50000).map((e) => e.dur / 1000);
    top.push(Math.max(0, ...tasks));
    sum.push(tasks.reduce((a, c) => a + c - 50, 0)); // blocking portion, like TBT
    lay.push(ev.filter((e) => e.name === 'Layout' && e.dur).reduce((a, e) => a + e.dur / 1000, 0));
    await ctx.close();
  }
  console.log(name.padEnd(12), 'max task', Math.round(med(top)), 'ms | blocking', Math.round(med(sum)), 'ms | layout total', Math.round(med(lay)), 'ms');
}
await b.close();
