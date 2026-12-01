(function(){
const M=[
 ['الرئيسية','/',[]],
 ['من نحن','/us.html',[]],
 ['الأقسام',null,[
  ['الفلك الأسترولوجي','/astrology.html',[['حاسبة خريطة الميلاد','/tool.html'],['حاسبة التوقيت والفترات','/tool.html?view=life'],['الدورات (دروس متعددة)','/courses.html'],['معاني البيوت','/learn.html#houses'],['معاني الكواكب','/learn.html#planets'],['معاني الأبراج','/learn.html#signs'],['أبو معشر الفلكي (قريبًا)','/abumashar.html']]],
  ['علم الرمل','/geomancy.html',[['أساسيات علم الرمل','/geomancy.html'],['الأشكال الستة عشر','/geomancy.html#figures'],['حاسبة الرمل (قريبًا)','/geomancy.html#soon']]],
  ['علم الحروف والأرقام وحساب الجمل','/huruf.html',[['حاسبة الجمل بالاسم وتاريخ الميلاد','/huruf.html'],['جدول الحروف','/huruf.html#table'],['أبو معشر والحساب بالاسم (قريبًا)','/abumashar.html']]]
 ]],
 ['المصادر والمنهج','/about.html',[]],
 ['البيانات','/data.html',[]]
];
let h='<header class="top"><a class="brand" href="/">صَبر الأغوار</a><button id="mb" class="mb" aria-expanded="false">☰ القائمة</button><nav id="nv">';
for(const [t,u,sub] of M){
 if(u)h+=`<a href="${u}">${t}</a>`;
 else h+=`<div class="dd"><button class="ddb">${t} ▾</button><div class="ddp">`+sub.map(([s,su,items])=>`<div class="grp"><a class="gh" href="${su}">${s}</a>`+items.map(([i,iu])=>`<a href="${iu}">${i}</a>`).join('')+'</div>').join('')+'</div></div>';
}
h+='</nav></header>';
document.getElementById('nav').outerHTML=h;
const nv=document.getElementById('nv');
document.getElementById('mb').onclick=e=>{nv.classList.toggle('open');e.target.setAttribute('aria-expanded',nv.classList.contains('open'))};
document.querySelectorAll('.ddb').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
})();
if(location.hash==='#menu'){nv.classList.add('open');document.querySelectorAll('.dd').forEach(d=>d.classList.add('open'))}
