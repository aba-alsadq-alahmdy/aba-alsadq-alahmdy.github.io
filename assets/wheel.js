/* عجلة خريطة الميلاد: ترسم صورة السماء من بيانات الحساب الحقيقية.
   الطالع على اليسار، الأبراج في الحلقة الخارجية، البيوت ورموز الكواكب في الداخل،
   وخطوط النظرات في المركز (أخضر: انسجام، أحمر: شدّ، أزرق: اجتماع).
   الرموز مسارات SVG من assets/glyphs.js فلا تعتمد على خطوط الجهاز. */
const SabrWheel=(()=>{
const GOLD='#c9a44c',GOLD2='#e6c779',CREAM='#fff3d6',BG='#1f1812';
const BODIES=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','NNode'];
const ASPECTS=[[0,'#9db4d6'],[60,'#7fb77e'],[90,'#d98a6a'],[120,'#7fb77e'],[180,'#d98a6a']];
const ORB=6;
const pt=(t,r)=>{const a=t*Math.PI/180;return[(200+r*Math.cos(a)).toFixed(1),(200+r*Math.sin(a)).toFixed(1)]};
const glyph=(key,x,y,s,fill)=>{const g=SABR_GLYPHS[key];if(!g)return '';return `<path d="${g.d}" transform="translate(${x} ${y}) scale(${s})" fill="${fill}"/>`};
function build(chart){
 const asc=chart.asc, TH=lon=>180-(lon-asc);
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="عجلة خريطة الميلاد: الطالع على اليسار">`;
 s+=`<circle cx="200" cy="200" r="198" fill="${BG}"/>`;
 /* حلقة الأبراج */
 for(let k=0;k<12;k++){
  const a0=TH(30*k),a1=a0-30,[x0,y0]=pt(a0,188),[x1,y1]=pt(a1,188),[u1,v1]=pt(a1,148),[u0,v0]=pt(a0,148);
  s+=`<path d="M${x0} ${y0}A188 188 0 0 1 ${x1} ${y1}L${u1} ${v1}A148 148 0 0 0 ${u0} ${v0}Z" fill="${k%2?'#382b1f':'#2d231a'}" stroke="${GOLD}" stroke-width=".8"/>`;
  const [gx,gy]=pt(a0-15,168);s+=glyph('sign'+k,gx,gy,.21,GOLD2);
 }
 /* تدريج الدرجات: كل 5 درجات، والطويل كل 10 */
 for(let d=0;d<360;d+=5){const t=TH(d),r1=d%10===0?139:143,[x0,y0]=pt(t,148),[x1,y1]=pt(t,r1);
  s+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${GOLD}" stroke-width=".7"/>`}
 s+=`<circle cx="200" cy="200" r="190" fill="none" stroke="${GOLD}" stroke-width=".6" opacity=".5"/>`;
 s+=`<circle cx="200" cy="200" r="148" fill="none" stroke="${GOLD}" stroke-width="1.4"/>`;
 /* خطوط البيوت من الحساب؛ الخطوط الرئيسة (الطالع ووسط السماء ومقابليهما) أوضح وأطول */
 chart.cusps.forEach((c,i)=>{const t=TH(c),main=i%3===0,[x0,y0]=pt(t,62),[x1,y1]=pt(t,main?190:148);
  s+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${main?GOLD2:GOLD}" stroke-width="${main?1.6:.8}"${main?'':' opacity=".8"'}/>`});
 /* أرقام البيوت في منتصف كل بيت */
 for(let i=0;i<12;i++){const c0=chart.cusps[i],c1=chart.cusps[(i+1)%12],diff=(c1-c0+360)%360,[x,y]=pt(TH(c0+diff/2),77);
  s+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="${GOLD}" opacity=".85" font-family="sans-serif">${i+1}</text>`}
 const pl=BODIES.map(k=>chart.planets.find(p=>p.key===k)).filter(Boolean);
 /* خطوط النظرات داخل الدائرة المركزية */
 let asp='';
 for(let i=0;i<pl.length;i++)for(let j=i+1;j<pl.length;j++){
  const d=Math.abs(pl[i].lon-pl[j].lon)%360,a=Math.min(d,360-d);
  for(const [ang,col] of ASPECTS){if(Math.abs(a-ang)<=ORB){const [x0,y0]=pt(TH(pl[i].lon),62),[x1,y1]=pt(TH(pl[j].lon),62);
   asp+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${col}" stroke-width="1.2" opacity=".8"/>`;break}}
 }
 s+=`<circle cx="200" cy="200" r="62" fill="${BG}" stroke="${GOLD}" stroke-width="1.2"/>`+asp;
 /* نقاط الكواكب على حلقة الدرجات ثم رموزها في الداخل */
 pl.forEach(p=>{const [x,y]=pt(TH(p.lon),146);s+=`<circle cx="${x}" cy="${y}" r="1.8" fill="${GOLD2}"/>`});
 /* نشر الرموز على حلقة واحدة بحد أدنى 9.5 درجة بين المراكز؛ النقطة تبقى على الدرجة الحقيقية وخط رفيع يصلها بالرمز المزاح */
 const GAP=9.5,GR=108,sp=pl.slice().sort((a,b)=>TH(a.lon)-TH(b.lon)),n=sp.length;
 const A=sp.map(p=>TH(p.lon)),D=A.slice();
 if(n>1){
  let bi=0,bg=-1;
  for(let i=0;i<n;i++){const g=(A[(i+1)%n]-A[i]+360)%360;if(g>bg){bg=g;bi=(i+1)%n}}
  const rot=[];for(let i=0;i<n;i++)rot.push((bi+i)%n);
  const base=A[rot[0]],L=rot.map(j=>(A[j]-base+360)%360),DL=L.slice();
  for(let i=1;i<n;i++)DL[i]=Math.max(L[i],DL[i-1]+GAP);
  const ex=DL[n-1]+GAP-360;
  if(ex>0)for(let i=0;i<n;i++)DL[i]-=ex*i/(n-1);
  rot.forEach((j,i)=>{D[j]=base+DL[i]});
 }
 sp.forEach((p,i)=>{
  const disp=((D[i]%360)+360)%360,tru=((A[i]%360)+360)%360;
  const drift=Math.min(Math.abs(disp-tru),360-Math.abs(disp-tru));
  if(drift>0.75){const [x0,y0]=pt(disp,GR+7),[x1,y1]=pt(tru,143);
   s+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${GOLD}" stroke-width=".7" opacity=".65"/>`}
  const [x,y]=pt(disp,GR);
  s+=glyph(p.key,x,y,.22,CREAM);
  if(p.retro)s+=`<text x="${(+x+11).toFixed(1)}" y="${(+y-8).toFixed(1)}" font-size="12" font-weight="bold" fill="#d98a6a" text-anchor="middle" font-family="sans-serif">R</text>`;
 });
 /* في نظام البروج الكاملة: علامة صغيرة عند الطالع ووسط السماء الحقيقيين حتى لا تُخلط مع خطي البيتين 1 و10 */
 if(/whole/i.test(chart.usedSystem||'')){
  const [ax2,ay2]=pt(TH(chart.asc),132),[mx2,my2]=pt(TH(chart.mc),132);
  s+=`<text x="${ax2}" y="${ay2}" font-size="11" fill="${GOLD2}" text-anchor="middle" font-family="sans-serif">ASC</text>`;
  s+=`<text x="${mx2}" y="${my2}" font-size="11" fill="${GOLD2}" text-anchor="middle" font-family="sans-serif">MC</text>`;
 }
 return s+'</svg>'}
function draw(el,chart){if(!el||!chart||typeof SABR_GLYPHS==='undefined')return;el.innerHTML=build(chart)}
return {draw,build};
})();
