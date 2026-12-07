"""Extract SEO signals from saved HTML files. Usage: python seo_analyze.py file1.html ..."""
import sys, re, json, html as H
def first(p, s, f=re.I|re.S):
    m = re.search(p, s, f); return H.unescape(m.group(1).strip()) if m else None
for path in sys.argv[1:]:
    s = open(path, encoding='utf8', errors='ignore').read()
    head = s[:s.lower().find('</head>')] if '</head>' in s.lower() else s
    out = {'file': path, 'bytes': len(s)}
    out['title'] = first(r'<title[^>]*>(.*?)</title>', head)
    out['meta_description'] = first(r'<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']', head)
    out['canonical'] = first(r'<link[^>]+rel=["\']canonical["\'][^>]+href=["\'](.*?)["\']', head)
    out['robots_meta'] = first(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'](.*?)["\']', head)
    out['og'] = {m[0]: H.unescape(m[1])[:90] for m in re.findall(r'<meta[^>]+property=["\'](og:[a-z:_]+)["\'][^>]+content=["\'](.*?)["\']', head, re.I)}
    out['twitter'] = {m[0]: H.unescape(m[1])[:60] for m in re.findall(r'<meta[^>]+name=["\'](twitter:[a-z:_]+)["\'][^>]+content=["\'](.*?)["\']', head, re.I)}
    out['html_lang'] = first(r'<html[^>]*\blang=["\'](.*?)["\']', s)
    out['hreflang'] = re.findall(r'hreflang=["\'](.*?)["\']', head)
    lds = re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', s, re.I|re.S)
    types = []
    for ld in lds:
        try:
            d = json.loads(ld)
            items = d if isinstance(d, list) else d.get('@graph', [d])
            for it in items: types.append(it.get('@type'))
        except Exception as e: types.append('PARSE_ERROR:'+str(e)[:40])
    out['jsonld_types'] = types
    hs = re.findall(r'<(h[1-3])[^>]*>(.*?)</\1>', s, re.I|re.S)
    out['h1'] = [re.sub(r'\s+',' ',re.sub('<[^>]+>','',h[1])).strip()[:70] for h in hs if h[0].lower()=='h1']
    out['h2_count'] = sum(1 for h in hs if h[0].lower()=='h2')
    out['h2_sample'] = [re.sub(r'\s+',' ',re.sub('<[^>]+>','',h[1])).strip()[:50] for h in hs if h[0].lower()=='h2'][:8]
    imgs = re.findall(r'<img\b[^>]*>', s, re.I)
    noalt = [i for i in imgs if not re.search(r'\balt=', i, re.I)]
    emptyalt = [i for i in imgs if re.search(r'\balt=["\']\s*["\']', i, re.I)]
    out['img_total'] = len(imgs); out['img_no_alt'] = len(noalt); out['img_empty_alt'] = len(emptyalt)
    out['img_lazy'] = sum(1 for i in imgs if 'loading="lazy"' in i or "loading='lazy'" in i)
    out['scripts_external'] = len(re.findall(r'<script[^>]+src=', s, re.I))
    out['scripts_inline'] = len(re.findall(r'<script(?![^>]+src=)[^>]*>', s, re.I))
    out['stylesheets'] = len(re.findall(r'<link[^>]+rel=["\']stylesheet', s, re.I))
    out['theme'] = first(r'Shopify\.theme\s*=\s*(\{.*?\});', s)
    out['apps_hint'] = sorted(set(re.findall(r'(?:cdn\.shopify\.com/extensions/[^/"]+/([a-z0-9\-]+))', s)))[:15]
    out['preload'] = len(re.findall(r'rel=["\']preload', head, re.I))
    print(json.dumps(out, indent=1, ensure_ascii=False))
