/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Hämtar sömn, motion och Andas som iPhonens genväg har lämnat, se halsa/.
import {lager} from './lager.js';
const URLEN='https://tradgarden-halsa.tomairaksinen.workers.dev',K='tradgarden.halsa',GRANS={somn:24,traning:600,andas:1};
async function fraga(vag){const r=await fetch(URLEN+vag,{method:'POST',headers:{Authorization:'Bearer '+await lager.biljett()},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return r.json()}
// Det man själv har skrivit eller tagit bort rörs aldrig. Bara det som senast kom från Hälsa får ändras av Hälsa.
export function andringar(dagar,hamta){const ut=[];for(const d in dagar){if(!/^\d{4}-\d\d-\d\d$/.test(d))continue;const{habits:h,halsa:f}=hamta(d),q={},s={};
  for(const v in GRANS){const n=dagar[d]?.[v];if(typeof n!=='number'||!(n>0)||n>GRANS[v]||f[v]===n)continue;if(f[v]==null?h[v]==null:h[v]===f[v]){q[v]=n;s[v]=n}}
  if(Object.keys(q).length)ut.push([d,{...q,halsa:s}])}return ut}
let senast=0;
export async function hamtaHalsa(tvinga){if(lager.lage!=='moln'||!navigator.onLine||!tvinga&&(document.hidden||Date.now()-senast<6e5))return 0;let pa;try{pa=localStorage.getItem(K)!=='av'}catch{pa=true}if(!pa&&!tvinga)return 0;senast=Date.now();
  const{dagar}=await fraga('/hamta'),l=andringar(dagar||{},d=>({habits:lager.dag(d).habits,halsa:lager.franHalsa(d)}));for(const[d,q]of l)lager.satt(d,q).catch(e=>console.error(e));return l.length}
export function halsaVy({el,p,knapp,fler}){const ut=el('section',{id:'halsa'},el('h3',{textContent:'Apple Hälsa'}),p('Sömn, motion och Andas hämtas när du öppnar appen. Det du skrivit själv ändras inte.')),msg=el('p',{className:'not',role:'status'}),svar=el('p',{className:'not',role:'status'}),kod=el('input',{type:'text',readOnly:true,id:'h-nyckel',hidden:true,ariaLabel:'Din nyckel'});
  const kopiera=knapp('Kopiera nyckeln',async()=>{try{await navigator.clipboard.writeText(kod.value);svar.textContent='Kopierad. Klistra in den när genvägen frågar.'}catch{kod.focus();kod.select();svar.textContent='Markerad. Välj Kopiera.'}});kopiera.hidden=true;
  const ny=knapp('Skapa nyckel till genvägen',async()=>{if(!ny.dataset.saker){ny.dataset.saker=1;ny.textContent='Tryck igen. En äldre nyckel slutar gälla.';return}ny.disabled=true;svar.textContent='';try{kod.value=(await fraga('/nyckel')).nyckel;kod.hidden=kopiera.hidden=false;ny.hidden=true;svar.textContent='Nyckeln visas bara nu.'}catch{svar.textContent='Det gick inte. Är du uppkopplad?'}ny.disabled=false;delete ny.dataset.saker;ny.textContent='Skapa nyckel till genvägen'});
  const nu=knapp('Hämta nu',async()=>{msg.textContent='Hämtar…';try{const n=await hamtaHalsa(true);msg.textContent=n?`Klart. ${n===1?'En dag':n+' dagar'} fylldes på.`:'Inget nytt.'}catch{msg.textContent='Det gick inte att hämta. Prova igen om en stund.'}});
  // Filen hämtas i förväg: delningsmenyn måste öppnas direkt när man trycker
  let fil=null;fetch('Tradgarden.shortcut').then(r=>r.ok?r.blob():null).then(x=>{if(x)fil=new File([x],'Tradgarden.shortcut',{type:'application/octet-stream'})}).catch(()=>{});
  const gen=knapp('Hämta genvägen till Hälsa',async()=>{if(fil&&navigator.canShare?.({files:[fil]}))try{await navigator.share({files:[fil]});svar.textContent='Sparade du den i Filer? Öppna den där, så startar Genvägar.';return}catch(e){if(e.name==='AbortError')return}
    open(URLEN+'/Tradgarden.shortcut','_blank','noopener')});
  ut.append(nu,msg);fler.append(gen,ny,kod,kopiera,svar);return ut}
