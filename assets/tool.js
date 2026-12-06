const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const pad=n=>String(n).padStart(2,'0');
let place=null,view='chart',last=null;
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const opt=(a,b,sel,f)=>{let o='';for(let i=a;i<=b;i++)o+=`<option value="${i}"${i===sel?' selected':''}>${f?f(i):i}</option>`;return o};
const optB=(a,b,f)=>'<option value=>-</option>'+opt(a,b,-1,f);$('#dd').innerHTML=optB(1,31);$('#mm').innerHTML=optB(1,12,i=>i+' - '+MONTHS[i-1]);
$('#yy').innerHTML='<option value=>-</option>'+Array.from({length:231},(_,i)=>2030-i).map(y=>`<option>${y}</option>`).join('');
$('#hh').innerHTML=optB(0,23,pad);$('#mi').innerHTML=optB(0,59,pad);
let timer;$('#q').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(search,450)});
async function search(){const q=$('#q').value.trim();if(q.length<2){$('#res').innerHTML='';return}
 try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=ar&name='+encodeURIComponent(q));const j=await r.json();
  $('#res').innerHTML=(j.results||[]).filter(x=>x.timezone).map((x,i)=>`<button class="btn sec" data-i="${i}">${esc(x.name)}${x.admin1?'، '+esc(x.admin1):''}${x.country?'، '+esc(x.country):''}</button>`).join('')||'<p>لا نتائج. جرّب كتابة الاسم بالإنجليزية أو أدخل الإحداثيات يدويًا.</p>';
  $('#res').querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=j.results.filter(x=>x.timezone)[b.dataset.i];place={name:x.name,lat:x.latitude,lon:x.longitude,tz:x.timezone};$('#pl').textContent='المكان: '+x.name+' ('+x.latitude.toFixed(2)+', '+x.longitude.toFixed(2)+') '+x.timezone;$('#res').innerHTML=''})
 }catch(e){$('#res').innerHTML='<p>تعذّر البحث. تحقّق من الاتصال أو أدخل الإحداثيات يدويًا.</p>'}}
