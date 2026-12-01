/* Service worker LaboClass — działa offline po pierwszym wejściu.
   • strona (HTML): najpierw sieć, przy braku sieci kopia z pamięci;
   • pliki z ?v=wersja (silnik, zadania): z pamięci — nowa wersja ma nowy adres, więc nie ma starych plików;
   • reszta (ikony, manifest): z pamięci, w tle odświeżana. */
const CACHE="lab-v0.99.97";
const CORE=["./","./index.html","./vendor/katex/katex.min.js","./vendor/katex/katex.min.css","./vendor/katex/auto-render.min.js","./engine.js?v=0.99.97","./zadania/index.js?v=0.99.97","./zadania/tresci.js?v=0.99.97","./zadania/of56-2-led-cd.js?v=0.99.97","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// doświadczenia dla zalogowanych, konto i panel admina: zawsze z sieci (serwer sprawdza dostęp), nigdy z pamięci
const FREEZ=/\/zadania\/(index|tresci|of56-2-led-cd)\.js$/;
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
 {const pa=new URL(r.url).pathname;if(pa.startsWith("/api/")||pa.startsWith("/admin")||(pa.startsWith("/zadania/")&&!FREEZ.test(pa)))return}
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put("./index.html",cp));return res}).catch(()=>caches.match("./index.html")));return}
 if(new URL(r.url).searchParams.has("v")){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res})));return}
 e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res}).catch(()=>m);return m||net}))});
