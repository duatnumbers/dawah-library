const version='library-7dbefb5dc9a06def';
const shell=['./','./catalog.json','./assets/style.css','./assets/app.js','./assets/early.js','./assets/icon.svg','./assets/icon-192.png','./assets/icon-512.png','./manifest.webmanifest'];
const saved='library-saved-articles';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('library-')&&k!==version&&k!==saved).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let r=e.request,u=new URL(r.url);let base=new URL(self.registration.scope);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
if(r.mode==='navigate'){e.respondWith(fetch(r).catch(async()=>await caches.match(r,{ignoreSearch:true})||new Response('<!doctype html><meta charset=utf-8><html lang=ar dir=rtl><h1>هذه المادة غير محفوظة</h1><p>اتصل بالإنترنت لفتحها، أو عُد إلى فهرس المكتبة.</p><a href="'+base.pathname+'">العودة إلى المكتبة</a>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})));return;}
e.respondWith(caches.open(version).then(async c=>await c.match(r)||fetch(r).then(res=>{if(res.ok&&(!u.pathname.includes('/posts/')))c.put(r,res.clone());return res})));});
