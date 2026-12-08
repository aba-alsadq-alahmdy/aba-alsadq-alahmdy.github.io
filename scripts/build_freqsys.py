# -*- coding: utf-8 -*-
# يولّد assets/freqsys.js وجداول frequency-systems.html من data/v1/freqsys.json. شغّله من جذر المستودع.
import json, re, html
D = json.load(open('data/v1/freqsys.json', encoding='utf-8'))
js = '/* مولَّد من data/v1/freqsys.json بواسطة scripts/build_freqsys.py. لا تعدّله يدويًا. */\nwindow.FREQSYS_DATA=' + json.dumps({'systems': D['systems']}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open('assets/freqsys.js', 'w', encoding='utf-8').write(js)

def esc(s): return html.escape(s, quote=False)

def table(s):
    named = any(e['name'] != str(e['f']) for e in s['entries'])
    rows = ['<tr><th>التردد (هرتز)</th>' + ('<th>الاسم</th>' if named else '') + '<th>الشاكرا بحسب المؤلف</th><th>ما ينسبه المؤلف</th></tr>']
    for e in s['entries']:
        rows.append('<tr><td>%s</td>%s<td>%s</td><td>%s</td></tr>' % (e['f'], ('<td>%s</td>' % esc(e['name'])) if named else '', esc(e['chakra']) if e['chakra'] else 'لم يذكر المصدر شاكرا', esc(e['claim'])))
    src = '؛ '.join('<a href="%s" rel="noopener">%s</a>' % (x['u'], esc(x['ar'])) for x in s['sources'])
    return ('<div class="tblw"><table>' + ''.join(rows) + '</table></div>'
            '<p class="src">المصدر: ' + src + '</p>'
            '<p class="src">تحفظ: ' + esc(s['caveat']) + '</p>')

p = p_page = 'frequency-systems.html'
t = open(p, encoding='utf-8').read()
for s in D['systems']:
    a, b = '<!--FS:%s-->' % s['id'], '<!--/FS:%s-->' % s['id']
    assert a in t and b in t, s['id']
    t = re.sub(re.escape(a) + '.*?' + re.escape(b), lambda m: a + table(s) + b, t, flags=re.S)
open(p, 'w', encoding='utf-8').write(t)

ROWS=[('الجذر',['الجذر']),('العجزي',['العجزي','الثانية']),('السرّة',['السرّة']),('القلب',['القلب']),('الحلق',['الحلق']),('العين الثالثة',['العين الثالثة']),('التاج',['التاج'])]
def nums(s,keys):
    out=[str(e['f'])+(' (بلا تسمية الشاكرا)' if e.get('unnamed') else '') for e in s['entries'] if any(e['chakra'].startswith(k) for k in keys)]
    return '، '.join(out) if out else 'لم يذكر المصدر'
rows=['<tr><th>المركز</th>'+''.join('<th>%s</th>'%esc(s['short']) for s in D['systems'])+'</tr>']
for name,keys in ROWS:
    rows.append('<tr><td>%s</td>'%name+''.join('<td>%s</td>'%nums(s,keys) for s in D['systems'])+'</tr>')
cmp_html='<div class="tblw"><table>'+''.join(rows)+'</table></div><p class="src">الأرقام بالهرتز كما في جدول كل مؤلف. عند سوما إنرجتكس الرقم 528 مذكور للقلب بلفظ «القلب» دون تسمية الشاكرا.</p>'
t=open(p_page,encoding='utf-8').read()
a,b='<!--FS:compare-->','<!--/FS:compare-->'
t=re.sub(re.escape(a)+'.*?'+re.escape(b),lambda m:a+cmp_html+b,t,flags=re.S)
open(p_page,'w',encoding='utf-8').write(t)
print('ok')
