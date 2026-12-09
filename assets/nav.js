(function(){
const IC={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8v9a2 2 0 01-2 2h-4v-6h-6v6H5a2 2 0 01-2-2z"/></svg>',
 start:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4 1 2-5z"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19a2 2 0 012-2h13"/></svg>',
 info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/></svg>'
};
const SECS=[
 ['الفلك الأسترولوجي','/astrology.html','☉','حاسبة الخريطة والدروس وكتاب أبي معشر',[['الكتاب المنسوب إلى أبي معشر','/abumashar.html']]],
 ['الخيمياء والصنعة','/alchemy.html','🜏','جابر بن حيّان وكتبه ومراحل الصنعة',[]],
 ['الطاقة والترددات','/energy.html','✦','المراكز السبعة والصوت والموسيقى والاستشعار',[['علم الشاكرات','/chakras.html'],['الاستشعار والبندول','/dowsing.html'],['محلل الصوت (استخراج التردد)','/sound.html']]],
 ['علم الرمل','/geomancy.html','⧉','الأشكال الستة عشر وعلم الحروف',[['علم الحروف وحساب الجمل','/huruf.html']]]
];
let h='<header class="top"><a class="brand" href="/"><img src="/assets/logo.svg?v=2" alt="" width="30" height="30">أبا الصادق الأحمدي</a><button id="mb" class="mb" aria-expanded="false">☰ القائمة</button><nav id="nv">';
h+=`<a href="/">${IC.home}الرئيسية</a>`;
h+=`<div class="dd"><button class="ddb">${IC.start}ابدأ هنا ▾</button><div class="ddp"><a href="/start.html">ابدأ هنا: مسار القارئ والمتخصص</a><a href="/sources.html">فهرس المصادر الموحد</a><a href="/library.html">المكتبة: الكتب التي استعملناها</a><a href="/corrections.html">سجل التصحيحات</a><a href="/data.html">البيانات</a></div></div>`;
h+=`<div class="dd"><button class="ddb">${IC.grid}الأقسام ▾</button><div class="ddp secmenu">`+SECS.map(([t,u,s,d,extra])=>`<a class="secmini" href="${u}"><span class="ic">${s}</span><b>${t}</b><small>${d}</small></a>`+extra.map(([e,eu])=>`<a class="secsub" href="${eu}">${e}</a>`).join('')).join('')+'</div></div>';
h+=`<a href="/library.html">${IC.book}المكتبة</a>`;
h+=`<a href="/about.html">${IC.book}المصادر والمنهج</a>`;
h+=`<a href="/us.html">${IC.info}من نحن</a>`;
h+=`<div class="dd"><button class="ddb">${IC.play}تابعنا ▾</button><div class="ddp"><a href="https://www.youtube.com/@aba-alsadq-alahmdy" rel="noopener">يوتيوب: @aba-alsadq-alahmdy</a><a href="https://www.tiktok.com/@aba.alsadq.alahmdy" rel="noopener">تيك توك: @aba.alsadq.alahmdy</a><a href="https://www.facebook.com/aba.alsadq.alahmdy.2025" rel="me noopener">فيسبوك</a></div></div>`;
h+='</nav><form class="sform" action="/search.html" method="get" role="search"><input type="search" name="q" placeholder="ابحث في الموقع…" aria-label="ابحث في الموقع"></form></header>';
document.getElementById('nav').outerHTML=h;
const nv=document.getElementById('nv');
document.getElementById('mb').onclick=e=>{nv.classList.toggle('open');e.target.setAttribute('aria-expanded',nv.classList.contains('open'))};
document.querySelectorAll('.ddb').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
const BB=[['الرئيسية','/',IC.home],['الأقسام','/#secs',IC.grid],['ابدأ هنا','/start.html',IC.start],['المصادر','/about.html',IC.info]];
const bb=document.createElement('nav');bb.className='bbar';bb.setAttribute('aria-label','شريط سفلي');bb.innerHTML=BB.map(([t,u,i])=>`<a href="${u}">${i}<span>${t}</span></a>`).join('');document.body.appendChild(bb);
if(location.hash==='#menu'){nv.classList.add('open');document.querySelectorAll('.dd').forEach(d=>d.classList.add('open'))}
/* سطر المتابعة في تذييل كل صفحة */
const BUILD='2026-12-09';
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function stamp(){const ft=document.querySelector('footer');if(!ft)return;const m=BUILD.split('-');const label='آخر تحديث: '+String(+m[2])+' '+MONTHS[+m[1]-1]+' '+m[0];ft.innerHTML=ft.innerHTML.replace(/آخر تحديث:[^<·]*/,label)}
function addSocial(){const ft=document.querySelector('footer');if(!ft||/تابعنا/.test(ft.textContent))return;const sp=document.createElement('p');sp.className='social';sp.style.cssText='margin:6px 0 0';sp.innerHTML='تابعنا: <a href="https://www.youtube.com/@aba-alsadq-alahmdy" rel="me noopener">يوتيوب</a> · <a href="https://www.tiktok.com/@aba.alsadq.alahmdy" rel="me noopener">تيك توك</a> · <a href="https://www.facebook.com/aba.alsadq.alahmdy.2025" rel="me noopener">فيسبوك</a>';ft.appendChild(sp)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){stamp();addSocial()});else{stamp();addSocial()}
})();

