// Accuracy test: SabrEngine vs Swiss Ephemeris (pyswisseph, Moshier) over 24
// UTC instants and varied locations. Prints JSON lines for python to compare.
global.window=global; global.self=global;
global.document={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]};
const fs=require('fs');
eval(fs.readFileSync(__dirname+'/../assets/engine.js','utf8'));
const cases=[
 [1990,7,15,10,0,30.0,31.0],[2000,1,1,0,0,24.7,46.7],[1985,12,31,23,30,30.0,31.2],
 [1975,3,20,6,45,33.3,44.4],[2010,6,21,12,0,-33.9,151.2],[2026,12,2,3,30,24.7,46.7],
 [1950,8,15,5,0,31.0,30.0],[1969,7,20,20,17,28.5,-99.5],[1999,8,11,11,4,51.5,-0.1],
 [2005,10,3,8,30,30.0,31.0],[1910,4,1,9,15,30.0,31.0],[1947,11,29,21,0,31.8,35.2],
 [2030,1,1,0,0,0.0,0.0],[1988,2,29,23,59,41.0,28.9],[1979,6,6,6,6,-26.2,28.0],
 [2001,9,11,12,46,40.7,-74.0],[1995,4,19,13,2,35.5,-97.5],[2015,3,20,9,45,64.1,-21.9],
 [1939,9,1,2,50,52.2,21.0],[2022,2,24,2,0,50.4,30.5],[1963,11,22,18,30,32.8,-96.8],
 [2008,8,8,12,8,39.9,116.4],[1970,1,1,0,0,-34.6,-58.4],[2024,4,8,18,17,25.7,-100.3]
];
for(const [y,m,d,h,mi,lat,lon] of cases){
  const r=SabrEngine.compute({y,m,d,h,mi,tz:'UTC',lat,lon,system:'placidus'});
  const o={y,m,d,h,mi,lat,lon,asc:r.chart.asc,mc:r.chart.mc};
  for(const p of r.chart.planets) o[p.key]=p.lon;
  console.log(JSON.stringify(o));
}
