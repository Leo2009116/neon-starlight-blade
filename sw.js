const CACHE="neon-starlight-20261212-fusion10";
const FILES=["./","index.html","data.js","save.js","systems.js","gacha.js","hero.js","net.js","diy.js","engine.js","ui.js","main.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 if(new URL(e.request.url).pathname.endsWith("version.json")){e.respondWith(fetch(e.request,{cache:"no-store"}));return;}
 e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{const c=r.clone();
  caches.open(CACHE).then(cache=>cache.put(e.request,c));return r;})
  .catch(()=>caches.match(e.request,{ignoreSearch:true})));});
