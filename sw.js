// Guarda la app para usarla sin internet. Muestra lo guardado y busca la versión nueva para la próxima vez que se abra.
const CACHE='trivia-app-2';
const FILES=['./','index.html','manifest.json','preguntas.csv','icono-192.png','icono-512.png',
  'fuentes/BarlowCondensed-ExtraBold.woff2','fuentes/Barlow-SemiBold.woff2','fuentes/Barlow-Bold.woff2'];

self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));

self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('trivia-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  if(e.request.method!=='GET'||!own)return; // la planilla va siempre directo a internet
  const net=async c=>{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)await c.put(e.request,r.clone());return r};
  e.respondWith(caches.open(CACHE).then(async c=>{
    const old=await c.match(e.request,{ignoreSearch:true});
    if(u.pathname.endsWith('preguntas.csv'))return net(c).catch(()=>old||Response.error());
    const fresh=net(c);
    if(old){e.waitUntil(fresh.catch(()=>{}));return old}
    return fresh;
  }));
});
