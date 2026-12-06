# -*- coding: utf-8 -*-
# One-time: add ids to id-less h2/h3 headings, and a search form to the standalone abumashar pages.
import re

PAGES = ['lesson-1.html', 'lesson-5.html', 'lesson-6.html', 'lesson-7.html',
         'energy.html', 'astrology.html', 'alchemy.html', 'alchemy-stages.html',
         'alchemy-lineage.html', 'alchemy-fihrist.html', 'sources.html',
         'sources-alchemy-energy.html', 'sources-frequencies-dowsing.html',
         'abumashar-course.html', 'abumashar-calc.html']

for f in PAGES:
    s = open(f, encoding='utf-8').read()
    n = [0]
    def add_id(m):
        n[0] += 1
        return m.group(0)[:-1] + ' id="s%d">' % n[0]
    s2 = re.sub(r'<h[23](?![^>]*\bid=)[^>]*>', add_id, s)
    if s2 != s:
        open(f, 'w', encoding='utf-8').write(s2)
    print(f, n[0], 'ids added')

FORM = ('<form action="/search.html" method="get" role="search" style="margin:10px 0">'
        '<input type="search" name="q" placeholder="ابحث في الموقع…" aria-label="ابحث في الموقع" %s></form>')
for f, style in [('abumashar-course.html', ''), ('abumashar-calc.html', ''),
                 ('abumashar-book/index.html',
                  'style="width:100%;padding:10px;background:#2a1d10;color:#e8d9b0;'
                  'border:1px solid #6b4f1f;border-radius:8px;box-sizing:border-box;font:inherit"')]:
    s = open(f, encoding='utf-8').read()
    if 'action="/search.html"' in s:
        print(f, 'form already present')
        continue
    s2, k = re.subn(r'</h1>', '</h1>\n' + FORM % style, s, count=1)
    assert k == 1, f
    open(f, 'w', encoding='utf-8').write(s2)
    print(f, 'form added')
