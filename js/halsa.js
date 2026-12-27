/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Hämtar sömn, motion och Andas som iPhonens genväg har lämnat, och dagarna från Flippa, se halsa/.
import {lager} from './lager.js';
const URLEN='https://tradgarden-halsa.tomairaksinen.workers.dev',K='tradgarden.halsa',GRANS={somn:24,traning:600,andas:1,flippa:2};
async function fraga(vag){const r=await fetch(URLEN+vag,{method:'POST',headers:{Authorization:'Bearer '+await lager.biljett()},signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return r.json()}
// Det man själv har skrivit eller tagit bort rörs aldrig. Bara det som senast kom från Hälsa får ändras av Hälsa. Ett Flippa man kryssat i själv får växa till ett helt pass.
export function andringar(dagar,hamta){const ut=[];for(const d in dagar){if(!/^\d{4}-\d\d-\d\d$/.test(d))continue;const{habits:h,halsa:f}=hamta(d),q={},s={};
  for(const v in GRANS){const n=dagar[d]?.[v];if(typeof n!=='number'||!(n>0)||n>GRANS[v]||f[v]===n)continue;if(f[v]==null?h[v]==null||v==='flippa'&&h[v]<n:h[v]===f[v]){q[v]=n;s[v]=n}}
  const l=dagar[d]?.sprak;if(Array.isArray(l)&&l.length&&String(f.sprak||'')!==String(l))s.sprak=l; // vilka språk det flippats på
  if(Object.keys(s).length)ut.push([d,{...q,halsa:s}])}return ut}
let senast=0;
export async function hamtaHalsa(tvinga){if(lager.lage!=='moln'||!navigator.onLine||!tvinga&&(document.hidden||Date.now()-senast<6e4))return 0;let pa;try{pa=localStorage.getItem(K)!=='av'}catch{pa=true}if(!pa&&!tvinga)return 0;senast=Date.now();
  const{dagar}=await fraga('/hamta'),l=andringar(dagar||{},d=>({habits:lager.dag(d).habits,halsa:lager.franHalsa(d)}));if(l.length)lager.sattFlera(l).catch(e=>console.error(e));return l.length}
export function halsaVy({el,p,knapp,fler}){const ut=el('section',{id:'halsa'},el('h3',{textContent:'Apple Hälsa och Flippa'}),p('Sömn, motion, Andas och Flippa hämtas när du öppnar appen. Det du skrivit själv ändras inte.')),msg=el('p',{className:'not',role:'status'}),svar=el('p',{className:'not',role:'status'}),kod=el('input',{type:'text',readOnly:true,id:'h-nyckel',hidden:true,ariaLabel:'Din nyckel'});
  const kopiera=knapp('Kopiera nyckeln',async()=>{try{await navigator.clipboard.writeText(kod.value);svar.textContent='Kopierad. Klistra in den när genvägen frågar.'}catch{kod.focus();kod.select();svar.textContent='Markerad. Välj Kopiera.'}});kopiera.hidden=true;
  const ny=knapp('Skapa nyckel till genvägen',async()=>{if(!ny.dataset.saker){ny.dataset.saker=1;ny.textContent='Tryck igen. En äldre nyckel slutar gälla.';return}ny.disabled=true;svar.textContent='';try{kod.value=(await fraga('/nyckel')).nyckel;kod.hidden=kopiera.hidden=false;ny.hidden=true;svar.textContent='Nyckeln visas bara nu.'}catch{svar.textContent='Det gick inte. Är du uppkopplad?'}ny.disabled=false;delete ny.dataset.saker;ny.textContent='Skapa nyckel till genvägen'});
  const nu=knapp('Hämta nu',async()=>{msg.textContent='Hämtar...';try{const n=await hamtaHalsa(true);msg.textContent=n?`Klart. ${n===1?'En dag':n+' dagar'} fylldes på.`:'Inget nytt.'}catch{msg.textContent='Det gick inte att hämta. Prova igen om en stund.'}});
  // Filen hämtas i förväg: delningsmenyn måste öppnas direkt när man trycker
  let fil=null;fetch('Tradgarden.shortcut').then(r=>r.ok?r.blob():null).then(x=>{if(x)fil=new File([x],'Tradgarden.shortcut',{type:'application/octet-stream'})}).catch(()=>{});
  const gen=knapp('Hämta genvägen till Hälsa',async()=>{if(fil&&navigator.canShare?.({files:[fil]}))try{await navigator.share({files:[fil]});svar.textContent='Sparade du den i Filer? Öppna den där, så startar Genvägar.';return}catch(e){if(e.name==='AbortError')return}
    open(URLEN+'/Tradgarden.shortcut','_blank','noopener')});
  // Flippa har en egen nyckel, så att genvägens fortsätter gälla
  const fs=el('p',{className:'not',role:'status'}),fk=el('input',{type:'text',readOnly:true,id:'f-nyckel',hidden:true,ariaLabel:'Nyckel till Flippa'}),fkop=knapp('Kopiera nyckeln till Flippa',async()=>{try{await navigator.clipboard.writeText(fk.value);fs.textContent='Kopierad. Öppna Flippa, Inställningar, Trädgården och klistra in.'}catch{fk.focus();fk.select();fs.textContent='Markerad. Välj Kopiera.'}});fkop.hidden=true;
  const fl=knapp('Koppla Flippa',async()=>{if(!fl.dataset.saker){fl.dataset.saker=1;fl.textContent='Tryck igen för en ny nyckel. En äldre slutar gälla.';return}fl.disabled=true;fs.textContent='';try{fk.value=(await fraga('/flippa-nyckel')).nyckel;fk.hidden=fkop.hidden=false;fl.hidden=true;fs.textContent='Nyckeln visas bara nu.'}catch{fs.textContent='Det gick inte. Är du uppkopplad?'}fl.disabled=false;delete fl.dataset.saker;fl.textContent='Koppla Flippa'});
  ut.append(nu,msg);fler.append(gen,ny,kod,kopiera,svar,fl,fk,fkop,fs);return ut}
