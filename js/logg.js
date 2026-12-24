/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import {lager} from './lager.js';
import {VANOR} from './dagar.js';
import {journalVy,krymp} from './journal.js';
import {halsaVy} from './halsa.js';
import {finns,paminnVy,meddela,sluta,vidNotis} from './paminn.js';
const $=i=>document.getElementById(i),iso=d=>d.toLocaleDateString('sv-SE');
const el=(t,a={},...b)=>{const e=document.createElement(t);for(const k in a)k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...b);return e};
const MAX={traning:600,lasning:600,somn:24};
let dag,sparar=null,innan='',klarCb=()=>{};
export const oppen=()=>$('logg').open||$('meny').open||$('storbild').open||$('oversikt').open;
const status=t=>$('sparat').textContent=t;
function spara(q){status('Sparar…');const nr=spara.nr=(spara.nr||0)+1;
  const p=lager.satt(dag,q);meddela(lager.dag(dag));if(!navigator.onLine&&lager.lage==='moln'){p.catch(()=>{});status('Sparat här, laddas upp när du får nät');return}
  p.then(()=>nr===spara.nr&&status('Sparat'),()=>status('Kunde inte spara. Prova igen.'))}
function tomText(){if(!sparar)return;clearTimeout(sparar.t);const{d,v}=sparar;sparar=null;const f=dag;dag=d;spara({tack:v.trim()||null});dag=f}
function visa(d){tomText();const idag=iso(new Date());dag=d>idag?idag:d;const q=lager.dag(dag);if($('l-datum').value!==dag)$('l-datum').value=dag;$('l-datum').max=idag;$('l-fram').disabled=dag>=idag;
  const g=iso(new Date(Date.now()-864e5));$('l-rubrik').textContent=dag===idag?'I dag':dag===g?'I går':new Date(dag+'T12:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'});
  $('l-tack').value=q.tack||'';for(const v in VANOR){const e=$('l-'+v);if(VANOR[v].enhet)e.value=q.habits[v]!=null?String(q.habits[v]).replace('.',','):'';else e.setAttribute('aria-pressed',!!q.habits[v])}$('l-fotoknapp').hidden=lager.lage!=='moln';visaBilder();status('')}
function visaBilder(){const d=dag,l=lager.dag(d).foton;$('l-bilder').replaceChildren(...l.length?[bildrad(l,id=>{lager.taBortFoto(d,id).catch(()=>status('Kunde inte ta bort bilden. Prova igen.'));if(dag===d)visaBilder();status('Bilden är borttagen')})]:[])}
async function laggBilder(filer){const d=dag;let fel=0,n=0;for(const f of filer){status(filer.length>1?`Lägger till bild ${++n} av ${filer.length}…`:'Lägger till bilden…');try{const{klar}=await lager.laggFoto(d,await krymp(f));klar.catch(()=>status('En bild kunde inte laddas upp. Prova igen.'));if(dag===d)visaBilder();if(navigator.onLine)await Promise.race([klar,new Promise(r=>setTimeout(r,15000))])}catch{fel++}}
  status(fel?`${fel===1?'En bild':fel+' bilder'} gick inte att lägga till.`:navigator.onLine?'Sparat':'Sparat här, laddas upp när du får nät')}
const flytta=n=>{const d=new Date(dag+'T12:00');d.setDate(d.getDate()+n);visa(iso(d))};
export function oppnaLogg(d){if(lager.lage==='demo'){oppnaMeny();return}innan=JSON.stringify(lager.alla());visa(d||iso(new Date()));$('logg').showModal()}
export function byggLogg(klar){klarCb=klar;
  const rad=$('l-vanor');for(const v in VANOR){const V=VANOR[v];if(!V.enhet){const b=el('button',{type:'button',id:'l-'+v,className:'val',textContent:V.namn});b.setAttribute('aria-pressed','false');b.onclick=()=>{const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);spara({[v]:p?1:null})};$('l-gjort').append(b);continue}
    const i=el('input',{id:'l-'+v,type:'text',inputMode:v==='somn'?'decimal':'numeric',autocomplete:'off',placeholder:'–'});
    i.onchange=()=>{const t=i.value.trim().replace(',','.'),n=t===''?null:Number(t);if(n!==null&&(!Number.isFinite(n)||n<0||n>MAX[v])){status(`${V.namn}: skriv ett tal mellan 0 och ${MAX[v]}.`);return}spara({[v]:n?Math.round(n*10)/10:null})};
    rad.append(el('label',{htmlFor:'l-'+v},el('span',{textContent:V.namn}),i,el('small',{textContent:V.enhet==='minuter'?'min':'tim'})))}
  $('l-tack').oninput=()=>{clearTimeout(sparar?.t);status('');sparar={d:dag,v:$('l-tack').value,t:setTimeout(tomText,900)}};$('l-tack').onblur=tomText;
  addEventListener('pagehide',tomText);document.addEventListener('visibilitychange',()=>document.hidden&&tomText());
  $('l-bak').onclick=()=>flytta(-1);$('l-fram').onclick=()=>flytta(1);const vald=()=>{const v=$('l-datum').value;if(v&&v!==dag)visa(v);else if(!v&&matchMedia('(pointer:coarse)').matches)visa(iso(new Date()))}; // tomt = iPhonens Reset: tillbaka till i dag
  for(const h of['input','change','blur'])$('l-datum').addEventListener(h,vald);
  $('l-foto').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)laggBilder(l)};
  $('l-klar').onclick=()=>{document.activeElement?.blur();$('logg').close()};
  $('logg').onclose=()=>{tomText();const nu=JSON.stringify(lager.alla());klarCb(nu!==innan?dag:null)};
  $('meny').onclose=()=>klarCb(null);
  $('logga').onclick=()=>oppnaLogg();$('mer').onclick=oppnaMeny;
  $('storbild').onclick=()=>$('storbild').close();
  for(const d of[$('logg'),$('meny')])d.onclick=e=>{if(e.target===d)d.close()}}
