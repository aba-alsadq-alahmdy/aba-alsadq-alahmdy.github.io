// Automatic test: the 16 geomancy figures in geomancy.html must be exactly
// 16 distinct dot patterns, and each figure's inverse (its opposite) present.
// Patterns verified against Agrippa, Fourth Book of Occult Philosophy
// (Of Geomancy), en.wikisource.org.
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../geomancy.html', 'utf8');
const cards = [...html.matchAll(/<div class="geocard"><div class="geofig">(.*?)<\/div><b>.*?<\/b><div class="glat">(.*?)<\/div>/gs)];
const patterns = cards.map(c => {
  let dots;
  if (c[1].includes('●')) { dots = [...c[1].matchAll(/●{1,2}/g)].map(m => m[0].length); }
  else {
    const src = (c[1].match(/src="([^"]+\.svg)(\?v=\d+)?"/) || [])[1];
    const svg = fs.readFileSync(__dirname + '/../' + src.replace(/^\//, ''), 'utf8');
    const rows = {};
    for (const m of svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="9"/g)) { (rows[m[2]] = rows[m[2]] || []).push(m[1]); }
    dots = Object.keys(rows).sort((a, b) => a - b).map(y => rows[y].length);
  }
  return { name: c[2], pat: dots.join('') };
});
const set = new Set(patterns.map(p => p.pat));
let fail = 0;
if (patterns.length !== 16) { console.error('FAIL: expected 16 figures, got', patterns.length); fail = 1; }
if (set.size !== 16) { console.error('FAIL: patterns not distinct:', patterns.map(p => p.name + '=' + p.pat).join(', ')); fail = 1; }
for (const p of patterns) {
  const inv = [...p.pat].map(d => d === '1' ? '2' : '1').join('');
  if (!set.has(inv)) { console.error('FAIL: opposite missing for', p.name, p.pat, '(expects', inv + ')'); fail = 1; }
}
if (!fail) console.log('PASS: 16 distinct geomancy patterns, every opposite present.');
process.exit(fail);
