/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Påminnelser morgon och kväll via en Cloudflare Worker, se push/. Avstängda från början.
// null döljer inställningen.
const PUSH_URL='https://tradgarden-push.tomairaksinen.workers.dev',NYCKEL='BBSb94eUaqarnO6_49zccDjN11WECyvi9ttVqd--bIUZtfeRWvQ_bQhF3iE_EMFGvwYXzawzuqPyyQ9OTD1U4zY';
const lokalt=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('push'),URLEN=lokalt?'http://localhost:8790':PUSH_URL;
const K='tradgarden.push',MORGON=['situps','andas','dopp'],iso=()=>new Date().toLocaleDateString('sv-SE');
const las=()=>{const s={morgon:{pa:false,tid:'07:00'},kvall:{pa:false,tid:'21:00'}};try{const q=JSON.parse(localStorage.getItem(K)||'{}');for(const k in s)Object.assign(s[k],q[k])}catch{}return s},skriv=s=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
export const finns=()=>!!URLEN;
async function post(vag,q){let r;try{r=await fetch(URLEN+vag,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})}catch{throw Error('Nådde inte påminnelsetjänsten. Kontrollera nätet och försök igen.')}if(!r.ok)throw Error('Påminnelsetjänsten svarade inte som väntat. Försök igen om en stund.');return r.json()}
async function reg(){const r=await Promise.race([navigator.serviceWorker.ready,new Promise(k=>setTimeout(k,6000))]);if(!r)throw Error('Appen är inte färdigladdad. Stäng den, öppna den igen och försök en gång till.');return r}
const prenum=async()=>(await reg()).pushManager.getSubscription();
// Ändrar en av påminnelserna. Inget sparas förrän tjänsten har svarat.
async function andra(slot,ny){const s=las();Object.assign(s[slot],ny);const pa=s.morgon.pa||s.kvall.pa;
  if(ny.pa){if(!('serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window))throw Error('Notiser fungerar bara från hemskärmen. Öppna sidan i Safari, välj Dela och Lägg till på hemskärmen, och öppna appen därifrån.');
    if(await Notification.requestPermission()!=='granted')throw Error('Notiser är avstängda för Trädgården. Slå på dem i telefonens Inställningar under Notiser.')}
  if(pa){const r=await reg(),sub=await r.pushManager.getSubscription()||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(NYCKEL.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))});
    await post('/prenumerera',{sub:sub.toJSON(),morgon:s.morgon.pa?s.morgon.tid:null,kvall:s.kvall.pa?s.kvall.tid:null,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})}
  else if('serviceWorker'in navigator&&'PushManager'in window){const sub=await prenum();if(sub){await post('/avsluta',{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe()}}
  skriv(s)}
// Har något redan skrivits uteblir dagens notis. Misslyckas anropet kommer den ändå, vilket är det ofarliga felet.
const sagt={};
export async function meddela(dag){const s=las();if(!URLEN||dag.date!==iso()||!(s.morgon.pa||s.kvall.pa))return;const klar={morgon:MORGON.some(v=>dag.habits[v]),kvall:!!dag.tack};
  try{const sub=await prenum();if(sub)for(const k in klar){const v=s[k].pa&&klar[k]?dag.date:null;if(!s[k].pa||sagt[k]===v)continue;await post('/ifyllt',{endpoint:sub.endpoint,slot:k,datum:v});sagt[k]=v}}catch{}}
export async function sluta(){const s=las();if(URLEN&&(s.morgon.pa||s.kvall.pa)){s.morgon.pa=s.kvall.pa=false;try{const sub=await prenum();if(sub){await post('/avsluta',{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe()}}catch{}skriv(s)}}
export function paminnVy({el,p,knapp,fler,idag}){const ut=el('section',{id:'paminn'},el('h3',{textContent:'Påminnelser'}),p('En stilla fråga i telefonen. Har du redan skrivit uteblir den.')),msg=el('p',{className:'not',role:'status'}),rader={};
  const svar=el('p',{className:'not',role:'status'}),test=knapp('Skicka en testnotis',async()=>{svar.textContent='Skickar…';try{const sub=await prenum(),r=sub&&await post('/test',{endpoint:sub.endpoint});svar.textContent=r?.ok?'Skickad. Den dyker upp inom några sekunder.':'Telefonen tog inte emot notisen. Slå av och på påminnelsen och försök igen.'}catch(e){svar.textContent=e.message}});
  const visa=()=>{const s=las();for(const k in rader){rader[k].b.checked=s[k].pa;rader[k].t.value=s[k].tid}test.hidden=!(s.morgon.pa||s.kvall.pa)};
  const kor=async(slot,ny)=>{const alla=Object.values(rader).flatMap(r=>[r.b,r.t]);alla.forEach(x=>x.disabled=true);msg.textContent='';try{await andra(slot,ny);for(const k in sagt)delete sagt[k];meddela(idag());const s=las()[slot];msg.textContent=s.pa?`Sparat. Frågan kommer klockan ${s.tid} på ${slot==='morgon'?'morgonen':'kvällen'}.`:ny.pa===false?'Avstängd.':''}catch(e){msg.textContent=e.message}alla.forEach(x=>x.disabled=false);visa()};
  for(const[k,n]of[['morgon','På morgonen'],['kvall','På kvällen']]){const b=el('input',{type:'checkbox',id:'p-'+k,className:'vaxel'}),t=el('input',{type:'time',id:'pt-'+k,ariaLabel:`Klockslag ${n.toLowerCase()}`});b.setAttribute('role','switch');b.onchange=()=>kor(k,{pa:b.checked});t.onchange=()=>t.value?kor(k,{tid:t.value}):visa();rader[k]={b,t};ut.append(el('div',{className:'prad'},el('label',{htmlFor:'p-'+k},b,n),t))}
  ut.append(msg);fler.append(test,svar);visa();return ut}
// Tryck på en notis öppnar dagens kort. Var appen stängd har service workern lämnat en tidsstämpel i cachen.
export function vidNotis(oppna){if(!('serviceWorker'in navigator))return;navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.typ==='idag'){caches.open('tradgarden-flagga').then(c=>c.delete('notis')).catch(()=>{});oppna()}});
  const kolla=async()=>{try{const c=await caches.open('tradgarden-flagga'),r=await c.match('notis');if(!r)return;await c.delete('notis');if(Date.now()-Number(await r.text())<20000)oppna()}catch{}},tva=()=>{kolla();setTimeout(kolla,1500)};
  document.addEventListener('visibilitychange',()=>document.hidden||tva());tva()}