function det(summary,body,open){return `<details${open?' open':''}><summary>${summary}</summary>${body}</details>`}
const tech=lines=>`<details class="tech"><summary>للمتخصصين: التفاصيل الفنية والمصادر</summary>${lines.map(l=>`<p>${esc(l.t)}</p><p class="src">المصدر: ${esc(l.s||'')}</p>`).join('')}</details>`;
const P=t=>`<p>${esc(t)}</p>`;
const u0=new URLSearchParams(location.search);
const LIFE_INTRO=`<h2>عن هذا التبويب: مراحل العمر والتوقيت</h2><p><b>ما هذا:</b> طرق قديمة لتقسيم العمر إلى مراحل وفترات، لكل مرحلة كوكب يدل عليها: مراحل بطلميوس الكبرى، والفردارية، والدورة السنوية.<br><b>كيف تقرأ:</b> ابدأ بقسم «أين أنت الآن من عمرك»، ثم افتح أي مرحلة أو فترة لتقرأ معناها؛ والمرحلة الحالية مفتوحة لك.<br><b>المصدر:</b> مراحل العمر عن بطلميوس (الأربعة IV.10، ترجمة Ashmand 1822)؛ أما أرقام الفردارية فمن عرض حديث للتقليد (القبيصي وبونتاتي وشونر) ولم نقرأ النصوص الأصلية مباشرة.<br><b>ما لا ندّعيه:</b> هي طرق تراثية لتقدير ما يبرز في كل مرحلة، وليست يقينًا ولا خبرًا عن المستقبل.</p>`;
const LIFE_NEEDS_CHART=`<div class="note">لا تظهر مراحل عمرك هنا قبل أن تحسب خريطتك: أدخل مدينة الميلاد وتاريخه ووقته في الأعلى واضغط «احسب»، فتظهر النتيجة في هذا التبويب.</div>`;
function render(){if(!last){if(view==='life')$('#out').innerHTML=LIFE_INTRO+LIFE_NEEDS_CHART;else if(u0.get('view'))$('#out').innerHTML=LIFE_NEEDS_CHART;return}const r=last;let h='';
 if(last.noTime)h+=`<div class="note">وقت الميلاد غير معروف: حسبنا الظهر (12:00) تقريبًا. مواضع الكواكب في الأبراج صحيحة في الغالب، أما الطالع والبيوت ومراحل العمر فتتغير خلال اليوم، فأخفينا قراءتها لأنها غير صالحة بلا وقت.</div>`;
 h+=`<h2>كيف تقرأ هذه الصفحة</h2><p>الأقسام بالعربية العادية أولًا، والتفاصيل الفنية والمصادر مطوية تحتها. كل كلامنا من كتب القدماء بصياغتنا، وهو ميول عامّة وليس يقينًا.</p>${det('قاموس الكلمات',r.GLOSSARY.map(([a,b])=>P(a+': '+b)).join(''))}`;
 if(view==='chart'){
  
  h+=`<h2>من أنت باختصار</h2><p class="src">هذه الفقرات إعادة صياغة لمعاني البرج والكوكب والنظرات عند بطلميوس وويليام ليلي (1647)، ركّبناها على حالتك، وليست من أبحاث حديثة. ميول عامّة لا يقين.</p>${r.pc.summary.map(P).join('')}${tech(r.reading.narr.concat(r.reading.sum))}`;
  h+=det('الأرقام للمتخصصين (الخريطة بالأرقام)',`<p>كيف تقرأ هذا الجدول: هو صورة السماء لحظة ميلادك بالأرقام. «الموضع»: البرج الذي يقع فيه الجرم ودرجته داخله (كل برج ٣٠ درجة). «البيت»: أي مجال من مجالات الحياة الاثني عشر يقع فيه. «الطالع»: البرج الذي كان يشرق في الأفق لحظتها، و«وسط السماء»: أعلى نقطة في السماء حينها. و«راجع»: يبدو الكوكب كأنه يرجع إلى الوراء في السماء، وهي ظاهرة منظرية لها معنى عند القدماء.</p><table><tr><th>الجسم</th><th>الموضع</th><th>البيت</th></tr>`+(last.noTime?`<tr><td>الطالع</td><td colspan="2">غير صالح بدون وقت الميلاد</td></tr><tr><td>وسط السماء</td><td colspan="2">غير صالح بدون وقت الميلاد</td></tr>`:`<tr><td>الطالع</td><td>${fmt(r.chart.ascInfo)}</td><td>1</td></tr><tr><td>وسط السماء</td><td>${fmt(r.chart.mcInfo)}</td><td>10</td></tr>`)+r.chart.planets.map(p=>`<tr><td>${p.glyph} ${p.ar}${['Uranus','Neptune','Pluto'].includes(p.key)?' (حديث، ليس في المصادر القديمة)':''}${['NNode','SNode'].includes(p.key)?' (موضعه تقريبي: قد يفرق حتى نحو 16 دقيقة قوسية عن المرجع الفلكي، فلا نبني عليه حكمًا دقيقًا)':''}${p.retro?' (راجع)':''}</td><td>${fmt(p)}</td><td>${last.noTime?'—':p.house}</td></tr>`).join('')+`</table><p class="src">نظام البيوت: ${r.chart.usedSystem==='placidus'?'بلاسيدوس':r.chart.usedSystem==='regio'?'ريجيومونتانوس':'البروج الكاملة'}. التوقيت: UTC${r.offsetMin>=0?'+':'-'}${pad(Math.floor(Math.abs(r.offsetMin)/60))}:${pad(Math.abs(r.offsetMin)%60)}</p>`);
  if(!last.noTime)h+=`<h2>أول انطباع ومهنتك</h2>${P(r.pc.asc)}<p class="src">يقول التقليد؛ ميول عامّة لا يقين.</p>${tech(r.reading.ascLines)}`;
  h+=`<h2>الكواكب: كل جانب من شخصيتك</h2><p>ما هذا: لكل كوكب عند القدماء معنى (الشمس: النفس والمكانة، القمر: البدن والحركة، عطارد: العقل والكلام، الزهرة: الحب والذوق، المريخ: الهمة والغضب، المشتري: السعة والحظ، زحل: الجد والصبر)، وموضعه في خريطتك يصف ذلك الجانب منك على طريقتهم. اضغط أي بند لتفاصيله ومصدره. كله على قول التقليد، ميول عامّة لا يقين.</p>`+r.reading.planetSecs.concat(r.reading.nodeSecs).map(s=>{const x=r.pc.planets.find(p=>p.key===s.key);return det(esc(x?x.title:s.title),(x?P(x.text):'')+tech(s.lines))}).join('');
  if(!last.noTime)h+=`<h2>مجالات حياتك الاثنا عشر (البيوت)</h2><p>ما هذا: «البيت» تقسيم قديم لدائرة السماء إلى اثني عشر مجالًا من الحياة (النفس، المال، الإخوة، الأهل، الأولاد...)، والبيت الذي يقع فيه الكوكب يبيّن عندهم أين يظهر أثره. اضغط أي بيت لتفاصيله ومصدره. كله على قول التقليد، ميول عامّة لا يقين.</p>`+r.reading.houseSecs.map(s=>{const x=r.pc.houses.find(p=>p.n===s.n);return det(esc(x?x.title:s.title),(x?P(x.text):'')+tech(s.lines))}).join('');
  h+=`<h2>العلاقات بين الكواكب</h2><p>ما هذا: زوايا بين كواكب خريطتك سماها القدماء «نظرات»؛ بعضها تعاون وانسجام (التثليث والتسديس)، وبعضها شدّ وتحدٍّ (التربيع والمقابلة)، ولكل واحدة معناها عندهم.</p>`+(r.pc.aspects.length?r.pc.aspects.map((x,i)=>det(esc(x.title),P(x.text)+tech([r.reading.aspects[i].line]))).join(''):'<p>لا توجد علاقات بارزة.</p>');
 }
 if(view==='persona'){
  h+=`<h2>شخصيتك بالتفصيل</h2><p>ما هذا: نسب «الأخلاط الأربعة» في طبعك على طريقة القدماء: الدم (اجتماعي نشيط)، الصفراء (حادّ سريع)، السوداء (جادّ عميق)، البلغم (هادئ بطيء).</p>${r.pp.out.map(P).join('')}<div>`+r.pp.humors.map(x=>`<div class="bar"><div>${esc(x.name)} (${esc(x.plain.split(' (')[0])})</div><div class="bt"><div class="bf h${x.h}" style="width:${x.pct}%"></div></div><div>${Math.round(x.pct)}%</div></div>`).join('')+`</div>`;
  h+=`<h2>أثر طبعك في جسمك وتفكيرك</h2>${P('في الجسم: '+r.HUM[r.pers.top].body)}${P('في التفكير: '+r.HUM[r.pers.top].mind)}<p>هذا وصف عامّ للطبع وليس تشخيصًا طبيًّا.</p>${tech(r.pers.head.concat(r.pers.effects))}`;
  h+=`<h2>صفاتك من 1 إلى 10</h2>`+r.pp.traitsPlain.map(x=>det(`${esc(x.ar)}: ${x.v.toFixed(1)} (${r.levelPlain(x.v)})`,`<div class="bt"><div class="bf tt" style="width:${x.v*10}%"></div></div>${P(x.plain)}${tech([{t:x.t,s:x.s}])}`)).join('');
  h+=`<div class="note">${esc(r.pers.method)} هذه النسب طريقة تقليدية بأوزان اخترناها، وليست قياسًا علميًا ولا تشخيصًا طبيًا.</div>`;
 }
 if(view==='life'){
  h+=LIFE_INTRO;
  if(last.noTime){h+=`<p class="note">مراحل العمر تُبنى على الطالع، والطالع يحتاج وقت ميلاد دقيقًا؛ لذا لا نعرضها في «خريطة الظهر». التبويبان الآخران يعملان.</p>`}
  else if(!r.life||!r.pl){h+=`<p class="note">حساب مراحل العمر غير متاح لهذا التاريخ البعيد حاليًا؛ الخريطة والتفسير يعملان في التبويبين الآخرين.</p>`}
  else{
  h+=`<h2>أين أنت الآن من عمرك</h2><table>${r.life.now1.map(x=>`<tr><td>${esc(x.label)}</td><td>${esc(x.value)}</td></tr>`).join('')}</table>${r.pl.focus.map(x=>P(x.text)).join('')}`;
  h+=`<h2>مراحل العمر الكبرى</h2><p>ما هذا: تقسيم بطلميوس للعمر إلى مراحل كبرى، لكل مرحلة كوكب يدل عليها ومعنى عنده.</p>`+r.pl.stages.map(s=>det(esc(s.title),P(s.text)+tech(s.tech),s.cur)).join('');
  h+=`<h2>فترات حياتك (الفردارية)</h2><p>ما هذا: «الفردارية» تقسيم قديم للعمر إلى فترات طويلة، لكل فترة كوكب «يديرها» على قولهم، وتتفرع إلى فترات أصغر. طريقة تراثية لتقدير ما يبرز في كل مرحلة، لا يقين.</p>`+r.pl.periods.map(s=>det(esc(s.title),P(s.text)+s.subsPlain.map(l=>P((l.cur?'الآن: ':'')+l.t)).join('')+tech(s.tech),s.cur)).join('');
  h+=`<h2>سنة بسنة</h2><p>ما هذا: «الدورة السنوية» عند القدماء: كل سنة من عمرك تنتقل إلى بيت وبرج، فيُقرأ منهما مزاج تلك السنة على طريقتهم.</p>`+r.pl.cycles.map(c=>det(esc(c.title),c.rows.map(x=>P((x.cur?'الآن: ':'')+x.t)).join(''),c.cur)).join('');
  }
  h+=`<div class="note">طرق قديمة لتقدير ما يبرز في كل مرحلة، وليست يقينًا. أرقام الفردارية من عرض حديث للتقليد (القبيصي وبونتاتي وشونر)، ولم نقرأ النصوص الأصلية مباشرة؛ وتوثيق الصفحات جارٍ.</div>`;
 }
 $('#out').innerHTML=h}
