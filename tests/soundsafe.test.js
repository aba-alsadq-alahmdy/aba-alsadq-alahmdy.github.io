// Listening-safety descriptors and dose arithmetic (assets/sound-safe.js).
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
let fail=0;function chk(c,m){if(!c){console.error('FAIL',m);fail=1;}}
global.window={};global.document={createElement(){return {}},addEventListener(){}};
eval(fs.readFileSync(root+'/assets/sound-safe.js','utf8'));
eval(fs.readFileSync(root+'/assets/sound-ext.js','utf8'));
const S=window.SOUNDSAFE,E=window.SOUNDEXT,sr=44100,n=sr*3,x=new Float64Array(n);
for(let i=0;i<n;i++)x[i]=0.5*Math.sin(2*Math.PI*4000*i/sr);
const D=S.descriptors(x,sr,E.welch);
chk(Math.abs(D.peakDb+6.02)<0.1,'peak dB '+D.peakDb);
chk(Math.abs(D.rmsDb+9.03)<0.1,'rms dB '+D.rmsDb);
chk(Math.abs(D.crest-3.01)<0.1,'crest '+D.crest);
chk(Math.abs(D.centroid-4000)<30,'centroid '+D.centroid);
chk(D.share36>0.95,'3-6 kHz share '+D.share36);
chk(D.range!==null&&D.range<0.5,'steady tone has ~0 loudness range '+D.range);
chk(Math.abs(S.allowedHours(80,80)-40)<1e-9,'80 dB = 40 h');
chk(Math.abs(S.allowedHours(83,80)-40/Math.pow(10,0.3))<1e-9&&Math.abs(S.allowedHours(83,80)-20)<0.1,'+3 dB halves');
chk(Math.abs(S.allowedHours(75,75)-40)<1e-9,'children 75 dB = 40 h');
chk(Math.abs(S.dose(80,20).adultPct-50)<1e-9,'20 h at 80 dB is 50%');
chk(S.dose(80,40).childPct>S.dose(80,40).adultPct,'child limit is stricter');
// text rules for the new file: no verdict words in our voice, no Eastern digits
const src=fs.readFileSync(root+'/assets/sound-safe.js','utf8');
chk(!/[٠-٩]/.test(src),'Eastern digits');
chk(!/\u2014/.test(src),'em dash');
if(fail)process.exit(1);console.log('soundsafe ok');
