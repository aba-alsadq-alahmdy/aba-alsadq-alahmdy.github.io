// Author tables: data integrity, nearest-entry logic, generated files in sync, house rules.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let fail=0;function chk(c,m){if(!c){console.error('FAIL',m);fail=1;}}
const J=JSON.parse(fs.readFileSync(root+'/data/v1/freqsys.json','utf8'));
global.window={};global.document={};
eval(fs.readFileSync(root+'/assets/freqsys.js','utf8'));
const D=window.FREQSYS_DATA;
chk(JSON.stringify(D.systems)===JSON.stringify(J.systems),'assets/freqsys.js out of sync with data/v1/freqsys.json (run scripts/build_freqsys.py)');
chk(D.systems.map(s=>s.id).join()==='soma,goldman,cousto','systems');
chk(D.systems.map(s=>s.entries.length).join()==='9,7,7','entry counts');
D.systems.forEach(s=>{chk(s.sources.length>0&&s.sources.every(x=>/^https:\/\//.test(x.u)&&x.ar),'sources '+s.id);chk(s.caveat.length>20,'caveat '+s.id);
 s.entries.forEach(e=>{chk(typeof e.f==='number'&&e.claim,'entry '+s.id+' '+e.f);});});
// harm-statement guard: the "no harm stated" flag and footer line must follow the data
D.systems.forEach(s=>{const neg=s.entries.some(e=>e.valence==='negative');
 chk(!!s.negative_stated===neg,'negative_stated flag disagrees with entries for '+s.id);
 s.entries.forEach(e=>{chk(e.valence==='positive'||e.valence==='negative','valence '+s.id+' '+e.f);
  const txt=(e.claim||'')+' '+(e.body||'');
  if(/ضرر|يضر|مضر|خطر|سلبي(?!ة)|يؤذي|أذى/.test(txt)&&e.valence!=='negative')chk(false,'harm wording in '+s.id+' '+e.f+': set valence negative and negative_stated true, or reword');});});
// the page summary's "no harm stated" lines are static text: fail if any table later states harm
{const html=fs.readFileSync(root+'/frequency-systems.html','utf8'),m=html.match(/id="sxSum"[\s\S]*?<\/div>/);
 chk(!!m,'sxSum block missing');
 if(m&&D.systems.some(s=>s.negative_stated))chk(!/لا ضرر مذكور|لم نجد في الجداول الثلاثة ضررًا/.test(m[0]),'sxSum says no harm but a table states harm: update the summary');}
const soma=D.systems[0].entries.map(e=>e.f).join();chk(soma==='174,285,396,417,528,639,741,852,963','soma list');
chk(D.systems[1].entries.map(e=>e.f).join()==='256,288,320,341.3,384,426.7,480','goldman list');
chk(D.systems[2].entries.map(e=>e.f).join()==='126.22,136.1,141.27,172.86,194.18,210.42,221.23','cousto list');
// nearest logic (re-implemented from the UI file by evaluating it with a stub DOM)
global.document={createElement:()=>({style:{},appendChild(){},setAttribute(){},addEventListener(){}})};
eval(fs.readFileSync(root+'/assets/freqsys-ui.js','utf8'));
const F=window.FREQSYS;
let n=F.nearest(D.systems[0],530);chk(n.e.f===528&&F.within(n,1.5),'530 near 528');
n=F.nearest(D.systems[0],600);chk(n.e.f===639||n.e.f===528,'600 nearest');chk(!F.within(F.nearest(D.systems[0],600),3),'600 outside 3%');
n=F.nearest(D.systems[1],340);chk(n.e.f===341.3&&F.within(n,3),'340 near 341.3');
n=F.nearest(D.systems[2],136);chk(n.e.f===136.1&&F.within(n,1.5),'136 near 136.10');
n=F.nearest(D.systems[2],1000);chk(!F.within(n,6),'1000 far from cousto');
n=F.nearest(D.systems[0],528*1.03);chk(F.within(n,3.0001)&&!F.within(n,2.9),'3% edge');
// generated page tables in sync with data
const page=fs.readFileSync(root+'/frequency-systems.html','utf8');
D.systems.forEach(s=>{const m=page.match(new RegExp('<!--FS:'+s.id+'-->([\\s\\S]*?)<!--/FS:'+s.id+'-->'));chk(m&&m[1].includes(String(s.entries[0].f))&&(m[1].match(/<tr>/g)||[]).length===s.entries.length+1,'page table '+s.id);});
chk(/<!--FS:compare-->[\s\S]*<table>/.test(page),'compare table');
// house rules on new files
['frequency-systems.html','assets/freqsys-ui.js','data/v1/freqsys.json','tests/freqsys.test.js'].forEach(f=>{const t=fs.readFileSync(root+'/'+f,'utf8');
 chk(!/\u2014/.test(t),'em dash in '+f);chk(!/[\u0660-\u0669]/.test(t),'Eastern digit in '+f);});
// framing: page states the no-claim rule; no health verdict phrases in our voice
chk(page.includes('لا نقول إن لأي تردد أثرًا')&&page.includes('ما لا ندّعيه'),'framing present');
chk(!/(يشفي|يعالج|يضر المركز)/.test(page.replace(/[^]*?<h2 id="u6">/,'')),'no cure wording after u6');
if(fail)process.exit(1);console.log('freqsys ok');
