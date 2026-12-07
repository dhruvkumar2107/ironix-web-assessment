// Every evidence ID cited in src/ must exist in docs/research.md, and every number quoted in a finding must appear there too.
import fs from 'node:fs';
import path from 'node:path';
const research = fs.readFileSync('docs/research.md', 'utf8');
const defined = new Set([...research.matchAll(/\b(R-\d{2})\b/g)].map((m) => m[1]));
const files = [];
const walk = (d) => fs.readdirSync(d).forEach((f) => { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : /\.(tsx?|json)$/.test(f) && files.push(p); });
walk('src');
let bad = 0;
const cited = new Set();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\bR-(\d{2})\b/g)) { cited.add('R-' + m[1]); if (!defined.has('R-' + m[1])) { console.log(`MISSING ${'R-' + m[1]} cited in ${f}`); bad++; } }
}
// Numbers in findings' observations must be traceable to research.md
const audit = JSON.parse(fs.readFileSync('src/data/audit.json', 'utf8'));
const norm = (x) => x.replace(/,/g, '');
const researchNums = new Set([...norm(research).matchAll(/\d+(?:\.\d+)?/g)].map((m) => m[0]));
for (const f of audit.findings) {
  for (const m of norm(f.observation).matchAll(/\d+(?:\.\d+)?/g)) {
    if (!researchNums.has(m[0])) { console.log(`UNTRACED number "${m[0]}" in ${f.id} observation`); bad++; }
  }
}
for (const r of audit.lighthouse) for (const v of [r.performance, r.accessibility, r.bestPractices, r.seo]) if (!researchNums.has(String(v))) { console.log(`UNTRACED lighthouse ${v}`); bad++; }
console.log(`${cited.size} evidence IDs cited, ${defined.size} defined; ${bad} problems`);
process.exit(bad ? 1 : 0);
