/* بحث الموقع: فهرس مبني وقت البناء في assets/search-index.json، والبحث كله في المتصفح. */
(function(){
/* محرف تشكيل/تطويل واحد — بلا علم g لأن test مع علم g يتجاوز كل محرف ثانٍ */
var MARKC=/[ً-ْٰـ]/;
function nmap(s){var out='',map=[],i,c,d;for(i=0;i<s.length;i++){c=s[i];if(MARKC.test(c))continue;d=c;if('أإآٱ'.indexOf(c)>-1)d='ا';else if(c==='ة')d='ه';else if(c==='ى')d='ي';else d=d.toLowerCase();out+=d;map.push(i)}return[out,map]}
var IDX=null;
function load(){if(IDX)return IDX;IDX=fetch('/assets/search-index.json').then(function(r){return r.json()});return IDX}
function prep(r){if(!r._n){r._n=nmap(r.x);r._nh=nmap(r.t+' '+r.h)[0]}return r}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function escRe(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
/* مرادفات صغيرة، تُطابَق بعد التطبيع */
var ALIAS={
 'ابومعشر':'ابو معشر','ابو المعشر':'ابو معشر',
 'بطليموس':'بطلميوس','بطولوميوس':'بطلميوس','ptolemy':'بطلميوس','ptolemaeus':'بطلميوس',
 'افيسينا':'ابن سينا','avicenna':'ابن سينا','ibn sina':'ابن سينا','ibnsina':'ابن سينا',
 'abu mashar':'ابو معشر','abumashar':'ابو معشر','albumasar':'ابو معشر',
 'qabisi':'القبيصي','al-qabisi':'القبيصي','alqabisi':'القبيصي','alcabitius':'القبيصي','القابسي':'القبيصي',
 'alkindi':'الكندي','al-kindi':'الكندي',
 'ibn khaldun':'ابن خلدون','ibnkhaldun':'ابن خلدون','ابنخلدون':'ابن خلدون',
 'biruni':'البيروني','albiruni':'البيروني','al-biruni':'البيروني','البروني':'البيروني',
 'rhazes':'الرازي','alrazi':'الرازي','al-razi':'الرازي','razi':'الرازي',
 'geber':'جابر','jabir':'جابر'
};
/* حد الكلمة في النص المطبَّع */
var B='[\\s.,;:!؟?"\'«»\\(\\)\\[\\]\\-–—/]';
/* بادئات مسموحة قبل المطابقة، وأواخر قصيرة بعدها؛ المطابقة في أول الكلمة فقط */
var PRE='(?:وال|بال|لل|ال|[وبلف])?';
var SUF='(?:يات|ية|ات|ون|ين|ان|يه|ه|ة)?';
function wsre(t){var p=escRe(t);
 /* أداة و/ب/ف/ل/ك ثم ال التعريف في أول الكلمة اختياريتان: «والشمس» و«بالطالع» و«الثامن» */
 var m=t.match(/^[وبفلك]?ال(.{2,})$/);
 if(t.length>3&&m)p='(?:[وبفلك])?(?:ال)?'+escRe(m[1]);
 return new RegExp('(^|'+B+')'+PRE+p+SUF+'(?='+B+'|$)')}
function snippet(r,toks){var nx=r._n[0],map=r._n[1],pos=-1,i;
 for(i=0;i<toks.length;i++){var m=wsre(toks[i]).exec(nx);var p=m?m.index+m[1].length:-1;if(p<0)p=nx.indexOf(toks[i]);if(p>-1&&(pos<0||p<pos))pos=p}
 if(pos<0)pos=0;var start=Math.max(0,pos-70),end=Math.min(nx.length,pos+110);
 var raw=r.x.slice(map[start],map[end-1]+1);
 return(start>0?'…':'')+esc(raw)+(end<nx.length?'…':'')}
function flexre(t){var m={'ا':'[اأإآٱ]','ه':'[هة]','ي':'[يى]'};var D='[\\u064B-\\u0652\\u0670\\u0640]*';return t.split('').map(function(c){return(m[c]||escRe(c))+D}).join('')}
function mark(s,toks){toks.forEach(function(t){if(!t||t.length<2)return;var re=new RegExp('('+flexre(t)+')','gi');s=s.replace(re,'<mark>$1</mark>')});return s}
function search(q,cb){
 var nq=nmap(q)[0].replace(/\s+/g,' ').trim();
 nq=nq.replace(/'s\b/g,'').replace(/['’]/g,''); /* Ptolemy's ← ptolemys */
 if(nq.length<3){cb([],nq,true);return} /* استعلام أقصر من ثلاثة أحرف: تلميح بدل نتائج عشوائية */
 if(ALIAS[nq])nq=ALIAS[nq];
 var parts=nq.split(' ').filter(function(t){return t.length>0}).map(function(t){return ALIAS[t]||t});
 nq=parts.join(' ');
 /* نتجاهل الكلمات دون ثلاثة أحرف إلا إذا كان الاستعلام كله قصيرًا */
 var toks=parts.filter(function(t){return t.length>=3});
 if(!toks.length)toks=parts;
 if(!toks.length){cb([],nq);return}
 var res=toks.map(wsre);
 load().then(function(rows){
  var scored=[],i,r,j,inh,inx,sc;
  for(i=0;i<rows.length;i++){r=prep(rows[i]);sc=0;
   for(j=0;j<toks.length;j++){inh=res[j].test(r._nh);inx=res[j].test(r._n[0]);
    if(!inh&&!inx){sc=-1;break}
    sc+=(inh?4:0)+(inx?1:0)}
   if(sc>=0)scored.push([sc,i,r])}
  if(!scored.length){ /* رجوع إلى المطابقة الجزئية إذا لم تصب مطابقة أول الكلمة شيئًا */
   for(i=0;i<rows.length;i++){r=prep(rows[i]);sc=0;
    for(j=0;j<toks.length;j++){inh=r._nh.indexOf(toks[j])>-1;inx=r._n[0].indexOf(toks[j])>-1;
     if(!inh&&!inx){sc=-1;break}
     sc+=(inh?2:0)+(inx?1:0)}
    if(sc>=0)scored.push([sc,i,r])}}
  scored.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});
  cb(scored.slice(0,24).map(function(s){return s[2]}),toks,false)
 })
}
window.SabrSearch={search:search,snippet:snippet,mark:mark,esc:esc};
})();
