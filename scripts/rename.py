#!/usr/bin/env python3
"""Project name in ONE place. To change the name later: edit NAME (and OLD to the current
name), run `python3 scripts/rename.py`, run the tests, push.
Replaces the visible name in titles, meta descriptions, header, footer and text on all pages.
Does NOT touch the repo name, URLs, sitemap or canonical links."""
import glob, re, sys
OLD = ['صَبر الأغوار', 'صبر الأغوار']
NAME = 'أبا الصادق الأحمدي'
LOGO_LETTER_OLD, LOGO_LETTER = 'ص', 'أ'
files = glob.glob('*.html') + glob.glob('abumashar-book/*.html') + ['assets/nav.js', 'README.md', 'data/v1/manifest.json']
for f in files:
    s = open(f, encoding='utf-8').read(); o = s
    for old in OLD: s = s.replace(old + ' · فصبر جميل', NAME).replace(old, NAME)
    if s != o: open(f, 'w', encoding='utf-8').write(s)
lg = open('assets/logo.svg', encoding='utf-8').read()
open('assets/logo.svg', 'w', encoding='utf-8').write(lg.replace('>%s</text>' % LOGO_LETTER_OLD, '>%s</text>' % LOGO_LETTER))