// Startas när dagarna är inlästa, annars öppnas inloggningen i stället för dagens kort.
export const startaNotiser=()=>vidNotis(()=>{for(const d of[$('meny'),$('storbild'),$('oversikt')])if(d.open)d.close();if(!$('logg').open)oppnaLogg()});
// Bilderna till en dag, hämtade först när kortet visas.
export function bildrad(ids,taBort){const r=el('div',{className:'bilder'});for(const id of ids){const b=el('button',{type:'button',ariaLabel:'Visa bilden större'});r.append(b);lager.foto(id).then(u=>{if(!u){b.remove();return}b.append(el('img',{src:u,alt:''}));b.onclick=()=>{$('storbild').replaceChildren(el('img',{src:u,alt:'Bild från dagen'}));if(taBort){const t=el('button',{type:'button',className:'knapp tabort',textContent:'Ta bort bilden'});t.onclick=e=>{e.stopPropagation();if(!t.dataset.saker){t.dataset.saker=1;t.textContent='Tryck igen för att ta bort';return}$('storbild').close();taBort(id)};$('storbild').append(t)}$('storbild').showModal()}},()=>b.remove())}return r}
const FEL={'auth/invalid-credential':'Fel e-post eller lösenord.','auth/wrong-password':'Fel e-post eller lösenord.','auth/user-not-found':'Fel e-post eller lösenord.','auth/invalid-email':'E-postadressen ser inte rätt ut.','auth/too-many-requests':'För många försök. Vänta en stund.','auth/network-request-failed':'Ingen kontakt. Är du uppkopplad?'};
export function oppnaMeny(){const m=$('m-inne');m.replaceChildren();const p=t=>el('p',{textContent:t}),knapp=(t,f,k='')=>{const b=el('button',{type:'button',className:'knapp '+k,textContent:t});b.onclick=()=>f(b);return b},fel=el('p',{className:'fel',role:'alert'});
  if(lager.lage==='demo'){
    m.append(el('h2',{textContent:'Din egen trädgård'}),p('Det du ser nu växer av påhittade dagar.'));
    if(lager.harMoln&&lager.vantar())m.append(p('Dagarna du redan har skrivit finns kvar på den här enheten. De följer med när du loggar in.'));
    if(lager.harMoln){const e=el('input',{type:'email',id:'m-epost',autocomplete:'username',required:true}),l=el('input',{type:'password',id:'m-losen',autocomplete:'current-password',required:true}),b=el('button',{className:'knapp fylld',textContent:'Logga in'});
      const f=el('form',{},el('label',{htmlFor:'m-epost',textContent:'E-post'}),e,el('label',{htmlFor:'m-losen',textContent:'Lösenord'}),l,b);
      f.onsubmit=async x=>{x.preventDefault();b.disabled=true;b.textContent='Loggar in…';fel.textContent='';try{await lager.loggaIn(e.value.trim(),l.value);$('meny').close()}catch(q){fel.textContent=FEL[q.code]||q.message||'Det gick inte att logga in.'}b.disabled=false;b.textContent='Logga in'};
      m.append(f,fel,knapp('Glömt lösenordet?',async()=>{if(!e.value.trim()){fel.textContent='Skriv din e-post först.';return}try{await lager.glomt(e.value.trim());fel.textContent='Om kontot finns har du fått ett mejl.'}catch(q){fel.textContent=FEL[q.code]||'Det gick inte att skicka mejlet.'}}))}
    else m.append(p('Dagarna du loggar sparas tills vidare bara på den här enheten. De följer med när inloggningen är på plats.'),knapp('Börja med mina dagar',()=>{$('meny').close();lager.borjaLokalt();oppnaLogg()},'fylld'))}
  else{const n=lager.alla().length;m.append(el('h2',{textContent:'Dina dagar'}),p(lager.lage==='moln'?`Inloggad som ${lager.epost}.`:'Sparas bara på den här enheten.'),p(n===1?'1 dag finns sparad.':`${n} dagar finns sparade.`));if(lager.fel)fel.textContent=lager.fel;
    if(lager.lage==='moln')m.append(knapp('Hämta från Journal',()=>journalVy(m,{el,p,knapp,stang:()=>$('meny').close()})));
    if(finns())m.append(paminnVy({el,p,knapp,idag:()=>lager.dag(iso(new Date()))}));
    if(lager.lage==='moln')m.append(halsaVy({el,p,knapp}));
    m.append(fel,knapp('Spara en kopia av texterna',()=>{const u=URL.createObjectURL(new Blob([lager.export()],{type:'application/json'})),a=el('a',{href:u,download:`tradgarden-${iso(new Date())}.json`});a.click();setTimeout(()=>URL.revokeObjectURL(u),5e3)}),
      knapp(lager.lage==='moln'?'Logga ut':'Visa påhittade dagar',async b=>{b.disabled=true;try{await sluta();await lager.loggaUt()}catch(q){fel.textContent=q.message;b.disabled=false}}),
      knapp('Radera alla dagar',async b=>{if(!b.dataset.saker){b.dataset.saker=1;b.textContent=`Tryck igen för att radera ${n===1?'dagen':`alla ${n} dagar`}. Det går inte att ångra.`;return}b.disabled=true;try{await lager.raderaAllt();$('meny').close()}catch(q){fel.textContent='Kunde inte radera. Är du uppkopplad?';b.disabled=false}},'fara'))}
  if(!$('meny').open)$('meny').showModal()}
