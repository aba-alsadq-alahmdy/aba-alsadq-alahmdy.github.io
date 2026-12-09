(function(){
var SOL=[174,285,396,417,528,639,741,852,963];
var NFFT=16384,FMIN=50,FMAX=2000;
function fftInPlace(re,im){
 var n=re.length,i,j,k,m,t;
 for(i=1,j=0;i<n;i++){var bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(var len=2;len<=n;len<<=1){
  var ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;
  for(i=0;i<n;i+=len){var cr=1,ci=0;
   for(k=0;k<h;k++){var a=i+k,b=a+h,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
    re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;var nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}
}
// Welch average power spectrum (Hann window, 50% overlap). Returns {p:Float64Array(NFFT/2), df}
function spectrum(x,sr){
 var n=NFFT,hop=n/2,w=new Float64Array(n),i;
 for(i=0;i<n;i++)w[i]=0.5-0.5*Math.cos(2*Math.PI*i/(n-1));
 var p=new Float64Array(n/2),cnt=0,re=new Float64Array(n),im=new Float64Array(n);
 var last=Math.max(0,x.length-n);
 for(var s=0;s<=last;s+=hop){
  var e=0;for(i=0;i<n;i++){var v=(s+i<x.length?x[s+i]:0);re[i]=v*w[i];im[i]=0;e+=v*v;}
  if(e/n<1e-10)continue; // skip digital silence
  fftInPlace(re,im);
  for(i=0;i<n/2;i++)p[i]+=re[i]*re[i]+im[i]*im[i];cnt++;
 }
 if(cnt)for(i=0;i<p.length;i++)p[i]/=cnt;
 return {p:p,df:sr/n,frames:cnt};
}
function peaks(sp,count){
 var p=sp.p,df=sp.df,lo=Math.ceil(FMIN/df),hi=Math.min(p.length-2,Math.floor(FMAX/df)),c=[],i;
 var mx=0;for(i=lo;i<=hi;i++)if(p[i]>mx)mx=p[i];
 if(!mx)return [];
 for(i=lo+1;i<hi;i++)if(p[i]>p[i-1]&&p[i]>=p[i+1]){
  var a=Math.log(p[i-1]+1e-30),b=Math.log(p[i]+1e-30),d=Math.log(p[i+1]+1e-30),den=a-2*b+d,off=den?0.5*(a-d)/den:0;
  c.push({f:(i+off)*df,db:10*Math.log10(p[i]/mx),v:p[i]});
 }
 c.sort(function(a,b){return b.v-a.v;});
 var out=[];
 for(i=0;i<c.length&&out.length<count;i++){var near=out.some(function(o){return Math.abs(o.f-c[i].f)<Math.max(8,0.03*o.f);});if(!near)out.push(c[i]);}
 return out;
}
// energy near each Solfeggio frequency
function bandEnergy(sp,f){
 var p=sp.p,df=sp.df,hw=Math.max(0.015*f,2*df),i,tot=0,inb=0,ring=0,rn=0,bn=0;
 var lo=Math.ceil(FMIN/df),hi=Math.min(p.length-1,Math.floor(FMAX/df));
 for(i=lo;i<=hi;i++){tot+=p[i];var d=Math.abs(i*df-f);
  if(d<=hw){inb+=p[i];bn++;}else if(d<=0.15*f&&d>=0.05*f){ring+=p[i];rn++;}}
 var inM=bn?inb/bn:0,rM=rn?ring/rn:0;
 return {f:f,share:tot?inb/tot:0,db:(inM>0&&rM>0)?10*Math.log10(inM/rM):null,half:hw};
}
// YIN-style fundamental estimation on a decimated copy of the signal
function decimate(x,sr){var k=Math.max(1,Math.floor(sr/8000)),n=Math.floor(x.length/k),y=new Float32Array(n);
 for(var i=0;i<n;i++){var s=0;for(var j=0;j<k;j++)s+=x[i*k+j];y[i]=s/k;}return {y:y,sr:sr/k};}
function pitchTrack(x,sr){
 var D=decimate(x,sr),y=D.y,fs=D.sr,W=512,hop=256,tmin=Math.floor(fs/800),tmax=Math.min(Math.floor(fs/65),W-1),out=[];
 var d=new Float64Array(tmax+2),cm=new Float64Array(tmax+2);
 for(var s=0;s+W+tmax<y.length;s+=hop){
  var en=0,i,t;for(i=0;i<W;i++)en+=y[s+i]*y[s+i];
  var t0=s/fs;
  if(en/W<1e-7){out.push({t:t0,f:null});continue;}
  d[0]=0;cm[0]=1;var run=0;
  for(t=1;t<=tmax;t++){var sum=0;for(i=0;i<W;i++){var df=y[s+i]-y[s+i+t];sum+=df*df;}d[t]=sum;run+=sum;cm[t]=run?d[t]*t/run:1;}
  var best=-1;
  for(t=tmin;t<=tmax;t++){if(cm[t]<0.15){while(t+1<=tmax&&cm[t+1]<cm[t])t++;best=t;break;}}
  if(best<0){out.push({t:t0,f:null});continue;}
  var tt=best;
  if(best>1&&best<tmax){var a=cm[best-1],b=cm[best],c=cm[best+1],den=a-2*b+c;if(den)tt=best+0.5*(a-c)/den;}
  out.push({t:t0,f:fs/tt});
 }
 return out;
}
function pitchStats(tr){
 var v=tr.filter(function(o){return o.f!==null;}).map(function(o){return o.f;}).sort(function(a,b){return a-b;});
 if(v.length<5)return {voiced:tr.length?v.length/tr.length:0,n:v.length};
 var q=function(p){return v[Math.min(v.length-1,Math.floor(p*(v.length-1)))];};
 var m=0;v.forEach(function(a){m+=a;});
 return {voiced:v.length/tr.length,n:v.length,mean:m/v.length,median:q(0.5),lo:q(0.05),hi:q(0.95)};
}
// A clean single tone above the tracker range (800 Hz) can read an octave low.
// When nearly all spectral power sits at the dominant peak and that peak matches 2x the
// measured fundamental, the dominant peak is the true fundamental. Returns null when no fix.
function octaveFix(med,dom,share){
 if(!med||!dom||share===undefined)return null;
 if(share>=0.6&&Math.abs(2*med-dom)/dom<0.03)return dom;
 return null;
}
var NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
var NAR=['دو','دو دييز','ري','ري دييز','مي','فا','فا دييز','صول','صول دييز','لا','لا دييز','سي'];
function noteAr(f){if(!f)return '';var x=69+12*Math.log2(f/440),m=Math.round(x),c=Math.round(100*(x-m));return NAR[((m%12)+12)%12]+' في الأوكتاف '+(Math.floor(m/12)-1)+'، '+(c>=0?'أعلى':'أدنى')+' بنحو '+Math.abs(c)+' سنتًا';}
function noteName(f){if(!f)return '';var m=Math.round(69+12*Math.log2(f/440)),c=Math.round(100*(69+12*Math.log2(f/440)-m));return NOTES[((m%12)+12)%12]+(Math.floor(m/12)-1)+(c>=0?' +':' ')+c+' cents';}
function analyze(x,sr){
 var sp=spectrum(x,sr);
 return {sr:sr,seconds:x.length/sr,sp:sp,peaks:peaks(sp,6),sol:SOL.map(function(f){return bandEnergy(sp,f);}),track:pitchTrack(x,sr)};
}
function mix(buf,maxSec){
 var n=Math.min(buf.length,Math.floor(buf.sampleRate*maxSec)),ch=buf.numberOfChannels,out=new Float32Array(n);
 for(var c=0;c<ch;c++){var d=buf.getChannelData(c);for(var i=0;i<n;i++)out[i]+=d[i]/ch;}
 return out;
}
// ---------- UI ----------
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function f1(v){return (Math.round(v*10)/10).toString();}
function fitCanvas(c,h){var dpr=window.devicePixelRatio||1,w=c.parentNode.clientWidth||320;c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return {g:g,w:w,h:h};}
function drawSpectrum(c,R){
 var o=fitCanvas(c,260),g=o.g,w=o.w,h=o.h,L=44,B=34,T=10,sp=R.sp,F0=50,F1=1200;
 g.clearRect(0,0,w,h);g.font='15px sans-serif';g.textBaseline='middle';g.direction='ltr';
 var lo=Math.ceil(F0/sp.df),hi=Math.floor(F1/sp.df),mx=0,i;
 for(i=lo;i<=hi;i++)if(sp.p[i]>mx)mx=sp.p[i];
 var X=function(f){return L+(f-F0)/(F1-F0)*(w-L-6);},Y=function(db){return T+(0-db)/70*(h-T-B);};
 g.strokeStyle='#d8cdbb';g.fillStyle='#6b5d4a';g.lineWidth=1;
 [0,-20,-40,-60].forEach(function(db){g.beginPath();g.moveTo(L,Y(db));g.lineTo(w-6,Y(db));g.stroke();g.textAlign='right';g.fillText(String(db),L-4,Y(db));});
 g.textAlign='center';[400,800].forEach(function(f){g.fillText(String(f),X(f),h-B+14);});
 g.textAlign='left';
 g.strokeStyle='#b9893a';g.setLineDash([3,3]);
 SOL.forEach(function(f){g.beginPath();g.moveTo(X(f),T);g.lineTo(X(f),h-B);g.stroke();});g.setLineDash([]);
 if(!mx)return;
 g.strokeStyle='#6b3d1c';g.lineWidth=1.5;g.beginPath();
 for(i=lo;i<=hi;i++){var db=Math.max(-70,10*Math.log10(sp.p[i]/mx+1e-12));var x=X(i*sp.df),y=Y(db);if(i===lo)g.moveTo(x,y);else g.lineTo(x,y);}
 g.stroke();
}
function drawPitch(c,R){
 var o=fitCanvas(c,200),g=o.g,w=o.w,h=o.h,L=44,B=46,T=10;g.clearRect(0,0,w,h);g.font='15px sans-serif';g.textBaseline='middle';g.direction='ltr';
 var v=R.track.filter(function(p){return p.f!==null;});
 if(!v.length){g.fillStyle='#6b5d4a';g.textAlign='center';g.fillText('لم توجد نغمة',w/2,h/2);return;}
 var mn=Math.min.apply(null,v.map(function(p){return p.f;})),mxv=Math.max.apply(null,v.map(function(p){return p.f;}));
 mn=Math.max(60,Math.floor(mn/20)*20-20);mxv=Math.min(820,Math.ceil(mxv/20)*20+20);
 var T1=R.track[R.track.length-1].t||1,X=function(t){return L+t/T1*(w-L-6);},Y=function(f){return T+(mxv-f)/(mxv-mn)*(h-T-B);};
 g.strokeStyle='#d8cdbb';g.fillStyle='#6b5d4a';g.textAlign='right';
 [mn,(mn+mxv)/2,mxv].forEach(function(f){g.beginPath();g.moveTo(L,Y(f));g.lineTo(w-6,Y(f));g.stroke();g.fillText(String(Math.round(f)),L-4,Y(f));});
 g.textAlign='center';g.fillText('0',X(0),h-B+14);g.fillText(f1(T1)+' ث',w-24,h-B+14);g.fillText('الزمن بالثواني',w/2,h-12);
 g.fillStyle='#6b3d1c';R.track.forEach(function(p){if(p.f!==null){g.beginPath();g.arc(X(p.t),Y(p.f),2,0,6.3);g.fill();}});
}
function render(R,out){
 out.textContent='';
 var st=pitchStats(R.track);
 var deep=document.createElement('details');deep.id='snDeep';deep.className='snDet';
 var dsum0=document.createElement('summary');dsum0.textContent='للمصادر والتفاصيل (مغلق، اضغط لفتحه)';deep.appendChild(dsum0);
 deep.addEventListener('toggle',function(){if(deep.open)window.dispatchEvent(new Event('resize'));});
 var sm=el('div','note sumbox');sm.id='snSum';sm.appendChild(el('h3','','الخلاصة'));
 function ln(lab,val){var p=el('p','sl');p.appendChild(el('b','',lab));var bd=document.createElement('bdi');bd.setAttribute('dir','ltr');bd.textContent=val;p.appendChild(bd);return p;}
 sm.appendChild(el('p','sl','مدة المقطع: '+f1(R.seconds)+' ثانية.'));
 if(st.mean){sm.appendChild(el('p','sl','النغمة الأساسية: تتراوح غالبًا بين '+Math.round(st.lo)+' و'+Math.round(st.hi)+' هرتز، وأقرب نغمة موسيقية لمتوسطها: '+noteAr(st.mean)+' (السنت موضّح في القسم 2).'));
  sm.appendChild(el('p','sl','متوسط النغمة الأساسية: '+Math.round(st.mean)+' هرتز.'));}
 else sm.appendChild(el('p','sl','لم نجد نغمة أساسية واضحة (قد يكون الصوت ضجيجًا أو متعدد الأصوات).'));
 if(R.peaks.length)sm.appendChild(el('p','sl','أقوى تردد في الطيف (من 50 إلى 2000 هرتز): حول '+Math.round(R.peaks[0].f)+' هرتز.'));
 var wl=el('p','sl');wl.id='snWideLine';sm.appendChild(wl);
 sm.appendChild(el('h4','','كيف قِيس كل بند في القالب المختصر'));
 var meas=[
  ['مدة المقطع','عدد القراءات الصوتية في الملف بعد فتحه، مقسومًا على عدد القراءات في الثانية، ويُحلَّل أول 180 ثانية كحد أقصى'],
  ['التردد الغالب','أقوى قمة في المسح الواسع (20 هرتز إلى 20 ألف) إن توفر، وإلا أقوى قمة في طيف 50 إلى 2000 هرتز'],
  ['النغمة الأساسية','نقسم الصوت إلى مقاطع قصيرة ونبحث في كل مقطع عن أبرز دورة متكررة، ونأخذ الوسيط عبر الزمن (للمتخصصين: فرق الإشارة مع التطبيع التراكمي، مدى 65 إلى 800 هرتز، مع تصحيح قراءة النغمة النقية إن ظهرت بنصف التردد الحقيقي (أي أوكتافًا أخفض)، وذلك من أقوى تردد فيها)'],
  ['أقرب نغمة موسيقية لمتوسطها','أقرب نغمة في السلم الموسيقي المعتدل (اثنتا عشرة نغمة متساوية البعد، ونغمة لا عند 440 هرتز) لمتوسط النغمة، مع مقدار البعد بالسنت'],
  ['متوسط النغمة الأساسية','متوسط قراءات المتتبع في النوافذ التي وُجدت فيها نغمة واضحة'],
  ['أقوى تردد في الطيف (50 إلى 2000 هرتز)','أعلى قمة في ذلك المدى من طيف الترددات المحسوب من المقطع'],
  ['أقوى تردد في المدى كله (المهيمن)','أقوى قمة في المسح الواسع من 20 هرتز إلى 20 ألف هرتز، ويظهر «لم يُقَس» إن تعذّر المسح الواسع في المتصفح']
 ];
 meas.forEach(function(mm){var p=el('p','sl');p.appendChild(el('b','',mm[0]+': '));p.appendChild(document.createTextNode(mm[1]+'.'));sm.appendChild(p);});
 var L5=[];
 if(R.peaks[0])L5.push({label:'أقوى تردد في الطيف',f:R.peaks[0].f});
 if(R.peaks[1])L5.push({label:'ثاني أقوى تردد',f:R.peaks[1].f});
 if(R.peaks[2])L5.push({label:'ثالث أقوى تردد',f:R.peaks[2].f});
 if(st.mean)L5.push({label:'متوسط النغمة الأساسية',f:st.mean});
 if(window.FREQSYS&&L5.length){
  sm.appendChild(el('h4','','ما ينسبه كل مؤلف لهذه الترددات'));
  sm.appendChild(el('p','src','هذه أقوال المؤلفين عن جداولهم لا أقوالنا. نأخذ لكل تردد أقرب رقم في جدول كل مؤلف، ونعرض ما يقوله إن وقع ضمن الهامش المختار. حيث لا يذكر المؤلف شيئًا نكتب «لا يوجد مصدر».'));
  sm.appendChild(el('p','src','طريقة القالب المختصر في الأعلى: لكل بند نأخذ أقرب رقم في جداولنا الثلاثة مجتمعة مهما كان بعيدًا، وننقل وصفه وتقييمه وشاكرته دون اسم صاحبه. نسبة القرب 100% عند التطابق التام وتنقص بانتظام كلما بَعُد الرقم: النسبة = 100 ÷ (1 + الفرق النسبي بالمئة)، بحد أدنى 1% مهما كان بعيدًا؛ فرق 1% يعطي 50%، وفرق 10% يعطي نحو 9%. التقييم (إيجابي أو سلبي) من خانة التقييم في بيانات الجدول، و«غير محدد» حين لا تقييم فيها. ومقدّر النغمة لا يتجاوز 800 هرتز، فما فوقه يظهر «غير محدد»، إلا النغمة النقية الواحدة فتُصحَّح قراءتها تلقائيًا من أقوى تردد فيها.'));
  var lab=el('label','','الهامش المسموح: ');lab.setAttribute('for','snTol');var sel=el('select');sel.id='snTol';
  [[1.5,'±1.5% (الأضيق)'],[3,'±3%'],[6,'±6% (الأوسع)']].forEach(function(v){var o=el('option','',v[1]);o.value=v[0];if(v[0]===3)o.selected=true;sel.appendChild(o);});
  var tp=el('p','sl');tp.appendChild(lab);tp.appendChild(sel);sm.appendChild(tp);
  var box=el('div','');box.setAttribute('aria-live','polite');sm.appendChild(box);
  var drawAttr=function(){
   box.textContent='';var tol=parseFloat(sel.value);
   L5.forEach(function(it){
    var q=el('div','sfq');q.appendChild(el('b','',it.label+': '+f1(it.f)+' هرتز'));
    window.FREQSYS.describe(it.f,tol).forEach(function(d){
     var pp=el('p','au');pp.appendChild(el('b','','بحسب '+d.short+': '));
     if(!d.ok){pp.appendChild(document.createTextNode('لا مدخل قريب ضمن ±'+tol+'% (أقرب رقم في جدوله '+d.near+' هرتز، الفرق '+(Math.round(d.pct*10)/10)+'%).'));}
     else{
      var t='الشاكرا: '+(d.chakra||'لا يوجد مصدر')+'. الجسد أو الدماغ: '+(d.body||'لا يوجد مصدر')+'. ما ينسبه: '+d.claim+'. ضرر منسوب: لا يوجد مصدر. (أقرب رقم في جدوله '+d.near+' هرتز، الفرق '+(Math.round(d.pct*10)/10)+'%.)';
      pp.appendChild(document.createTextNode(t));
     }
     q.appendChild(pp);
    });
    box.appendChild(q);
   });
   var tt=window.FREQSYS.tally(L5.map(function(i){return i.f;}),tol),qq=el('div','sfq');qq.appendChild(el('b','','الإجمالي بحسب كل جدول'));
   tt.forEach(function(r){var pp=el('p','au');pp.appendChild(el('b','','بحسب جدول '+r.short+': '));
    pp.appendChild(document.createTextNode('من '+r.total+' ترددات قيست: '+r.pos+' قرب مدخل في جدول المؤلف، و'+r.none+' بلا مدخل قريب، و'+r.neg+' قرب مدخل يذكر له المؤلف ضررًا'+(r.negStated?'.':' (لا يذكر المؤلف ضررًا لأي تردد في جدوله).')));qq.appendChild(pp);});
   qq.appendChild(el('p','src','هذا عدّ لمطابقات الأرقام مع جدول كل مؤلف فقط. لا يوجد مصدر يقيّم مقطعًا كاملًا، فلا نحكم بأن المقطع نافع أو ضار، ولا نقول إن لأي تردد أثرًا.'));
   qq.appendChild(el('p','src',window.FREQSYS.harmLine()));
   box.appendChild(qq);
  };
  sel.addEventListener('change',drawAttr);drawAttr();
 }
 var nav=el('p','sl');nav.appendChild(document.createTextNode('انتقل إلى: '));
 [['#snDet','التفاصيل (الرسوم والجداول)'],['#sxWide','المدى الواسع (20 هرتز إلى 20 ألف)'],['#sxBox','غرفة هادئة واهتزاز الهاتف'],['#sn5','جداول المؤلفين بالتفصيل']].forEach(function(l,i){if(i)nav.appendChild(document.createTextNode(' · '));var a=el('a','',l[1]);a.href=l[0];if(l[0]!=='#sxBox')a.addEventListener('click',function(){var dp=document.getElementById('snDeep');if(dp&&!dp.open){dp.open=true;}var d=document.getElementById('snDet');if(d&&!d.open){d.open=true;}});nav.appendChild(a);});
 sm.appendChild(nav);
 sm.appendChild(el('p','src','هذه قياسات للصوت نفسه، ولا تدل على أثر في الجسد أو النفس. الجداول التفصيلية أدناه.'));
 deep.appendChild(sm);
 var det=document.createElement('details');det.id='snDet';det.className='snDet';det.open=true;var dsum=document.createElement('summary');dsum.textContent='التفاصيل: الرسوم والجداول (مغلقة، اضغط لفتحها)';det.appendChild(dsum);var body=el('div','');body.id='snDetBody';det.appendChild(body);deep.appendChild(det);
 det.addEventListener('toggle',function(){if(det.open)window.dispatchEvent(new Event('resize'));});
 var s1=el('div','rdsec');s1.appendChild(el('h4','','1. طيف الترددات'));
 s1.appendChild(el('p','','المحور الأفقي: التردد بالهرتز (50 إلى 1200؛ الأرقام عند 400 و800). المحور الرأسي: القوة بالديسيبل بالنسبة لأقوى نقطة (0). الخطوط المتقطعة الذهبية عند ترددات السولفيج التسعة.'));
 var c1=el('div','cvwrap');var cv=el('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','رسم طيف الترددات');c1.appendChild(cv);s1.appendChild(c1);body.appendChild(s1);
 var s2=el('div','rdsec');s2.appendChild(el('h4','','2. النغمة الأساسية عبر الزمن'));
 if(st.mean){s2.appendChild(el('p','','المتوسط: '+f1(st.mean)+' هرتز (أقرب نغمة موسيقية: '+noteName(st.mean)+'؛ الحرف والرقم اسم النغمة، والسنت جزء من مئة من نصف الدرجة الموسيقية). الوسيط: '+f1(st.median)+'. المدى (من 5% إلى 95% من القياسات): '+f1(st.lo)+' إلى '+f1(st.hi)+' هرتز. نسبة الأجزاء التي وُجدت فيها نغمة واضحة: '+Math.round(100*st.voiced)+'%.'));}
 else s2.appendChild(el('p','','لم تُقاس نغمة أساسية ثابتة في هذا المقطع.'));
 var c2=el('div','cvwrap');var cv2=el('canvas');cv2.setAttribute('role','img');cv2.setAttribute('aria-label','رسم النغمة الأساسية عبر الزمن');c2.appendChild(cv2);s2.appendChild(c2);
 s2.appendChild(el('p','src','الصوت البشري أو الآلة له نغمة أساسية وسلسلة من الأصداء (الهارمونيات) فوقها. القارئ الواحد يتحرك صوته بين نغمات كثيرة، فلا يوجد «تردد واحد» له.'));
 s2.appendChild(el('p','src','تُقاس النغمة الأساسية حتى 800 هرتز؛ وإذا كان المقطع نغمة نقية واحدة فوقه، صُحِّحت القراءة تلقائيًا من التردد الغالب بدل أن تظهر أوكتافًا أخفض (أي نصف التردد الحقيقي).'));
 body.appendChild(s2);
 var s3=el('div','rdsec');s3.appendChild(el('h4','','3. أقوى الترددات في الطيف'));
 var t3=el('table');var th=el('tr');['التردد (هرتز)','المستوى (ديسيبل)'].forEach(function(h){th.appendChild(el('th','',h));});t3.appendChild(th);
 R.peaks.forEach(function(p){var r=el('tr');r.appendChild(el('td','',f1(p.f)));r.appendChild(el('td','',f1(p.db)));t3.appendChild(r);});
 var tw=el('div','tblw');tw.appendChild(t3);s3.appendChild(tw);
 s3.appendChild(el('p','src','القمم المحسوبة بين 50 و2000 هرتز. القمم المتتالية عادة مضاعفات النغمة الأساسية، وليست ترددات منفصلة.'));body.appendChild(s3);
 var s4=el('div','rdsec');s4.appendChild(el('h4','','4. الطاقة قرب ترددات السولفيج'));
 s4.appendChild(el('p','','لكل تردد نأخذ شريطًا ضيقًا حوله (±1.5% أو ما يعادل نقطتين في الطيف، أيهما أكبر) ونقيس: نسبة طاقة الطيف (50 إلى 2000 هرتز) الواقعة فيه، ومقدار ارتفاعه عن ما حوله بالديسيبل (موجب يعني بروزًا عما حوله).'));
 var t4=el('table');var h4=el('tr');['التردد','نسبة الطاقة','البروز عمّا حوله (ديسيبل)'].forEach(function(h){h4.appendChild(el('th','',h));});t4.appendChild(h4);
 R.sol.forEach(function(b){var r=el('tr');r.appendChild(el('td','',String(b.f)));r.appendChild(el('td','',(b.share*100).toFixed(2)+'%'));r.appendChild(el('td','',b.db===null?'-':f1(b.db)));t4.appendChild(r);});
 var tw4=el('div','tblw');tw4.appendChild(t4);s4.appendChild(tw4);
 s4.appendChild(el('p','src','القياس حقيقة عن هذا المقطع. أما الفوائد التي تُنسب لهذه الترددات (إصلاح الحمض النووي، التحرر من الذنب، إلخ) فادعاءات أصحابها، ولم نفتح ما يثبتها علميًا، ولا ندّعي هنا أثرًا لأي تردد. تردد قوي قرب 528 يعني فقط أن النغمة قريبة من ذلك الرقم، وقد يحدث صدفة لأن النغمات متصلة وليست أرقامًا منفصلة.'));body.appendChild(s4);
 if(window.FREQSYS){
  var s5=el('div','rdsec');s5.id='sn5';s5.appendChild(el('h4','','5. أين تقع ترددات مقطعك في جداول المؤلفين؟'));
  var L5=[];
  if(R.peaks[0])L5.push({label:'الأقوى في الطيف',f:R.peaks[0].f});
  if(R.peaks[1])L5.push({label:'الثاني في القوة',f:R.peaks[1].f});
  if(R.peaks[2])L5.push({label:'الثالث في القوة',f:R.peaks[2].f});
  if(st.mean)L5.push({label:'متوسط النغمة الأساسية',f:st.mean});
  if(L5.length){s5.appendChild(el('p','src','إن لم يتسع الجدول لعرض هاتفك مرّر الجدول جانبيًا لترى كل المؤلفين.'));s5.appendChild(window.FREQSYS.section(L5));s5.appendChild(el('p','src','القمم الثانوية غالبًا مضاعفات للنغمة الأساسية، فلا تُعدّ ترددات منفصلة. الجداول وما ينسب إليها بتفصيله ومصادره في صفحة '));var lk=el('a','','أنظمة الترددات والشاكرات');lk.href='/frequency-systems.html';s5.lastChild.appendChild(lk);}
  else s5.appendChild(el('p','src','لا توجد ترددات قوية كافية للمطابقة.'));
  body.appendChild(s5);
 }
 deep.appendChild(el('div','note','قياسات رياضية للصوت المرفوع فقط. لا تُرفع الملفات ولا تُحفظ، والتحليل يجري داخل متصفحك. لا تقدّم هذه الأداة علاجًا ولا تشخيصًا.'));
 out.appendChild(deep);
 drawSpectrum(cv,R);drawPitch(cv2,R);
 var rs=function(){if(!cv.parentNode.clientWidth)return;drawSpectrum(cv,R);drawPitch(cv2,R);};window.onresize=rs;
}
function nearestAny(f){
 if(!window.FREQSYS)return null;
 var best=null;
 window.FREQSYS.data.systems.forEach(function(s){
  var n=window.FREQSYS.nearest(s,f);
  if(!best||n.pct<best.pct)best={pct:n.pct,claim:n.e.claim||'',valence:n.e.valence||'',chakra:n.e.chakra?n.e.chakra.split(' (')[0]:'',body:n.e.body||''};
 });
 return best;
}
function closeScore(pct){return Math.max(1,Math.round(100/(1+pct)));}
// append a period only when the text does not already end with sentence punctuation
function endPeriod(t){return /[.!؟?…)]\s*$/.test(t.trim())?'':'.';}
function renderSimple(R,wide,out){
 var st=pitchStats(R.track);
 var box=el('div','note sumbox');box.id='snSimple';
 box.appendChild(el('h3','','النتيجة باختصار'));
 box.appendChild(el('p','sl','تقدير آلي لقرب ترددك من أرقام في جداول كتّاب، وليس قياسًا لأثر الصوت ولا حكمًا عليه، وكل أرقام الجداول منسوبة حاليًا كإيجابية، فالنتيجة لا تقيس أثر الصوت.'));
 box.appendChild(el('p','sl','مدة المقطع: '+f1(R.seconds)+' ثانية.'));
 function item(label,fText,f){
  var w=el('div','sfq');
  var p=el('p','sl');p.appendChild(el('b','',label+': '));p.appendChild(document.createTextNode(fText));w.appendChild(p);
  var d=(f===null)?null:nearestAny(f);
  if(!d){
   w.appendChild(el('p','sl','تأثيره: غير محدد.'));
   w.appendChild(el('p','sl','إيجابي أم سلبي: غير محدد.'));
   w.appendChild(el('p','sl','أقرب لتحفيز شاكرا: غير محدد.'));
  }else{
   w.appendChild(el('p','sl','تأثيره: '+(d.claim?d.claim:'غير محدد')+'.'));
   var pct=closeScore(d.pct);
   var vp=el('p','sl');
   if(d.valence!=='positive'&&d.valence!=='negative'){vp.textContent='إيجابي أم سلبي: غير محدد.';}
   else{vp.appendChild(document.createTextNode(d.valence==='positive'?'إيجابي أم سلبي: إيجابي، بنسبة قرب ':'إيجابي أم سلبي: سلبي، بنسبة قرب '));var bd=document.createElement('bdi');bd.setAttribute('dir','ltr');bd.textContent=pct+'%';vp.appendChild(bd);vp.appendChild(document.createTextNode(' لأقرب رقم في الجداول'));if(pct<50)vp.appendChild(document.createTextNode(' (قرب بعيد، فالنسبة ضعيفة)'));vp.appendChild(document.createTextNode('.'));}
   w.appendChild(vp);
   w.appendChild(el('p','sl','أقرب لتحفيز شاكرا: '+(d.chakra?d.chakra:'غير محدد')+'.'));
   if(d.body)w.appendChild(el('p','sl','الجسم (من الجدول): '+d.body+endPeriod(d.body)));
  }
  box.appendChild(w);
 }
 var domPeak=(wide&&wide.peaks&&wide.peaks.length)?wide.peaks[0].f:(R.peaks.length?R.peaks[0].f:null);
 var fx=st.mean?octaveFix(st.median,domPeak,bandEnergy(R.sp,domPeak).share):null;
 if(fx!==null)st={voiced:st.voiced,n:st.n,mean:fx,median:fx,lo:st.lo,hi:st.hi};
 var pitchBad=!!(st.mean&&st.mean>800&&fx===null);
 var noteF=null,noteText='لا توجد.';
 if(st.mean&&!pitchBad){var midi=Math.round(69+12*Math.log2(st.mean/440));noteF=440*Math.pow(2,(midi-69)/12);noteText=noteAr(st.mean)+'.';}
 if(pitchBad)noteText='غير محدد (النغمة فوق مدى قياس هذه الأداة).';
 var wideF=(wide&&wide.peaks&&wide.peaks.length)?wide.peaks[0].f:null;
 var items=[
  ['التردد الغالب',domPeak?('حول '+Math.round(domPeak)+' هرتز.'):'لم يُقَس في هذا المقطع.',domPeak],
  ['النغمة الأساسية',st.mean?(pitchBad?'غير محدد (النغمة فوق مدى قياس هذه الأداة).':('حول '+Math.round(st.median)+' هرتز.')):'لم نجد نغمة واضحة في هذا المقطع.',(st.mean&&!pitchBad)?st.median:null],
  ['أقرب نغمة موسيقية لمتوسطها',noteText,noteF],
  ['متوسط النغمة الأساسية',st.mean?(pitchBad?'غير محدد (النغمة فوق مدى قياس هذه الأداة).':('حول '+Math.round(st.mean)+' هرتز.')):'لم نجد نغمة واضحة في هذا المقطع.',(st.mean&&!pitchBad)?st.mean:null],
  ['أقوى تردد في الطيف (50 إلى 2000 هرتز)',R.peaks.length?('حول '+Math.round(R.peaks[0].f)+' هرتز.'):'لم يُقَس في هذا المقطع.',R.peaks.length?R.peaks[0].f:null],
  ['أقوى تردد في المدى كله (المهيمن)',wideF?('حول '+Math.round(wideF)+' هرتز.'):'لم يُقَس في هذا المقطع.',wideF]
 ];
 items.forEach(function(it){item(it[0],it[1],it[2]);});
 box.appendChild(el('p','src','هذا القالب تقدير آلي: التأثير منقول من جداول مؤلفين دون أسمائهم هنا، والنسبة تقيس قرب ترددك من رقم الجدول لا قوة الدعوى، والتقييم مأخوذ من خانة التقييم في بيانات الجدول نفسه. لا يظهر «سلبي» ما لم تكن الخانة سلبية في البيانات. المصادر والجداول وطريقة الحساب والجرعة في القسم المغلق الذي يلي.'));
 out.insertBefore(box,out.firstChild);
}
function status(m){var s=document.getElementById('snStatus');if(s)s.textContent=m;}
function statusParts(parts){
 var s=document.getElementById('snStatus');if(!s)return;
 s.textContent='';
 parts.forEach(function(p){
  if(p.bdi){var b=document.createElement('bdi');if(p.ltr)b.setAttribute('dir','ltr');b.textContent=p.bdi;s.appendChild(b);}
  else s.appendChild(document.createTextNode(p.t));
 });
}
function dispName(n){try{return decodeURIComponent(n);}catch(e){return n;}}
function run(buf){
 var out=document.getElementById('snOut');status('جارٍ التحليل. قد يستغرق عدة ثوانٍ وقد تتوقف الصفحة لحظات.');out.textContent='';
 setTimeout(function(){try{var x=mix(buf,180);if(buf.__skipped)status('حُلّلت أجزاء من الملف: تعذّرت قراءة بعض أجزائه.');else if(buf.length/buf.sampleRate>180)status('حُلّلت أول 3 دقائق فقط.');else status('تم التحليل.');
  var R=analyze(x,buf.sampleRate);render(R,out);var wide=null;if(window.SOUNDEXT){try{wide=window.SOUNDEXT.renderWide(x,buf.sampleRate,out);}catch(e2){}}if(window.SOUNDSAFE&&window.SOUNDEXT){try{window.SOUNDSAFE.render(x,buf.sampleRate,out,window.SOUNDEXT.welch,document.getElementById('snSum'));}catch(e3){}}renderSimple(R,wide,out);var dt=document.getElementById('snDet');if(dt)dt.open=false;}catch(e){status('تعذّر التحليل: '+e.message);}},30);
}
function dClose(ctx){if(ctx&&ctx.close)ctx.close();}
function dec(ctx,ab){return new Promise(function(res,rej){ctx.decodeAudioData(ab,res,rej);});}
function tryNative(AC,ab){var ctx=new AC();return dec(ctx,ab).then(function(b){dClose(ctx);return b;},function(e){dClose(ctx);throw e;});}
function tryLow(ab){var ctx=new OfflineAudioContext(1,1,22050);return dec(ctx,ab);}
function tryChunked(AC,blob){
 var CS=4*1048576,rate=22050,got=[],secs=0,i=0,skipped=0;
 function fin(){
  if(secs<20)throw new Error('nodecode');
  var total=0;got.forEach(function(d){total+=d.length;});
  var ctx=new AC(),b=ctx.createBuffer(1,total,rate),o=0,out=b.getChannelData(0);
  got.forEach(function(d){out.set(d,o);o+=d.length;});dClose(ctx);b.__skipped=skipped;return b;
 }
 function next(){
  if(i*CS>=blob.size||secs>=200)return fin();
  var part=blob.slice(i*CS,(i+1)*CS);i++;
  return part.arrayBuffer().then(function(ab){return tryLow(ab);}).then(function(b){
   if(b.numberOfChannels>0){var d=b.getChannelData(0);got.push(d);secs+=d.length/rate;}
   return next();
  },function(){skipped++;return next();});
 }
 return next();
}
function readBytes(blob){
 var p1;try{p1=blob.arrayBuffer();}catch(e){p1=Promise.reject(e);}
 return Promise.resolve(p1).catch(function(){
  return new Promise(function(res,rej){
   var fr;try{fr=new FileReader();}catch(e){rej(e);return;}
   fr.onload=function(){res(fr.result);};
   fr.onerror=function(){rej(fr.error||new Error('read'));};
   try{fr.readAsArrayBuffer(blob);}catch(e){rej(e);}
  });
 }).catch(function(){
  if(typeof blob.stream!=='function')return Promise.reject(new Error('read'));
  var rd;try{rd=blob.stream().getReader();}catch(e){return Promise.reject(e);}
  var parts=[],n=0;
  function pump(){return rd.read().then(function(r){
   if(r.done){var out=new Uint8Array(n),o=0;parts.forEach(function(p){out.set(p,o);o+=p.length;});return out.buffer;}
   parts.push(r.value);n+=r.value.length;return pump();
  });}
  return pump();
 });
}
var pickedFile=null,pickedBuf=null,pickedName='';
function clearPick(){
 pickedFile=null;pickedBuf=null;pickedName='';
 var f=document.getElementById('snFile');if(f)f.value='';
}
function decodeBlob(blob,preBuf){
 var MB=1048576;
 if(blob.size>60*MB){status('الملف كبير جدًا ('+Math.round(blob.size/MB)+' ميغابايت) ولن يتحمله الهاتف. قصّ منه مقطعًا قصيرًا (دقيقة إلى ثلاث دقائق) وارفعه.');return;}
 var big=blob.size>25*MB;
 var AC=window.AudioContext||window.webkitAudioContext;if(!AC){status('المتصفح لا يدعم تحليل الصوت.');return;}
 status(big?'الملف كبير، قد تتوقف الصفحة لحظات. إن تعذّرت القراءة المعتادة نجرّب تلقائيًا قراءة أخف ثم قراءة مقطّعة.':'جارٍ قراءة الملف. قد يستغرق ذلك عدة ثوانٍ وقد تتوقف الصفحة لحظات.');
 (preBuf?Promise.resolve(preBuf):readBytes(blob)).then(function(ab){
  return tryNative(AC,ab.slice(0)).catch(function(){
   status('القراءة المعتادة تعذّرت، نجرّب قراءة أخف…');
   return tryLow(ab.slice(0)).catch(function(){
    status('نجرّب قراءته مقطّعًا…');
    return tryChunked(AC,new Blob([ab.slice(0)]));
   });
  });
 },function(){
  clearPick();
  status('اختر الملف من جديد، فالاختيار السابق لم يعد صالحًا.');
  throw 'quiet';
 })
 .then(run).catch(function(e){if(e==='quiet')return;status('وصل الملف ('+Math.max(1,Math.round(blob.size/MB))+' ميغابايت) لكن المتصفح عجز عن فكّ صوته بثلاث طرق. قد يكون طويلًا جدًا أو تالفًا أو محميًّا. قصّ منه دقيقة إلى ثلاث دقائق واحفظه MP3 أو WAV ثم ارفعه.');});
}
var rec=null,chunks=[],stream=null;
function toggleRec(btn){
 if(rec){rec.stop();return;}
 if(!navigator.mediaDevices||!window.MediaRecorder){status('التسجيل غير مدعوم في هذا المتصفح، ارفع ملفًا بدلًا منه.');return;}
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(s){
  stream=s;chunks=[];rec=new MediaRecorder(s);
  rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data);};
  rec.onstop=function(){stream.getTracks().forEach(function(t){t.stop();});var b=new Blob(chunks,{type:rec.mimeType});rec=null;btn.textContent='سجّل بالميكروفون';decodeBlob(b);};
  rec.start();btn.textContent='إيقاف التسجيل';status('جارٍ التسجيل… اضغط الزر مرة أخرى للإيقاف.');
 }).catch(function(){status('لم يُسمح بالميكروفون.');});
}
document.addEventListener('DOMContentLoaded',function(){
 var f=document.getElementById('snFile');if(!f)return;
 f.onchange=function(){
  if(!(f.files&&f.files[0]))return;
  var file=f.files[0];pickedFile=file;pickedBuf=null;pickedName=file.name||'';
  var o=document.getElementById('snOut');if(o)o.textContent='';
  var sz=file.size/1048576,szt=(sz>=10?String(Math.round(sz)):(Math.round(sz*10)/10).toFixed(1))+' ميغابايت';
  if(file.size>60*1048576){status('الملف كبير جدًا ('+Math.round(sz)+' ميغابايت) ولن يتحمله الهاتف. قصّ منه مقطعًا قصيرًا (دقيقة إلى ثلاث دقائق) وارفعه.');return;}
  statusParts([{t:'الملف المختار: '},{bdi:dispName(pickedName),ltr:1},{t:' ('},{bdi:szt},{t:'). جارٍ تحميله في الذاكرة…'}]);
  readBytes(file).then(function(ab){
   if(pickedFile!==file)return;
   pickedBuf=ab;
   statusParts([{t:'الملف جاهز: '},{bdi:dispName(pickedName),ltr:1},{t:' ('},{bdi:szt},{t:'). اضغط «حلل المقطع» للبدء.'}]);
  },function(){
   if(pickedFile!==file)return;
   statusParts([{t:'تعذّرت قراءة '},{bdi:dispName(pickedName),ltr:1},{t:' الآن؛ سنحاول مرة أخرى عند الضغط على «حلل المقطع».'}]);
  });
 };
 document.getElementById('snRec').onclick=function(){toggleRec(this);};
 var g=document.getElementById('snGo');if(g)g.onclick=function(){if(pickedFile)decodeBlob(pickedFile,pickedBuf);else status('اختر ملفًا أولًا من الزر بالأعلى.');};
});
window.__sound={spectrum:spectrum,peaks:peaks,bandEnergy:bandEnergy,pitchTrack:pitchTrack,pitchStats:pitchStats,octaveFix:octaveFix,endPeriod:endPeriod,analyze:analyze,render:render,SOL:SOL,noteName:noteName,decodeBlob:decodeBlob,decodeChunked:function(blob){var AC=window.AudioContext||window.webkitAudioContext;return tryChunked(AC,blob);}};
})();
