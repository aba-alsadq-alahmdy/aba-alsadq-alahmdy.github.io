/* لتحديث كل الذاكرة في إصدار قادم: ارفع رقم CACHE (الآن v5 إلى v6)؛ القديم يُحذف عند التفعيل.
   أبا الصادق الأحمدي — عامل الخدمة: يجعل الموقع قابلاً للتثبيت كتطبيق ويعمل دون اتصال.
   الصفحات وملفات js وcss والبيانات: الشبكة أولاً (4 ثوانٍ) ثم الذاكرة، فتصل التحديثات دون مسح شيء. الصور والخطوط فقط: الذاكرة أولاً. */
const CACHE='sabr-pwa-v7';
const CORE=[
 '/',
 '/index.html',
 '/offline.html',
 '/manifest.webmanifest',
 '/assets/site.css?v=13',
 '/assets/fonts.css',
 '/assets/nav.js?v=19',
 '/assets/logo.svg?v=2',
 '/assets/icon-192.png',
 '/assets/icon-512.png'
];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())
 );
});
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin!==location.origin)return;
  if(r.mode==='navigate'||r.destination==='document'){
  e.respondWith(new Promise(resolve=>{
   let done=false;
   const fallback=()=>caches.match(r).then(m=>m||caches.match('/offline.html'));
   const t=setTimeout(()=>{if(!done){done=true;fallback().then(resolve)}},4000);
   fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{
    if(done)return;
    done=true;clearTimeout(t);
    if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}
    resolve(res);
   }).catch(()=>{if(!done){done=true;clearTimeout(t);fallback().then(resolve)}});
  }));
  return;
 }
 const stat=r.destination==='image'||r.destination==='font';
 if(stat){
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{
   if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}
   return res;
  })));
  return;
 }
 /* js وcss وبيانات (مثل فهرس البحث): الشبكة أولاً (4 ثوانٍ) حتى لا يعلق محتوى قديم، مع الرجوع للذاكرة دون اتصال */
 e.respondWith(new Promise(resolve=>{
  let done=false;
  const fb=()=>caches.match(r).then(m=>m||Response.error());
  const t=setTimeout(()=>{if(!done){done=true;fb().then(resolve)}},4000);
  fetch(r,{cache:'no-cache'}).then(res=>{
   if(done)return;
   done=true;clearTimeout(t);
   if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}
   resolve(res);
  }).catch(()=>{if(!done){done=true;clearTimeout(t);fb().then(resolve)}});
 }));
});
