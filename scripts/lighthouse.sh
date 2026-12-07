#!/usr/bin/env bash
# Lighthouse (mobile + desktop) on every portal route. Usage: scripts/lighthouse.sh <outdir>
cd "$(dirname "$0")/.."
OUT=${1:-qa/lh}; mkdir -p "$OUT"
export CHROME_PATH=$(node -e "console.log(require('playwright').chromium.executablePath())")
for r in "" prototype report; do
  for preset in mobile desktop; do
    n="${r:-home}-$preset"; extra=""; [ "$preset" = desktop ] && extra="--preset=desktop"
    npx lighthouse "http://localhost:3100/$r" $extra --quiet --chrome-flags="--headless=new --no-sandbox" --output=json --output-path="$OUT/$n.json" --only-categories=performance,accessibility,seo,best-practices >/dev/null 2>&1
    node -e "const r=require('./$OUT/$n.json');const c=r.categories;const s=k=>Math.round(c[k].score*100);const fails=Object.values(r.categories).flatMap(cat=>cat.auditRefs.filter(a=>a.weight>0&&r.audits[a.id].score!==null&&r.audits[a.id].score<0.9).map(a=>a.id));console.log('$n'.padEnd(18),'perf',s('performance'),'a11y',s('accessibility'),'bp',s('best-practices'),'seo',s('seo'),'| LCP',r.audits['largest-contentful-paint'].displayValue,'TBT',r.audits['total-blocking-time'].displayValue,'CLS',r.audits['cumulative-layout-shift'].displayValue, fails.length?'| <0.9: '+fails.join(','):'')"
  done
done
