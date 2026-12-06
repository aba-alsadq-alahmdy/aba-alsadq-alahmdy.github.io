// The calculator's name table must match the 16 dot patterns on geomancy.html,
// and derivation must follow the rule: sum points per line, odd -> 1 dot, even -> 2.
const fs=require('fs');
global.window={};global.document={addEventListener(){},getElementById(){return null;}};
eval(fs.readFileSync(__dirname+'/../assets/geomancy.js','utf8'));
const G=window.__geo;let fail=0;
const html=fs.readFileSync(__dirname+'/../geomancy.html','utf8');
const cards=[...html.matchAll(/<div class="geofig">(.*?)<\/div><b>(.*?)<\/b><div class="glat">(.*?)<\/div>/gs)];
for(const c of cards){
 let pat;
 if(c[1].includes('●')){pat=[...c[1].matchAll(/●{1,2}/g)].map(m=>m[0].length).join('');}
 else{
  const src=(c[1].match(/src="([^"]+\.svg)(\?v=\d+)?"/)||[])[1];
  if(!src){console.error('FAIL card has neither dots nor svg',c[3]);fail=1;continue;}
  const svg=fs.readFileSync(__dirname+'/../'+src.replace(/^\//,''),'utf8');
  const rows={};
  for(const m of svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="9"/g)){(rows[m[2]]=rows[m[2]]||[]).push(m[1]);}
  pat=Object.keys(rows).sort((a,b)=>a-b).map(y=>rows[y].length).join('');
 }
 if(!G.F[pat]||G.F[pat][0]!==c[3]){console.error('FAIL name table mismatch',pat,c[3]);fail=1;}}
if(Object.keys(G.F).length!==16){console.error('FAIL 16 entries');fail=1;}
// known sums: Via(1111)+Populus(2222) -> each line 1+2 odd -> 1 => Via
if(G.add([1,1,1,1],[2,2,2,2]).join('')!=='1111'){console.error('FAIL add odd');fail=1;}
if(G.add([1,1,1,1],[1,1,1,1]).join('')!=='2222'){console.error('FAIL add even');fail=1;}
// all-Via mothers -> every derived figure is Populus except none; judge Populus
const m=[[1,1,1,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]];const h=G.derive(m);
if(h.length!==16){console.error('FAIL 16 figures');fail=1;}
// daughter 1 = top rows of mothers: mothers with distinct top rows
const m2=[[1,2,2,2],[2,2,2,2],[2,2,2,2],[1,2,2,2]];const h2=G.derive(m2);
if(h2[4].join('')!=='1221'){console.error('FAIL daughter1',h2[4].join(''));fail=1;}
// niece1 = M1+M2 : [1,2,2,2]+[2,2,2,2] -> [1,2,2,2]
if(h2[8].join('')!=='1222'){console.error('FAIL niece1',h2[8].join(''));fail=1;}
// 16th = 15th + 1st
if(G.add(h2[14],h2[0]).join('')!==h2[15].join('')){console.error('FAIL 16th');fail=1;}
if(!fail)console.log('PASS: geomancy calculator names and derivation.');
process.exit(fail);
