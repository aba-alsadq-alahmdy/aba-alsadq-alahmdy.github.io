// Wheel geometry tests: the wheel must place the ASC exactly left (theta=180),
// draw 12 sign wedges matching the design SVG's coordinates when asc=0,
// 12 cusp lines, 72 degree ticks, house numbers 1-12, and one dot+glyph per
// shown body. Glyph keys must resolve in assets/glyphs.js.
const fs=require('fs');
global.window=global;global.self=global;
global.document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]};
const g=eval(fs.readFileSync(__dirname+'/../assets/glyphs.js','utf8')+';SABR_GLYPHS');global.SABR_GLYPHS=g;
global.SabrWheel=eval(fs.readFileSync(__dirname+'/../assets/wheel.js','utf8')+';SabrWheel');
global.SabrEngine=eval(fs.readFileSync(__dirname+'/../assets/engine.js','utf8')+';SabrEngine');
let fail=0;
const ok=(cond,msg)=>{if(!cond){console.error('FAIL',msg);fail=1;}};

// 1) Synthetic chart with asc=0 Aries must reproduce the design's first wedge exactly
const synth={asc:0,mc:270,cusps:Array.from({length:12},(_,i)=>i*30),
 planets:[{key:'Sun',lon:15},{key:'Moon',lon:45},{key:'Mercury',lon:75},{key:'Venus',lon:105},
          {key:'Mars',lon:135},{key:'Jupiter',lon:165},{key:'Saturn',lon:195},{key:'NNode',lon:225}]};
const svg=SabrWheel.build(synth);
ok(svg.includes('M12.0 200.0A188 188 0 0 1 37.2 294.0L71.8 274.0A148 148 0 0 0 52.0 200.0Z'),'first wedge below ASC line, flipped sweeps');
ok((svg.match(/A188 188 0 0 1/g)||[]).length===12,'12 sign wedges');
ok((svg.match(/<line/g)||[]).length>=72,'at least 72 degree ticks');
ok((svg.match(/stroke-width="1.6"/g)||[]).length===4,'4 angular cusp lines (ASC/IC/DSC/MC)');
ok((svg.match(/<text/g)||[]).length===12,'12 house numbers');
for(let n=1;n<=12;n++)ok(svg.includes('>'+n+'</text>'),'house number '+n);
ok((svg.match(/r="1\.8"/g)||[]).length===8,'8 planet dots');
// ASC cusp line horizontal to the left: from (138,200) to (10,200)
ok(svg.includes('x1="138.0" y1="200.0" x2="10.0" y2="200.0"'),'ASC cusp line at exact left');
// all glyph paths non-empty
ok(!svg.includes('d=""'),'no empty glyph paths');

// 2) Real engine chart: ASC left, cusps from chosen system, glyphs resolve
const r=SabrEngine.compute({y:1990,m:8,d:15,h:10,mi:30,tz:'Asia/Riyadh',lat:24.7,lon:46.7,system:'placidus'});
const svg2=SabrWheel.build(r.chart);
const th=lon=>180-(lon-r.chart.asc);
const pt=(t,rr)=>{const a=t*Math.PI/180;return[(200+rr*Math.cos(a)).toFixed(1),(200+rr*Math.sin(a)).toFixed(1)]};
const [ax,ay]=pt(th(r.chart.asc),62);
ok(svg2.includes(`x1="${ax}" y1="${ay}"`),'real chart: ASC line starts at its computed angle (must be 180 => left)');
ok(ax==='138.0'&&ay==='200.0','real chart: ASC exactly left');
for(const k of ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','NNode'])
 ok(SABR_GLYPHS[k]&&SABR_GLYPHS[k].d.length>10,'glyph resolves: '+k);
// cusp lines use the chosen system's cusps: check cusp 2 (non-angular) present
const [cx,cy]=pt(th(r.chart.cusps[1]),148);
ok(svg2.includes(`x2="${cx}" y2="${cy}"`),'cusp 2 line present at computed longitude');


// 3) Board reference chart: Maghagha, 15 Jul 1990, 07:07 UTC+3 -> Asc Leo 4.02, Sun Cancer 22.4, MC Aries 27; Sun in house 12 ABOVE the Asc line
const ref=SabrEngine.compute({y:1990,m:7,d:15,h:7,mi:7,tz:'Africa/Cairo',lat:28.65,lon:30.84,system:'placidus'});
ok(Math.abs(ref.chart.asc-124.02)<0.3,'reference Asc ~= Leo 4.02 (got '+ref.chart.asc.toFixed(2)+')');
const sun=ref.chart.planets.find(p=>p.key==='Sun');
ok(Math.abs(sun.lon-112.4)<0.3,'reference Sun ~= Cancer 22.4 (got '+sun.lon.toFixed(2)+')');
const th3=lon=>180-(lon-ref.chart.asc);
const pt3=(tt,rr)=>{const a=tt*Math.PI/180;return[200+rr*Math.cos(a),200+rr*Math.sin(a)]};
const [sx,sy]=pt3(th3(sun.lon),108);
ok(sy<200,'reference Sun above the Asc line (house 12), got y='+sy.toFixed(1));
const svg3=SabrWheel.build(ref.chart);
const [dx,dy]=pt3(th3(sun.lon),146);
ok(svg3.includes('cx="'+dx.toFixed(1)+'" cy="'+dy.toFixed(1)+'"'),'reference Sun dot at true longitude');

if(fail){console.error('WHEEL TESTS FAILED');process.exit(1)}
console.log('wheel tests: all pass');
