/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Nätet först, cachen när nätet saknas. Då behövs inget versionsnummer att glömma.
const C='tradgarden-2',EGNA=['./','index.html','style.css','manifest.json','icon-180.png','icon-512.png',...['main','bas','sol','dagar','sasong','mark','vaxter','lager','logg','journal','firebase-config'].map(f=>`js/${f}.js`),'vendor/three.module.min.js','vendor/Water.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(EGNA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tradgarden-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(e.request,k))}return s})));return}
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return s}).catch(()=>caches.match(u.origin+u.pathname)))});
