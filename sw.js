// keeps the app working without signal: the page and icons are kept on the iPad, and refreshed when online
const C='ashiba-v4';
const FILES=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // network first so updates show up; the kept copy when offline or when the site answers with an error
  const kept=()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined));
  e.respondWith(fetch(r).then(res=>{
    if(!res.ok) return kept().then(m=>m||res);
    const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;
  }).catch(()=>kept().then(m=>m||Response.error())));
});