if('serviceWorker' in navigator){
 /* إن وُجد عامل خدمة سابق ثم تسلّم عامل جديد، نعرض شريط «تم التحديث» مع زر إعادة التحميل (لا نعيد التحميل تلقائيًا كي لا يضيع ما يفعله القارئ). */
 var hadCtl=!!navigator.serviceWorker.controller,shown=false;
 navigator.serviceWorker.addEventListener('controllerchange',function(){
  if(!hadCtl||shown)return;shown=true;
  var d=document.createElement('div');d.setAttribute('role','status');
  d.style.cssText='position:fixed;top:8px;inset-inline:8px;z-index:70;display:flex;gap:8px;align-items:center;justify-content:space-between;background:#2a2018;color:#fbf8f4;border-radius:12px;padding:6px 10px;box-shadow:0 2px 10px rgba(0,0,0,.35);font-size:16px';
  var s=document.createElement('span');s.textContent='تم التحديث. أعد تحميل الصفحة لترى الجديد.';
  var b=document.createElement('button');b.type='button';b.textContent='أعد التحميل';b.style.cssText='font:inherit;font-size:16px;min-height:44px;padding:0 14px;border:0;border-radius:8px;background:#d9b45a;color:#2a2018;cursor:pointer';
  b.onclick=function(){location.reload()};
  var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','إغلاق');x.textContent='×';x.style.cssText='font:inherit;font-size:20px;min-width:44px;min-height:44px;border:0;background:transparent;color:#fbf8f4;cursor:pointer';
  x.onclick=function(){d.remove()};
  d.appendChild(s);d.appendChild(b);d.appendChild(x);(document.body||document.documentElement).appendChild(d);
 });
 window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').then(function(r){try{r.update()}catch(e){}}).catch(function(){})});
}

/* زر «ثبّت التطبيق»: لا يظهر إلا إذا أطلق المتصفح beforeinstallprompt. عائم (لا يحرّك الصفحة)، ويظهر مرة واحدة فقط ثم يُخفى أسبوعين (عند أول ظهور أو عند الإغلاق)، ولا يظهر في صفحات القراءة الطويلة. */
(function(){
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
var inApp=/; wv\)/.test(navigator.userAgent)||!!window.Capacitor;
if(standalone||inApp||location.pathname==='/app.html')return;
var KEY='pwa-install-dismissed',ev=null,bar=null;
function dismissed(){try{var t=+localStorage.getItem(KEY);return t&&Date.now()-t<14*864e5}catch(e){return false}}
function hint(){
 if(/; wv\)/.test(navigator.userAgent))return;
 var ft=document.querySelector('footer');if(!ft||ft.querySelector('.pwa-hint'))return;
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 var p=document.createElement('p');p.className='pwa-hint';p.style.cssText='margin:8px 0 0';
 p.textContent=ios?'لتثبيت الموقع كتطبيق: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».':'لتثبيت الموقع كتطبيق: من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';
 if(!ios&&location.pathname!=='/app.html'){var a=document.createElement('a');a.href='/app.html';a.textContent=' · حمّل تطبيق الأندرويد';p.appendChild(a)}
 ft.appendChild(p);
}
function show(){
 if(bar||!ev||dismissed())return;
 if(/^\/(tool|sound|frequency-systems|frequencies|geomancy|library|lesson-[^\/]*|chakras?(-[^\/]*)?|alchemy(-[^\/]*)?|abumashar(-[^\/]*)?|sources(-[^\/]*)?|music-healing|heart-nadis|prana|energy|dowsing|pendulum|astrology|huruf|corrections|data|articles?(-[^\/]*)?)(\.html|\/|$)/.test(location.pathname))return;
 bar=document.createElement('div');bar.setAttribute('role','region');bar.setAttribute('aria-label','تثبيت التطبيق');
 bar.style.cssText='position:fixed;bottom:84px;inset-inline-start:12px;z-index:60;display:flex;gap:6px;align-items:center;background:#2a2018;color:#fbf8f4;border-radius:12px;padding:6px 8px;box-shadow:0 2px 10px rgba(0,0,0,.35);font-family:inherit';
 var b=document.createElement('button');b.type='button';b.textContent='ثبّت التطبيق';
 b.style.cssText='font:inherit;font-size:16px;min-height:44px;padding:0 14px;border:0;border-radius:8px;background:#d9b45a;color:#2a2018;cursor:pointer';
 var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','إغلاق');x.textContent='×';
 x.style.cssText='font:inherit;font-size:20px;min-width:44px;min-height:44px;border:0;background:transparent;color:#fbf8f4;cursor:pointer';
 b.onclick=function(){var e=ev;ev=null;bar.remove();bar=null;e.prompt();e.userChoice.then(function(){}).catch(function(){})};
 x.onclick=function(){try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}bar.remove();bar=null};
 bar.appendChild(b);bar.appendChild(x);document.body.appendChild(bar);
 try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;if(document.body)show();else document.addEventListener('DOMContentLoaded',show)});
window.addEventListener('appinstalled',function(){ev=null;if(bar){bar.remove();bar=null}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hint);else hint();
})();
