import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage();
for (const u of process.argv.slice(2)) { const r = await p.goto(u, { waitUntil: 'domcontentloaded' }); const t = await p.title(); const h1 = await p.$$eval('h1', a => a.map(x => x.innerText.trim().slice(0,50))); console.log(r.status(), u, '|', t.replace(/\s+/g,' '), '|', JSON.stringify(h1)); await p.waitForTimeout(3000); }
await b.close();
