const V="xyj-shell-v1",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  // å…¬å…±æ—¥ç¨‹æ°¸è¿œèµ°ç½‘ç»œï¼Œä¸ç¼“å­˜ï¼›é¡µé¢è‡ªå·±ç”¨ localStorage ä¿å­˜æœ€è¿‘ä¸€æ¬¡æˆåŠŸçš„æ•°æ®
  if(u.pathname.includes("/data/"))return;
  // é¡µé¢å’Œå›¾æ ‡ï¼šç½‘ç»œä¼˜å…ˆï¼Œç¦»çº¿æ—¶ç”¨ç¼“å­˜
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("index.html"))));
});
{­²Ö­ºÍ