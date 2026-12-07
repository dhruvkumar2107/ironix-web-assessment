// Record a Chrome trace of a mobile-throttled load and summarise what runs inside long tasks.
import { chromium } from 'playwright';
import fs from 'node:fs';
const url = process.argv[2] ?? 'http://localhost:3100/';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await b.startTracing(p, { path: 'qa/trace.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing', 'v8.execute'] });
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(5000);
await b.stopTracing();
await b.close();
const ev = JSON.parse(fs.readFileSync('qa/trace.json', 'utf8')).traceEvents ?? JSON.parse(fs.readFileSync('qa/trace.json', 'utf8'));
const tasks = ev.filter(e => e.name === 'RunTask' && e.dur > 50000).sort((a, b) => b.dur - a.dur).slice(0, 6);
for (const t of tasks) {
  const inside = ev.filter(e => e.tid === t.tid && e.ts >= t.ts && e.ts + (e.dur || 0) <= t.ts + t.dur && e.dur > 0 && e.name !== 'RunTask');
  const agg = {};
  for (const e of inside) { const k = e.name + (e.args?.data?.url ? ' ' + e.args.data.url.split('/').pop().slice(0, 30) : '') + (e.args?.data?.functionName ? ' fn:' + e.args.data.functionName : ''); agg[k] = (agg[k] || 0) + e.dur; }
  const top = Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => `${k}=${Math.round(v / 1000)}ms`);
  console.log(`TASK ${Math.round(t.dur / 1000)}ms:`, top.join(' | '));
}
