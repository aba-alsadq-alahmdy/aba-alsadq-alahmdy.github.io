const fs=require('fs');
const js=fs.readFileSync(__dirname+'/../assets/sound.js','utf8');
const html=fs.readFileSync(__dirname+'/../sound.html','utf8');
let fail=0;function ok(c,m){if(!c){console.error('FAIL '+m);fail=1;}}
ok(html.includes('id="snGo"'),'sound.html has the analyze button');
ok(html.includes('حلل المقطع'),'analyze button label present');
ok(js.includes('tryChunked'),'chunked fallback present');
ok(js.includes('OfflineAudioContext'),'low-rate fallback present');
const m=js.match(/f\.onchange=function\(\)\{[\s\S]*?\n \};/);
ok(m&&!m[0].includes('decodeBlob('),'choosing a file must not start analysis');
ok(js.includes('snGo'),'analyze button wired');
ok(!/[\u2013\u2014]/.test(js),'no en/em dashes in sound.js');
ok(js.includes('return blob.arrayBuffer().then(function(ab2){return tryLow(ab2);})'),'stage 2 re-reads the blob (decodeAudioData detaches the first buffer)');
ok(js.includes('b.__skipped=skipped'),'chunked decoder flags skipped chunks');
ok(js.includes('حُلّلت أجزاء من الملف'),'partial-analysis status present');
ok(js.includes('ميغابايت')&&!js.includes('ميجابايت'),'spelling ميغابايت only');
if(!fail)console.log('soundflow ok');
process.exit(fail);
