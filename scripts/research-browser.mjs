// Loads ironix.in pages in real Chromium, saves rendered HTML + screenshots + timing.
import { chromium } from 'playwright';
import fs from 'node:fs';
const urls = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-IN' });
const page = await ctx.newPage();
const consoleErrs = [];
page.on('console', m => { if (m.type() === 'error') consoleErrs.push(m.text().slice(0, 160)); });
const results = [];
for (const u of urls) {
  const slug = u.replace('https://ironix.in/', '').replace(/\//g, '_') || 'home';
  consoleErrs.length = 0;
  try {
    const resp = await page.goto(u, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(2500);
    const status = resp?.status();
    const html = await page.content();
    fs.writeFileSync(`docs/raw/rendered_${slug}.html`, html);
    if (slug === 'home' || slug.startsWith('products_the-keeper-black') || slug === 'collections_men') {
      await page.screenshot({ path: `public/ironix/${slug}-1440.png`, fullPage: false });
    }
    const perf = await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const res = performance.getEntriesByType('resource');
      return { domContentLoaded: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), requests: res.length,
        transferKB: Math.round(res.reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
        thirdPartyHosts: [...new Set(res.map(r => new URL(r.name).host).filter(h => !h.includes('ironix.in') && !h.includes('shopify')))].slice(0, 25) };
    });
    results.push({ url: u, status, ...perf, consoleErrors: [...consoleErrs].slice(0, 6) });
    console.log(status, u, JSON.stringify(perf).slice(0, 200));
  } catch (e) { console.log('ERR', u, e.message.slice(0, 120)); results.push({ url: u, error: e.message.slice(0, 120) }); }
  await page.waitForTimeout(4000);
}
fs.writeFileSync('docs/raw/browser-results.json', JSON.stringify(results, null, 1));
await browser.close();
