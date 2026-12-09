const fs=require('fs');
global.window={};global.document={addEventListener(){}};
eval(fs.readFileSync(__dirname+'/../assets/sound-ext.js','utf8'));
const S=window.SOUNDEXT;let fail=0;
function ok(c,m){if(!c){console.error('FAIL '+m);fail=1;}}
function tones(sr,sec,list){const n=sr*sec,x=new Float32Array(n);list.forEach(([f,a])=>{for(let i=0;i<n;i++)x[i]+=a*Math.sin(2*Math.PI*f*i/sr);});return x;}
// wide range: low, mid and high tones are all found, with log-scale separation
const sr=48000,x=tones(sr,6,[[50,0.2],[440,0.3],[3000,0.2],[12000,0.2],[18000,0.1]]);
const sp=S.welch(x,sr,32768,1),pk=S.widePeaks(sp,8,20,S.fmaxFor(sr),0.03);
[50,440,3000,12000,18000].forEach(f=>ok(pk.some(p=>Math.abs(p.f-f)/f<0.01),'wide peak near '+f+' Hz: '+pk.map(p=>p.f.toFixed(1)).join(',')));
ok(Math.abs(S.fmaxFor(32000)-15680)<1e-6,'fmax is capped near Nyquist for 32k');ok(S.fmaxFor(96000)===20000,'fmax capped at 20 kHz');
// band shares add up to about 1
const bs=S.bandShares(sp,S.fmaxFor(sr)),tot=bs.reduce((a,b)=>a+(b.share||0),0);ok(Math.abs(tot-1)<0.01,'band shares sum '+tot);
const bl=S.bandShares(sp,10000);ok(bl[4].cut===true&&bl[4].share>0,'top band is cut at the limit and reported');
const bn=S.bandShares(S.welch(tones(8000,4,[[300,1]]),8000,32768,1),S.fmaxFor(8000));ok(bn[4].share===null,'band wholly above Nyquist reported as outside range');
// quiet room: hum candidates for 50 and 60 Hz, not for 1000 Hz
function quiet(freqs){const xx=tones(sr,10,freqs.map(f=>[f,0.01]));const n=new Float32Array(xx.length);let s=1;for(let i=0;i<n.length;i++){s=(s*1664525+1013904223)>>>0;n[i]=xx[i]+((s/4294967296)-0.5)*1e-4;}
 const q=S.welch(n,sr,65536,1),A=S.abovePeaks(q,12,8,20,S.fmaxFor(sr));return {A,h:S.humCandidates(A.list,Math.max(1,q.df*1.5))};}
let r=quiet([50,100,1000]);ok(r.A.list.length>=3,'quiet peaks found '+r.A.list.length);ok(r.h.some(h=>h.base===50&&h.k===1)&&r.h.some(h=>h.base===50&&h.k===2),'50 Hz hum flagged');ok(!r.h.some(h=>Math.abs(h.f-1000)<2&&h.base===60),'1000 Hz is not a multiple of 60... ');
r=quiet([60,180]);ok(r.h.some(h=>h.base===60&&h.k===1)&&r.h.some(h=>h.base===60&&h.k===3),'60 Hz hum flagged');
r=quiet([1234.5]);ok(r.h.length===0,'1234.5 Hz not flagged as hum');
const sil=S.abovePeaks(S.welch(new Float32Array(480000),sr,65536,1),12,8,20,20000);ok(sil.list.length===0,'digital silence gives no peaks');
ok(S.rmsDb(tones(sr,1,[[440,0.5]]))>-10.1&&S.rmsDb(tones(sr,1,[[440,0.5]]))<-8.9,'rms dB of 0.5 sine is about -9');ok(S.rmsDb(new Float32Array(100))===-Infinity,'silent rms is -Infinity');
// vibration: gravity removed, real rate measured, band limited by Nyquist
function vib(rate,f,amp,sec,jit){const out=[];let t=1000;for(let i=0;i<rate*sec;i++){t+=1000/rate+(jit?((i*7919)%5-2)*jit:0);out.push({t:t,x:amp*Math.sin(2*Math.PI*f*(t-1000)/1000),y:9.8,z:0.3});}return out;}
let v=S.vibAnalyze(vib(60,7,0.5,15,0.3));
ok(!v.error&&Math.abs(v.rate-60)<2,'measured rate '+v.rate);ok(Math.abs(v.nyq-v.rate/2)<1e-9,'nyquist');ok(v.peaks[0]&&Math.abs(v.peaks[0].f-7)<0.6,'vibration peak '+(v.peaks[0]&&v.peaks[0].f));
ok(Math.abs(v.rms-0.5/Math.SQRT2)<0.06,'rms without gravity '+v.rms);ok(v.fmax<=0.95*v.nyq+1e-9&&v.fmax<35,'band reported is the real one, not 100 Hz: '+v.fmax);
v=S.vibAnalyze(vib(20,3,1,15,0));ok(v.nyq<11&&v.fmax<10,'20 Hz sensor gives a 10 Hz band');
ok(S.vibAnalyze(vib(60,7,0.5,0.2,0)).error,'too few samples is an error');
ok(S.vibAnalyze([]).error,'empty is an error');
// the page declares the statements and loads the scripts
const html=fs.readFileSync(__dirname+'/../sound.html','utf8');
['sound-ext.js?v=4','sound.js?v=17','snGo','sxQuiet','sxVib','sxLimits','metadata'].forEach(k=>{if(k!=='metadata')ok(html.includes(k),'sound.html has '+k);});
['حساسيته تضعف كثيرًا','التسجيل يبقى في هاتفك ولا يُرفع','المعادن ليس لها تردد صوتي ثابت','وليس صوتًا في الهواء','20 هرتز و20 ألف هرتز','تسمح المواصفات','قد يطلب أيفون إذن'].forEach(k=>ok(html.includes(k),'statement present: '+k));
if(fail)process.exit(1);console.log('soundext ok');
