// Sound analyzer: synthetic tones must be measured correctly.
const fs=require('fs');
global.window={};global.document={addEventListener(){},getElementById(){return null;}};
eval(fs.readFileSync(__dirname+'/../assets/sound.js','utf8'));
const S=window.__sound;let fail=0;const sr=44100;
function tone(fs_,sec,harm){const n=sr*sec,x=new Float32Array(n);for(let i=0;i<n;i++){let v=0;for(let h=1;h<=(harm||1);h++)v+=Math.sin(2*Math.PI*fs_*h*i/sr)/h;x[i]=0.3*v/(harm?1.5:1);}return x;}
function chk(c,m){if(!c){console.error('FAIL',m);fail=1;}}
let R=S.analyze(tone(528,3,1),sr);
chk(Math.abs(R.peaks[0].f-528)<2,'peak 528 got '+R.peaks[0].f);
const st=S.pitchStats(R.track);chk(Math.abs(st.mean-528)<4,'pitch 528 got '+st.mean);
const b528=R.sol.find(b=>b.f===528),b417=R.sol.find(b=>b.f===417);
chk(b528.share>0.8,'share 528 '+b528.share);chk(b417.share<0.02,'share 417 '+b417.share);chk(b528.db>20,'prominence '+b528.db);
R=S.analyze(tone(220,3,6),sr);const s2=S.pitchStats(R.track);
chk(Math.abs(s2.mean-220)<3,'pitch 220 harmonic got '+s2.mean);chk(Math.abs(R.peaks[0].f-220)<2,'strongest 220 got '+R.peaks[0].f);
// glide 150->250 Hz: range reported
{const n=sr*3,x=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const f=150+100*i/n;ph+=2*Math.PI*f/sr;x[i]=0.3*Math.sin(ph);}
 const g=S.pitchStats(S.pitchTrack(x,sr));chk(g.lo<165&&g.hi>235,'glide range '+g.lo+'-'+g.hi);}
// noise: little voiced
{let seed=1;const x=new Float32Array(sr*3);for(let i=0;i<x.length;i++){seed=(seed*1664525+1013904223)>>>0;x[i]=0.3*(seed/4294967296-0.5)*2;}
 const nn=S.pitchStats(S.pitchTrack(x,sr));chk(nn.voiced<0.3,'noise voiced '+nn.voiced);}
// silence: no crash
{const R0=S.analyze(new Float32Array(sr),sr);chk(R0.peaks.length===0,'silence peaks');}
chk(S.SOL.join()==='174,285,396,417,528,639,741,852,963','solfeggio list');
chk(S.noteName(440).startsWith('A4'),'note name');
if(fail)process.exit(1);console.log('sound ok');
