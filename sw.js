/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Nätet först, cachen när nätet saknas. Då behövs inget versionsnummer att glömma. En öppen app laddar om sig själv, se js/nytt.js.
const C='tradgarden-69',EGNA=['./','index.html','style.css','manifest.json','icon.svg','icon-180.png','icon-512.png',...['main','bas','sol','stjarnor','dagar','sasong','mark','vaxter','lager','logg','journal','paminn','vader','halsa','oversikt','aret','bilder','ljus','kant','hall','ask','minnen','liv','fika','arstabron','tag','djur','ljud','sett','tryck','prova','nytt','firebase-config'].map(f=>`js/${f}.js`),'vendor/three.module.min.js','vendor/Water.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(EGNA)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^tradgarden-\d+$/.test(n)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(e.request,k))}return s})));return}
  if(u.origin!==location.origin||u.pathname.endsWith('.shortcut')||u.pathname.includes('/om/'))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(s=>{if(s.ok){const k=s.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return s}).catch(()=>caches.match(u.origin+u.pathname)))});
// iOS kräver att varje push visar en notis, även om innehållet skulle saknas.
self.addEventListener('push',e=>{let s='';try{s=e.data.json().slot}catch{}
  const t={morgon:'God morgon. Vill du skriva något i dagen?',kvall:'Vad är du tacksam för i dag?',test:'Så här ser påminnelsen ut.'}[s]||'Vill du skriva något i dagen?';
  e.waitUntil(self.registration.showNotification('Trädgården',{body:t,tag:'tradgarden-'+(s||'dag'),icon:'icon-180.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{await(await caches.open('tradgarden-flagga')).put('notis',new Response(String(Date.now())));
  const w=await self.clients.matchAll({type:'window',includeUncontrolled:true}),m=w.find(c=>c.url.startsWith(self.registration.scope));if(m){m.postMessage({typ:'idag'});return m.focus()}return self.clients.openWindow('./')})())});
