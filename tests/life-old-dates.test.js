// Life-stage coverage across very old birth dates.
// Method sources (unchanged): profections = annual sign advance (cyclic, no year bound);
// firdaria = al-Qabisi (Alcabitius) / Bonatti Tractatus 9 sequence, 75-year cycle repeated.
// This test guards the fix for births more than ~96 years ago (profection table was capped).
global.window=global; global.self=global; global.document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]};
const fs=require('fs'),path=require('path');
eval(fs.readFileSync(path.join(__dirname,'..','assets','engine.js'),'utf8'));
const now=new Date();
let fails=0;
// Every age a living person can plausibly reach (<=150) gets full life content.
for(const y of [1877,1900,1910,1925,1950,1990]){
  const r=SabrEngine.compute({y,m:4,d:1,h:9,mi:15,tz:'UTC',lat:30,lon:31,system:'placidus'});
  const age=Math.floor((now-new Date(Date.UTC(y,3,1,9,15)))/(365.2425*864e5));
  const checks={
    life:!!r.life, pl:!!r.pl,
    profCovers: r.life && !!r.life.prof[r.life.curAge],
    firCurrent: r.life && r.life.now1.some(x=>x.label==='الفردارية الآن' && x.value!=='-'),
    stages: r.life && r.life.now1.some(x=>x.label==='مرحلة بطليموس' && x.value!=='-'),
  };
  const bad=Object.entries(checks).filter(([,v])=>!v).map(([k])=>k);
  if(bad.length){fails++;console.log(`FAIL ${y} (age ${age}): ${bad.join(',')}`);}
  else console.log(`ok ${y} (age ${age}): life+pl present, profection year ${r.life.prof[r.life.curAge].year}`);
}
// Beyond 150 years the engine must degrade gracefully (life=null, no crash);
// the tool page shows an honest note in that case.
for(const y of [1800,1850]){
  const r=SabrEngine.compute({y,m:4,d:1,h:9,mi:15,tz:'UTC',lat:30,lon:31,system:'placidus'});
  if(r.life!==null||r.pl!==null){fails++;console.log(`FAIL ${y}: expected graceful null life for age >150`);}
  else console.log(`ok ${y}: graceful null (no crash) beyond 150 years`);
}
process.exit(fails?1:0);