const fmt=p=>`${['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'][p.sign]} ${p.deg}°${pad(p.min)}′`;
function parseUtcOv(v){const m=/^([+-])?(\d{1,2})(?::(\d{1,2}))?$/.exec(v.trim());if(!m)return null;let x=Number(m[2])*60+Number(m[3]||0);if(m[1]==='-')x=-x;return x}
function run(i){const g=id=>Number($('#'+id).value);const raw=id=>($('#'+id).value||'').trim();const noT=$('#notime')&&$('#notime').checked;let inp=i||(()=>{if(!raw('dd')||!raw('mm')||!raw('yy')){$('#pl').textContent='أكمل التاريخ أولًا: اليوم والشهر والسنة.';return null} if((!raw('hh')||!raw('mi'))&&!noT){$('#pl').textContent='أدخل الساعة والدقيقة، أو علّم خيار «لا أعرف وقت ميلادي».';return null} return {y:g('yy'),m:g('mm'),d:g('dd'),h:noT?12:g('hh'),mi:noT?0:g('mi'),tz:place&&place.tz,lat:place&&place.lat,lon:place&&place.lon,system:$('#sys').value,noTime:noT||undefined}})();if(!inp)return;
 const ov=$('#utcov')&&$('#utcov').value.trim();if(!i&&ov){const off=parseUtcOv(ov);if(off===null){$('#pl').textContent='صيغة فرق التوقيت غير مفهومة؛ اكتب مثل +2 أو -3:30.';return}
  const dt=new Date(Date.UTC(inp.y,inp.m-1,inp.d,inp.h,inp.mi)-off*60000);inp={...inp,y:dt.getUTCFullYear(),m:dt.getUTCMonth()+1,d:dt.getUTCDate(),h:dt.getUTCHours(),mi:dt.getUTCMinutes(),tz:'UTC',manualOffset:off}}
 if(!inp.tz){$('#pl').textContent='اختر المكان أولًا من نتائج البحث.';return}
 try{last=SabrEngine.compute(inp);last.noTime=!!inp.noTime;$('#tabs').hidden=false;render()}catch(e){$('#out').innerHTML='<div class="note">حدث خطأ في الحساب: '+esc(e.message)+'</div>'}}
$('#go').onclick=()=>{run();setTimeout(()=>{const o=document.getElementById('out');if(o&&o.innerHTML)o.scrollIntoView({behavior:'smooth',block:'start'})},300)};document.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('sel',x.dataset.v===view));
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{view=b.dataset.v;document.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('sel',x===b));render()});
const u=new URLSearchParams(location.search);if(u.get('view')&&!u.get('lat'))view=u.get('view');if(u.get('lat')){place={name:'?',lat:+u.get('lat'),lon:+u.get('lon'),tz:u.get('tz')};const [dy,dm,dd]=(u.get('date')||'1990-07-15').split('-').map(Number),[th,tm]=(u.get('time')||'07:07').split(':').map(Number);
 $('#dd').value=dd;$('#mm').value=dm;$('#yy').value=dy;$('#hh').value=th;$('#mi').value=tm;$('#pl').textContent='المكان: '+place.lat+', '+place.lon+' '+place.tz;if(u.get('view'))view=u.get('view');run();document.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('sel',x.dataset.v===view))}
if(!u.get('lat')&&u.get('view')){$('#tabs').hidden=false;document.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('sel',x.dataset.v===view));render()}
