const CACHE_NAME = 'cnc-pro-v6-cache';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];
self.addEventListener('install', (e)=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(ASSETS)));
});
self.addEventListener('activate', (e)=>{
  e.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.map(k=>{ if (k!==CACHE_NAME) return caches.delete(k) }));
    await self.clients.claim();
  })());
});
self.addEventListener('message', (event)=>{
  if (event.data && event.data.type==='SKIP_WAITING'){ self.skipWaiting(); }
});
self.addEventListener('fetch', (e)=>{
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).then(resp=>{
      const reqUrl = new URL(e.request.url);
      if (e.request.method === 'GET' && (reqUrl.origin === location.origin)){
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache=>cache.put(e.request, clone));
      }
      return resp;
    }).catch(()=>caches.match('./index.html')))
  );
});
