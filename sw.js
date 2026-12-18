'use strict';
const active='dawah-library-static-75a60ea2251dabc3',saved='dawah-library-saved-v2';
const base=new URL(self.registration.scope);const path=(x)=>new URL(x,base).href;
const shell=['./','index.html','search.html','favorites.html','catalog.json','manifest.webmanifest','assets/style.css','assets/library.css','assets/fonts.css','assets/early-bayan.js','assets/bayan-library.js','assets/bayan-library-normalize.js','assets/search-worker.js','icons/icon-192.png','icons/icon-512.png'].map(path);
self.addEventListener('install',e=>e.waitUntil(caches.open(active).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dawah-library-static-')&&k!==active||k==='library-saved-articles'||/^library-[a-f0-9]{16}$/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 if(r.mode==='navigate'){
   e.respondWith(fetch(r).catch(async()=>{
    const c=await caches.open(active), item=await c.match(r,{ignoreSearch:true});if(item)return item;
    if(u.pathname.includes('/posts/')){const j=(await c.match(path('catalog.json')));if(j){const ids=(await j.json()).items;if(ids.some(x=>u.pathname.endsWith('/'+x.id+'.html'))){const downloaded=await caches.open(saved);const copy=await downloaded.match(r,{ignoreSearch:true});if(copy)return copy;}}}
    if(u.pathname.includes('/sections/')||u.pathname.includes('/topics/')){const downloaded=await caches.open(saved);const copy=await downloaded.match(r,{ignoreSearch:true});if(copy)return copy;}
    return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><h1>هذه الصفحة غير محفوظة</h1><p>اتصل بالإنترنت لفتحها.</p><a href="'+base.pathname+'">العودة إلى فهرس المكتبة</a></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
   }));return;
 }
 e.respondWith(caches.open(active).then(async c=>{const hit=await c.match(r);if(hit)return hit;return fetch(r).then(res=>{if(res.ok&&!u.pathname.includes('/posts/'))c.put(r,res.clone()).catch(()=>{});return res;})}));
});
