# -*- coding: utf-8 -*-
# Builds assets/search-index.json from the site's pages. Run from the repo root after any content change.
import re, html, json, glob, os

SKIP = {'search.html'}
EXTRA = ['abumashar-book/index.html']

def page_entries(path, url=None):
    raw = open(path, encoding='utf-8').read()
    mt = re.search(r'<h1[^>]*>(.*?)</h1>', raw, re.S)
    title = html.unescape(re.sub(r'<[^>]+>', '', mt.group(1))).strip() if mt else path
    mm = re.search(r'<main>(.*)</main>', raw, re.S)
    body = mm.group(1) if mm else raw
    body = re.sub(r'<script.*?</script>|<style.*?</style>|<svg.*?</svg>|<!--.*?-->', ' ', body, flags=re.S)
    # segment at elements that carry an id (sections, cards, collapsibles)
    marks = list(re.finditer(r'<(?:h2|h3|article|details)\b[^>]*\bid="([^"]+)"', body))
    segs = []
    if not marks:
        segs = [('', '', body)]
    else:
        if marks[0].start() > 0:
            segs.append(('', '', body[:marks[0].start()]))
        for i, m in enumerate(marks):
            end = marks[i+1].start() if i+1 < len(marks) else len(body)
            seg = body[m.start():end]
            hh = re.search(r'<(?:h2|h3|summary)[^>]*>(.*?)</(?:h2|h3|summary)>', seg, re.S)
            head = html.unescape(re.sub(r'<[^>]+>', '', hh.group(1))).strip() if hh else ''
            segs.append((m.group(1), head, seg))
    out = []
    for a, head, frag in segs:
        text = html.unescape(re.sub(r'<[^>]+>', ' ', frag))
        text = re.sub(r'\s+', ' ', text).strip()
        if len(text) < 25:
            continue
        out.append(dict(u=url or ('/' + path), t=title, a=a, h=head, x=text))
    return out

def flat(v):
    if v is None:
        return ''
    if isinstance(v, list):
        return ' '.join(x for x in (flat(y) for y in v) if x)
    if isinstance(v, dict):
        return ' '.join(x for x in (flat(y) for y in v.values()) if x)
    return str(v)

def learn_entries():
    # learn.html يُبنى في المتصفح من data/v1/*.json، فنفهرس البيانات نفسها
    raw = open('learn.html', encoding='utf-8').read()
    mt = re.search(r'<h1[^>]*>(.*?)</h1>', raw, re.S)
    title = html.unescape(re.sub(r'<[^>]+>', '', mt.group(1))).strip() if mt else 'التعلّم'
    out = []
    def add(anchor, head, text):
        text = re.sub(r'\s+', ' ', text).strip()
        if len(text) >= 10:
            out.append(dict(u='/learn.html', t=title, a=anchor, h=head, x=text))
    d = json.load(open('data/v1/signs.json', encoding='utf-8'))
    for s in d['signs']:
        add('sign-%s' % s.get('index', ''), s.get('name', ''), flat({k: v for k, v in s.items() if k not in ('index', 'ruler')}))
    d = json.load(open('data/v1/planets.json', encoding='utf-8'))
    for p in d['planets']:
        add('planet-%s' % p.get('key', ''), p.get('name_ar', ''), flat({k: v for k, v in p.items() if k not in ('key', 'orb')}))
    d = json.load(open('data/v1/houses.json', encoding='utf-8'))
    for h in d['houses']:
        add('house-%s' % h.get('n', ''), h.get('name', ''), flat({k: v for k, v in h.items() if k != 'n'}))
    d = json.load(open('data/v1/glossary.json', encoding='utf-8'))
    for i, g in enumerate(d['terms']):
        add('gl-%d' % i, g.get('term', ''), g.get('term', '') + ': ' + flat(g.get('meaning', '')))
    return out

rows = []
for f in sorted(glob.glob('*.html')):
    if f in SKIP or f.startswith('google'):
        continue
    rows.extend(page_entries(f))
for f in EXTRA:
    url = '/' + f[:-len('index.html')] if f.endswith('index.html') else '/' + f
    rows.extend(page_entries(f, url=url))
rows.extend(learn_entries())
json.dump(rows, open('assets/search-index.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('entries', len(rows), 'size', os.path.getsize('assets/search-index.json'))
# --- تحديث ختم «آخر تحديث» في nav.js ليطابق تاريخ البناء ---
import datetime,re as _re
_np='assets/nav.js'; _ns=open(_np,encoding='utf-8').read()
_d=datetime.date.today().isoformat()
_ns2=_re.sub(r"const BUILD='\d{4}-\d{2}-\d{2}'","const BUILD='"+_d+"'",_ns)
if _ns2!=_ns:
    open(_np,'w',encoding='utf-8').write(_ns2)
    print('nav.js BUILD =',_d)
