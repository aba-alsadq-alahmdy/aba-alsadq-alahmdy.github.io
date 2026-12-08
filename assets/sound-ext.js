(function(){
// Wide-range analysis (20 Hz to 20 kHz), quiet-room mode and phone-vibration mode for sound.html.
var FLO=20,FHI=20000;
function fft(re,im){
 var n=re.length,i,j,k,m,t;
 for(i=1,j=0;i<n;i++){var bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(var len=2;len<=n;len<<=1){
  var ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;
  for(i=0;i<n;i+=len){var cr=1,ci=0;
   for(k=0;k<h;k++){var a=i+k,b=a+h,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
    re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;var nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}
}
// Welch average power spectrum. nwin = window length, pad = zero-padding factor (FFT size = nwin*pad).
function welch(x,sr,nwin,pad){
 pad=pad||1;var n=nwin*pad,hop=nwin>>1,w=new Float64Array(nwin),i,mean=0;
 for(i=0;i<x.length;i++)mean+=x[i];mean/=(x.length||1);
 for(i=0;i<nwin;i++)w[i]=0.5-0.5*Math.cos(2*Math.PI*i/(nwin-1));
 var p=new Float64Array(n/2),cnt=0,re=new Float64Array(n),im=new Float64Array(n),last=Math.max(0,x.length-nwin);
 for(var s=0;s<=last;s+=hop){
  var e=0;for(i=0;i<n;i++){var v=(i<nwin&&s+i<x.length)?(x[s+i]-mean):0;re[i]=v*(i<nwin?w[i]:0);im[i]=0;e+=v*v;}
  if(e/nwin<1e-14)continue;
  fft(re,im);for(i=0;i<n/2;i++)p[i]+=re[i]*re[i]+im[i]*im[i];cnt++;
 }
 if(cnt)for(i=0;i<p.length;i++)p[i]/=cnt;
 return {p:p,df:sr/n,frames:cnt};
}
function range(sp,f0,f1){var lo=Math.max(1,Math.ceil(f0/sp.df)),hi=Math.min(sp.p.length-2,Math.floor(f1/sp.df));return [lo,hi];}
function fmaxFor(sr){return Math.min(FHI,0.98*sr/2);}
// strongest local maxima in [f0,f1], at least minSep (ratio) apart; db is relative to the strongest in range
function widePeaks(sp,count,f0,f1,minSepRatio){
 var r=range(sp,f0,f1),lo=r[0],hi=r[1],p=sp.p,i,mx=0,c=[];
 for(i=lo;i<=hi;i++)if(p[i]>mx)mx=p[i];
 if(!mx)return [];
 for(i=lo+1;i<hi;i++)if(p[i]>p[i-1]&&p[i]>=p[i+1]){
  var a=Math.log(p[i-1]+1e-30),b=Math.log(p[i]+1e-30),d=Math.log(p[i+1]+1e-30),den=a-2*b+d,off=den?0.5*(a-d)/den:0;
  c.push({f:(i+off)*sp.df,v:p[i],db:10*Math.log10(p[i]/mx)});
 }
 c.sort(function(a,b){return b.v-a.v;});
 var out=[],sep=minSepRatio||0.03;
 for(i=0;i<c.length&&out.length<count;i++){var near=out.some(function(o){return Math.abs(o.f-c[i].f)<Math.max(2*sp.df,sep*o.f);});if(!near)out.push(c[i]);}
 return out;
}
var BANDS=[[20,60,'هدير منخفض جدًا'],[60,250,'منخفض'],[250,2000,'متوسط (معظم الكلام)'],[2000,6000,'متوسط عالٍ'],[6000,20000,'عالٍ']];
function bandShares(sp,f1max){
 var i,tot=0,res=[];
 var r=range(sp,FLO,f1max);for(i=r[0];i<=r[1];i++)tot+=sp.p[i];
 BANDS.forEach(function(b){
  var hi=Math.min(b[1],f1max);if(hi<=b[0]){res.push({lo:b[0],hi:b[1],name:b[2],share:null});return;}
  var q=range(sp,b[0],hi),s=0;for(i=q[0];i<=q[1];i++)s+=sp.p[i];
  res.push({lo:b[0],hi:b[1],name:b[2],share:tot?s/tot:0,cut:hi<b[1]});
 });
 return res;
}
function rmsDb(x){var s=0,i,m=0;for(i=0;i<x.length;i++)m+=x[i];m/=(x.length||1);for(i=0;i<x.length;i++){var v=x[i]-m;s+=v*v;}var r=Math.sqrt(s/(x.length||1));return r>0?20*Math.log10(r):-Infinity;}
function floorDb(sp,f0,f1){ // median bin power (dB, relative to a full-scale sine's bin power scale is not claimed; use as relative only)
 var r=range(sp,f0,f1),a=[],i;for(i=r[0];i<=r[1];i++)a.push(sp.p[i]);a.sort(function(x,y){return x-y;});
 return a.length?a[a.length>>1]:0;
}
// median power in a window around f (f/1.5 to f*1.5), leaving out the peak itself (+-5%): the local background
function localFloor(sp,f){
 var lo=Math.max(1,Math.floor(f/1.5/sp.df)),hi=Math.min(sp.p.length-2,Math.ceil(f*1.5/sp.df)),a=[],i,ex=Math.max(2,0.05*f/sp.df),c=f/sp.df;
 for(i=lo;i<=hi;i++)if(Math.abs(i-c)>ex)a.push(sp.p[i]);
 a.sort(function(x,y){return x-y;});return a.length?a[a.length>>1]:0;
}
// peaks that stand at least `thr` dB above their local background (not above one global level, so the natural
// rise of room noise toward low frequencies is not reported as peaks)
function abovePeaks(sp,thr,count,f0,f1){
 var fl=floorDb(sp,f0,f1);if(!(fl>0))return {floor:0,list:[]};
 var out=[];
 widePeaks(sp,300,f0,f1,0.02).forEach(function(p){var lf=localFloor(sp,p.f);if(lf>0){var d=10*Math.log10(p.v/lf);if(d>=thr){p.above=d;out.push(p);}}});
 out.sort(function(a,b){return b.above-a.above;});
 return {floor:fl,list:out.slice(0,count)};
}
// possible mains-hum relation: a peak within tol Hz of a whole multiple of 50 or 60 Hz. A possibility only, never a cause.
function humCandidates(list,tol){
 tol=tol||1;var out=[];
 list.forEach(function(p){[50,60].forEach(function(b){var k=Math.round(p.f/b);if(k>=1&&k<=12&&Math.abs(p.f-k*b)<=tol)out.push({f:p.f,base:b,k:k});});});
 return out;
}
// ---- phone vibration ----
function median(a){var b=a.slice().sort(function(x,y){return x-y;});return b.length?b[b.length>>1]:0;}
function vibAnalyze(S){ // S: [{t (ms), x, y, z}]
 if(!S||S.length<32)return {error:'قياسات قليلة جدًا'};
 var dts=[],i;for(i=1;i<S.length;i++){var d=S[i].t-S[i-1].t;if(d>0)dts.push(d);}
 var md=median(dts);if(!(md>0))return {error:'توقيت القياسات غير صالح'};
 var rate=1000/md,T=S[S.length-1].t-S[0].t,n=Math.floor(T/md);
 if(n<64)return {error:'مدة القياس قصيرة جدًا',rate:rate};
 var ax=['x','y','z'],U=ax.map(function(){return new Float64Array(n);}),j=0;
 for(i=0;i<n;i++){var t=S[0].t+i*md;while(j<S.length-2&&S[j+1].t<t)j++;
  var a=S[j],b=S[j+1],u=b.t>a.t?(t-a.t)/(b.t-a.t):0;u=Math.max(0,Math.min(1,u));
  ax.forEach(function(k,q){U[q][i]=a[k]+(b[k]-a[k])*u;});}
 var nwin=1;while(nwin*2<=n/2&&nwin<1024)nwin*=2;nwin=Math.max(nwin,64);
 var sps=U.map(function(u){return welch(u,rate,nwin,4);});
 var p=new Float64Array(sps[0].p.length);sps.forEach(function(s){for(var k=0;k<p.length;k++)p[k]+=s.p[k];});
 var sp={p:p,df:sps[0].df},nyq=rate/2,var2=0;
 U.forEach(function(u){var m=0,k;for(k=0;k<n;k++)m+=u[k];m/=n;for(k=0;k<n;k++){var v=u[k]-m;var2+=v*v;}});
 var rms=Math.sqrt(var2/n);
 var pk=widePeaks(sp,5,1,0.95*nyq,0.08);
 return {rate:rate,nyq:nyq,seconds:T/1000,n:n,rms:rms,peaks:pk,sp:sp,fmax:0.95*nyq};
}
// ---- UI ----
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;}
function f1(v){return (Math.round(v*10)/10).toString();}
function f2(v){return (Math.round(v*100)/100).toString();}
function fitCanvas(c,h){var dpr=window.devicePixelRatio||1,w=c.parentNode.clientWidth||320;c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);var g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return {g:g,w:w,h:h};}
// plot power (dB relative to the strongest point) against frequency. log=true gives a logarithmic frequency axis
function plot(c,sp,f0,f1,o){
 o=o||{};var D=fitCanvas(c,o.h||240),g=D.g,w=D.w,h=D.h,L=44,B=40,T=10,i;
 g.clearRect(0,0,w,h);g.font='15px sans-serif';g.textBaseline='middle';g.direction='ltr';
 var X=o.log?function(f){return L+(Math.log(f)-Math.log(f0))/(Math.log(f1)-Math.log(f0))*(w-L-8);}:function(f){return L+(f-f0)/(f1-f0)*(w-L-8);};
 var r=range(sp,f0,f1),mx=0;for(i=r[0];i<=r[1];i++)if(sp.p[i]>mx)mx=sp.p[i];
 var Y=function(db){return T+(0-db)/80*(h-T-B);};
 g.strokeStyle='#d8cdbb';g.fillStyle='#6b5d4a';g.lineWidth=1;g.textAlign='right';
 [0,-20,-40,-60,-80].forEach(function(db){g.beginPath();g.moveTo(L,Y(db));g.lineTo(w-8,Y(db));g.stroke();g.fillText(String(db),L-4,Y(db));});
 (o.ticks||[]).forEach(function(t){var x=X(t[0]);g.beginPath();g.moveTo(x,T);g.lineTo(x,h-B);g.stroke();g.textAlign=x>w-30?'right':'center';g.fillText(t[1],x,h-B+14);});g.textAlign='center';
 if(!mx)return;
 g.strokeStyle='#6b3d1c';g.lineWidth=1.3;g.beginPath();var first=true;
 if(o.log){ // one point per pixel column: the maximum inside it, so narrow peaks are not lost
  var cols=Math.max(40,Math.floor(w-L-8)),prev=r[0];
  for(var cx=0;cx<cols;cx++){
   var fa=Math.exp(Math.log(f0)+(Math.log(f1)-Math.log(f0))*(cx+1)/cols),ib=Math.min(r[1],Math.max(prev,Math.floor(fa/sp.df))),m=0,k;
   for(k=prev;k<=ib;k++)if(sp.p[k]>m)m=sp.p[k];
   prev=ib+1>r[1]?r[1]:ib+1;
   var db=Math.max(-80,10*Math.log10(m/mx+1e-12)),x=L+(cx+0.5)/cols*(w-L-8),y=Y(db);
   if(first){g.moveTo(x,y);first=false;}else g.lineTo(x,y);
  }
 }else{for(i=r[0];i<=r[1];i++){var db2=Math.max(-80,10*Math.log10(sp.p[i]/mx+1e-12)),x2=X(i*sp.df),y2=Y(db2);if(first){g.moveTo(x2,y2);first=false;}else g.lineTo(x2,y2);}}
 g.stroke();
 g.fillStyle='#6b5d4a';g.textAlign='center';g.fillText(o.xlabel||'',L+(w-L-8)/2,h-8);
}
var LOGTICKS=[[20,'20'],[100,'100'],[1000,'1000'],[20000,'20000']];
function table(heads,rows){
 var t=el('table'),h=el('tr');heads.forEach(function(x){h.appendChild(el('th','',x));});t.appendChild(h);
 rows.forEach(function(r){var tr=el('tr');r.forEach(function(c){var td=el('td','',c);td.style.direction=/^[-\d.]+%?$/.test(c)?'ltr':'rtl';tr.appendChild(td);});t.appendChild(tr);});
 var w=el('div','tblw');w.appendChild(t);return w;
}
function box(title){var d=el('div','rdsec');d.appendChild(el('h4','',title));return d;}
function renderWide(x,sr,out){
 var fm=fmaxFor(sr),sp=welch(x,sr,32768,1),pk=widePeaks(sp,8,FLO,fm,0.03).filter(function(p){return p.db>-60;}),bs=bandShares(sp,fm);
 var s=box('6. المدى الواسع: من 20 هرتز إلى '+(fm>=FHI?'20 ألف هرتز':Math.round(fm)+' هرتز (نصف معدل أخذ العينات في هذا الملف)'));
 s.id='sxWide';var wlp=document.getElementById('snWideLine');if(wlp&&pk[0])wlp.textContent='أقوى تردد في المدى كله (من 20 هرتز إلى '+(fm>=FHI?'20 ألف':Math.round(fm))+' هرتز): حول '+f1(pk[0].f)+' هرتز (التفصيل في القسم 6).';
 s.appendChild(el('p','','المحور الأفقي: التردد بالهرتز على مقياس لوغاريتمي (المسافات المتساوية تعني تضاعف التردد، فتتسع الترددات المنخفضة). المحور الرأسي: القوة بالديسيبل نسبةً إلى أقوى نقطة (الصفر هو الأقوى). كيف تقرؤه: القمم العالية هي ترددات مسيطرة، والخط المنخفض الممتد هو الخلفية.'));
 var cw=el('div','cvwrap'),cv=el('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','رسم الطيف على مقياس لوغاريتمي من 20 هرتز إلى 20 ألف هرتز');cw.appendChild(cv);s.appendChild(cw);
 s.appendChild(el('p','','أقوى القمم في المدى كله:'));
 s.appendChild(table(['التردد (هرتز)','المستوى (ديسيبل)'],pk.map(function(p){return [f1(p.f),f1(p.db)];})));
 s.appendChild(el('p','','توزيع الطاقة على نطاقات الصوت:'));
 s.appendChild(table(['النطاق (هرتز)','الوصف','نسبة الطاقة'],bs.map(function(b){return [b.lo+' إلى '+b.hi,b.name,b.share===null?'خارج مدى هذا الملف':((b.share*100).toFixed(1)+'%'+(b.cut?' (حتى '+Math.round(fm)+')':''))];})));
 s.appendChild(el('p','src','حدود المعنى: ميكروفون الهاتف يضعف عند طرفي هذا المدى، فالنسب عند أقل من 60 هرتز وفوق 6 آلاف هرتز أقل دقة من وسطه. قياس لهذا المقطع فقط، ولا يدل على أثر في الجسد أو النفس.'));
 var dbd=document.getElementById('snDetBody');if(dbd)dbd.appendChild(s);else{var last=out.lastChild;if(last&&last.className==='note')out.insertBefore(s,last);else out.appendChild(s);}
 var draw=function(){plot(cv,sp,FLO,fm,{log:true,ticks:LOGTICKS.filter(function(t){return t[0]<=fm;}),xlabel:'التردد بالهرتز'});};
 draw();window.addEventListener('resize',function(){if(cv.parentNode&&cv.parentNode.clientWidth)draw();});
 return {sp:sp,peaks:pk,bands:bs};
}
function status(m){var s=document.getElementById('sxStatus');if(s)s.textContent=m;}
function renderQuiet(x,sr,out){
 out.textContent='';
 var fm=fmaxFor(sr),sp=welch(x,sr,65536,1),A=abovePeaks(sp,12,8,FLO,fm),hum=humCandidates(A.list,Math.max(1,sp.df*1.5)),lv=rmsDb(x);
 var s=box('نتيجة قياس الغرفة الهادئة');
 var tx='مدة التسجيل '+f1(x.length/sr)+' ثانية. ';
 if(A.list.length)tx+='ظهرت '+A.list.length+' من القمم تعلو خلفيتها القريبة بأكثر من 12 ديسيبل، أقواها قرب '+f1(A.list[0].f)+' هرتز. ';
 else tx+='لم تظهر قمة تعلو خلفيتها القريبة بأكثر من 12 ديسيبل: الغرفة هادئة بحسب ما يسمعه هذا الميكروفون. ';
 s.appendChild(el('p','',tx));
 var pl=el('p','','المستوى الكلي: ');var bd=document.createElement('bdi');bd.setAttribute('dir','ltr');bd.textContent=isFinite(lv)?(lv<0?'سالب '+f1(-lv):f1(lv)):'صامت تمامًا';pl.appendChild(bd);pl.appendChild(document.createTextNode(' ديسيبل نسبةً إلى أعلى مستوى رقمي (الصفر هو الحد الأقصى، فالقيم دونه سالبة). حساسية الميكروفون وكسبه غير معروفين، فالقيمة لا تعني شدة صوت حقيقية، وتصلح للمقارنة بين تسجيلين على الهاتف نفسه فقط.'));s.appendChild(pl);
 var cw=el('div','cvwrap'),cv=el('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','طيف الغرفة الهادئة على مقياس لوغاريتمي');cw.appendChild(cv);s.appendChild(cw);
 if(A.list.length){
  s.appendChild(table(['التردد (هرتز)','فوق خلفيتها (ديسيبل)','قرب مضاعف 50 أو 60؟'],A.list.map(function(p){var h=hum.filter(function(q){return q.f===p.f;})[0];return [f1(p.f),f1(p.above),h?('نعم: '+h.k+' × '+h.base):'لا'];})));
 }
 if(hum.length)s.appendChild(el('p','src','بعض القمم تقع قرب مضاعفات 50 أو 60 هرتز، وهما تردد التيار الكهربائي في بلدان كثيرة (50 في مصر و60 في السعودية في الغالب، بحسب جدول وزارة التجارة الأمريكية في المصادر). هذا احتمال فقط: قد يكون مصدرها جهازًا كهربائيًا قريبًا أو شاحنًا أو الهاتف نفسه، ولا نجزم بسبب.'));
 s.appendChild(el('p','src','الخلفية القريبة لكل قمة هي الوسيط الحسابي لقوة النقاط حولها (من 0.67 إلى 1.5 ضعف تردد القمة). غياب قمة عند الترددات المنخفضة جدًا لا يثبت أنها غير موجودة، فالميكروفونات تضعف هناك.'));
 out.appendChild(s);
 var draw=function(){plot(cv,sp,FLO,fm,{log:true,ticks:LOGTICKS.filter(function(t){return t[0]<=fm;}),xlabel:'التردد بالهرتز'});};
 draw();window.addEventListener('resize',draw);
}
function renderVib(R,out){
 out.textContent='';
 var s=box('نتيجة قياس اهتزاز الهاتف');
 if(R.error){s.appendChild(el('p','',R.error+(R.rate?' (معدل القياس '+f1(R.rate)+' مرة في الثانية).':'.')));out.appendChild(s);return;}
 s.appendChild(el('p','','معدل القياس الفعلي في هذا الهاتف: '+f1(R.rate)+' قياسًا في الثانية، فأعلى تردد يمكن رؤيته هو نصفه تقريبًا: '+f1(R.nyq)+' هرتز. لذلك نعرض المدى من 1 إلى '+f1(R.fmax)+' هرتز، وليس إلى 100 هرتز، لأن المتصفح لا يعطينا أكثر مما يعطيه الحساس.'));
 s.appendChild(el('p','','قوة الاهتزاز الكلية (جذر متوسط المربعات بعد حذف الجاذبية الثابتة): '+f2(R.rms)+' متر لكل ثانية مربعة.'));
 var cw=el('div','cvwrap'),cv=el('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','طيف اهتزاز الهاتف');cw.appendChild(cv);s.appendChild(cw);
 if(R.peaks.length)s.appendChild(table(['التردد (هرتز)','المستوى (ديسيبل)'],R.peaks.map(function(p){return [f1(p.f),f1(p.db)];})));
 else s.appendChild(el('p','','لم تظهر قمم واضحة: الهاتف ساكن غالبًا.'));
 s.appendChild(el('p','src','هذا قياس لاهتزاز الهاتف نفسه (حركته)، وليس قياسًا للصوت في الهواء. دعم الحساس والإذن يختلف بين أيفون وأندرويد وبين المتصفحات، ومعدل القياس قد يتغير من هاتف لآخر. لا نعدّ أي قمة دليلًا على سبب بعينه.'));
 out.appendChild(s);
 var draw=function(){plot(cv,R.sp,1,R.fmax,{log:false,ticks:tickLin(R.fmax),xlabel:'التردد بالهرتز',h:220});};
 draw();window.addEventListener('resize',draw);
}
function tickLin(m){var step=m>40?10:(m>16?5:2),a=[];for(var f=0;f<=m;f+=step)a.push([Math.max(f,1),String(f)]);return a;}
// quiet-room recording through ScriptProcessor so raw samples are used (no encoder low-pass)
function quietRun(btn){
 var AC=window.AudioContext||window.webkitAudioContext,out=document.getElementById('sxOut');
 if(!AC||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){status('التسجيل غير مدعوم في هذا المتصفح.');return;}
 btn.disabled=true;
 navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
  var ctx=new AC(),src=ctx.createMediaStreamSource(st),pr=ctx.createScriptProcessor(4096,1,1),bufs=[],tot=0,SEC=10,sr=ctx.sampleRate,t0=Date.now();
  var mute=ctx.createGain();mute.gain.value=0;
  pr.onaudioprocess=function(e){bufs.push(new Float32Array(e.inputBuffer.getChannelData(0)));tot+=4096;var left=Math.max(0,SEC-(Date.now()-t0)/1000);status('جارٍ التسجيل في غرفة هادئة: باقٍ '+Math.ceil(left)+' ثوانٍ. لا تتكلم ولا تحرك الهاتف.');
   if(tot>=sr*SEC){pr.onaudioprocess=null;st.getTracks().forEach(function(t){t.stop();});src.disconnect();pr.disconnect();ctx.close&&ctx.close();
    var x=new Float32Array(tot),o=0;bufs.forEach(function(b){x.set(b,o);o+=b.length;});
    status('جارٍ التحليل…');setTimeout(function(){try{renderQuiet(x,sr,out);status('تم قياس الغرفة الهادئة.');}catch(err){status('تعذّر التحليل: '+err.message);}btn.disabled=false;},30);}};
  src.connect(pr);pr.connect(mute);mute.connect(ctx.destination);status('بدأ التسجيل…');
 }).catch(function(){status('لم يُسمح بالميكروفون.');btn.disabled=false;});
}
function vibRun(btn){
 var out=document.getElementById('sxOut');
 if(typeof window.DeviceMotionEvent==='undefined'){status('هذا المتصفح لا يدعم حساس الحركة.');return;}
 var ask=(typeof DeviceMotionEvent.requestPermission==='function')?DeviceMotionEvent.requestPermission():Promise.resolve('granted');
 btn.disabled=true;
 Promise.resolve(ask).then(function(p){
  if(p!=='granted'){status('لم يُسمح بالوصول إلى حساس الحركة.');btn.disabled=false;return;}
  var S=[],SEC=15,t0=performance.now(),h=function(e){
   var a=e.acceleration&&e.acceleration.x!==null&&e.acceleration.x!==undefined?e.acceleration:e.accelerationIncludingGravity;
   if(!a||a.x===null||a.x===undefined)return;
   S.push({t:(typeof e.timeStamp==='number'&&e.timeStamp>0)?e.timeStamp:performance.now(),x:a.x,y:a.y,z:a.z});};
  window.addEventListener('devicemotion',h);
  var iv=setInterval(function(){var left=SEC-(performance.now()-t0)/1000;
   if(left<=0){clearInterval(iv);window.removeEventListener('devicemotion',h);
    if(!S.length){status('لم يصل أي قياس: الجهاز أو المتصفح لا يدعم الحساس أو أن الإذن مرفوض.');btn.disabled=false;return;}
    try{renderVib(vibAnalyze(S),out);status('تم قياس اهتزاز الهاتف.');}catch(err){status('تعذّر التحليل: '+err.message);}btn.disabled=false;return;}
   status('جارٍ قياس الاهتزاز: باقٍ '+Math.ceil(left)+' ثانية. ضع الهاتف على السطح المراد قياسه ولا تلمسه.');},250);
 }).catch(function(){status('تعذّر طلب الإذن.');btn.disabled=false;});
}
document.addEventListener('DOMContentLoaded',function(){
 var q=document.getElementById('sxQuiet'),v=document.getElementById('sxVib');
 if(q)q.onclick=function(){quietRun(this);};
 if(v)v.onclick=function(){vibRun(this);};
});
window.SOUNDEXT={welch:welch,widePeaks:widePeaks,bandShares:bandShares,rmsDb:rmsDb,abovePeaks:abovePeaks,humCandidates:humCandidates,vibAnalyze:vibAnalyze,renderWide:renderWide,renderQuiet:renderQuiet,renderVib:renderVib,fmaxFor:fmaxFor};
})();
