/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import {lager} from './lager.js';
import {VANOR,niva} from './dagar.js';
import {journalVy,krymp} from './journal.js';
import {bildrad,byggVisare} from './bilder.js';
import {halsaVy} from './halsa.js';
import {ljud,ljudVy} from './ljud.js';
import {versionsrad} from './nytt.js';
import {oppnaMinnen} from './minnen.js';
import {finns,paminnVy,meddela,sluta,vidNotis} from './paminn.js';
const $=i=>document.getElementById(i),iso=d=>d.toLocaleDateString('sv-SE');
const el=(t,a={},...b)=>{const e=document.createElement(t);for(const k in a)k in e&&k!=='list'?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...b);return e};
const MAX={traning:600,somn:24};
let dag,sparar=null,innan='',klarCb=()=>{};
let laddar=0;export const upptagen=()=>laddar>0||!!sparar;
export const oppen=()=>$('logg').open||$('meny').open||$('storbild').open||$('oversikt').open||$('prova').open||$('minnen').open;
const status=t=>$('sparat').textContent=t;
function spara(q){status('Sparar...');const nr=spara.nr=(spara.nr||0)+1;
  const p=lager.satt(dag,q);meddela(lager.dag(dag));if(!navigator.onLine&&lager.lage==='moln'){p.catch(()=>{});status('Sparat här, laddas upp när du får nät');return}
  p.then(()=>nr===spara.nr&&status('Sparat'),()=>status('Kunde inte spara. Prova igen.'))}
function tomText(){if(!sparar)return;clearTimeout(sparar.t);const{d,v}=sparar;sparar=null;const f=dag;dag=d;spara({tack:v.trim()||null});dag=f}
// Fram till halv tre på natten hör man till dagen som var. Den skrivs då ut med datum, så att det inte går att ta miste.
const natt=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()<150},dagnu=()=>{const n=new Date();if(natt())n.setDate(n.getDate()-1);return iso(n)};
function visa(d){tomText();const idag=iso(new Date());dag=d>idag?idag:d;const q=lager.dag(dag);$('l-fram').disabled=dag>=idag;
  const g=iso(new Date(Date.now()-864e5));$('l-rubrik').textContent=dag===idag?'I dag':dag===g&&!natt()?'I går':new Date(dag+'T12:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'});
  $('l-tack').value=q.tack||'';for(const v in VANOR){const e=$('l-'+v);if(VANOR[v].enhet)e.value=q.habits[v]!=null?String(q.habits[v]).replace('.',','):'';else e.setAttribute('aria-pressed',!!q.habits[v])}$('l-fotoknapp').hidden=lager.lage!=='moln';visaBilder();status('');vax();if(!$('l-kal').hidden){kal=dag.slice(0,7);ritaKal()}}
// Egen kalender under dagens namn. Dagar där något vuxit har en prick, och månadens namn byter till årets månader.
let kal='',kalAr=false;const tva=n=>String(n).padStart(2,'0'),vuxit=q=>!!(q.tack||q.foton.length||Object.keys(q.habits).some(v=>niva(v,q.habits[v])));
function oppnaKal(pa){const K=$('l-kal');if(K.hidden===!pa)return;K.hidden=!pa;$('l-rubrik').setAttribute('aria-expanded',pa);if(!pa)return;document.activeElement?.matches('textarea,input')&&document.activeElement.blur();kal=dag.slice(0,7);kalAr=false;ritaKal();$('logg').scrollTop=0}
function ritaKal(){const idag=iso(new Date()),[a,m]=kal.split('-').map(Number),I=$('k-inne'),N=$('k-namn'),b=(text,namn,har,vald,nu,av,f)=>{const e=el('button',{type:'button',textContent:text,className:(har?'har':'')+(nu?' nu':''),disabled:av,ariaLabel:namn+(har?', något vuxit':'')});if(vald)e.setAttribute('aria-current','date');e.onclick=f;return e},namn=(d,o)=>new Date(d+'T12:00').toLocaleDateString('sv-SE',o);
  N.textContent=kalAr?a:namn(kal+'-01',{month:'long',year:'numeric'});N.setAttribute('aria-expanded',kalAr);N.setAttribute('aria-label',kalAr?`${a}, tillbaka till dagarna`:N.textContent+', välj månad');
  $('k-bak').ariaLabel=kalAr?'Föregående år':'Föregående månad';$('k-fram').ariaLabel=kalAr?'Nästa år':'Nästa månad';$('k-fram').disabled=kalAr?a>=+idag.slice(0,4):kal>=idag.slice(0,7);$('k-idag').hidden=dag===idag&&kal===idag.slice(0,7);I.className=kalAr?'ar':'';
  if(kalAr){I.replaceChildren(...Array.from({length:12},(_,i)=>{const k=`${a}-${tva(i+1)}`,e=b(namn(k+'-01',{month:'long'}),namn(k+'-01',{month:'long',year:'numeric'}),lager.manad(a,i+1).some(vuxit),k===dag.slice(0,7),false,k>idag.slice(0,7),()=>{kal=k;kalAr=false;ritaKal()});e.dataset.m=k;return e}));return}
  const D=[...['m','t','o','t','f','l','s'].map(t=>el('small',{textContent:t,ariaHidden:'true'}))];for(let i=1,n=new Date(a,m,0).getDate();i<=n;i++){const d=`${kal}-${tva(i)}`,e=b(i,namn(d,{weekday:'long',day:'numeric',month:'long'}),vuxit(lager.dag(d)),d===dag,d===idag,d>idag,()=>{oppnaKal(false);visa(d);$('l-rubrik').focus({preventScroll:true})});e.dataset.d=d;if(i===1)e.style.gridColumnStart=(new Date(a,m-1,1).getDay()+6)%7+1;D.push(e)}I.replaceChildren(...D)}
const blad=n=>{const[a,m]=kal.split('-').map(Number),d=new Date(a,m-1+n*(kalAr?12:1),1),nu=iso(new Date()).slice(0,7),k=`${d.getFullYear()}-${tva(d.getMonth()+1)}`;kal=k>nu?nu:k;ritaKal()};
// Bilder på väg in, per dag: ko väntar på att krympas, upp laddas upp. Alla syns direkt, med en ring tills de är framme.
const pagar=new Map(),paus=ms=>new Promise(r=>setTimeout(r,ms));
function visaBilder(){const d=dag,l=lager.dag(d).foton,P=pagar.get(d),i=$('l-bilder'),s=i.firstChild?.scrollLeft||0;i.replaceChildren(...l.length||P?.ko?[bildrad(l,id=>{lager.taBortFoto(d,id).catch(()=>status('Kunde inte ta bort bilden. Prova igen.'));if(dag===d)visaBilder();status('Bilden är borttagen')},P)]:[]);if(i.firstChild)i.firstChild.scrollLeft=s;bildlage()}
function bildlage(){const P=pagar.get(dag),t=!P?'':!navigator.onLine&&!P.ko?'Sparat här, laddas upp när du får nät':P.n>1?`Laddar upp bilder, ${P.klara} av ${P.n} klara`:'Laddar upp bilden...';if($('l-bildlage').textContent!==t)$('l-bildlage').textContent=t;$('logga').classList.toggle('laddar',pagar.size>0&&navigator.onLine)}
async function laggBilder(filer){laddar++;try{await laggAlla(filer)}finally{laddar--}}
async function laggAlla(filer){const d=dag,P=pagar.get(d)||{ko:0,upp:new Set(),n:0,klara:0,fel:0},igang=new Set();pagar.set(d,P);P.ko+=filer.length;P.n+=filer.length;status('');
  const rita=()=>dag===d?visaBilder():bildlage(),klart=()=>{if(!P.ko&&!P.upp.size&&pagar.get(d)===P){pagar.delete(d);if(dag===d)status(P.fel?`${P.fel===1?'En bild':P.fel+' bilder'} gick inte att lägga till. Prova igen.`:'Sparat')}bildlage()};
  rita();if($('l-bilder').firstChild)$('l-bilder').firstChild.scrollLeft=1e5;
  for(const f of filer){if(igang.size>2&&navigator.onLine)await Promise.race([...igang,paus(15000)]); // högst tre åt gången
    try{const{id,klar}=await lager.laggFoto(d,await krymp(f));P.ko--;P.upp.add(id);const j=klar.then(()=>{P.klara++},()=>{P.fel++}).then(()=>{igang.delete(j);P.upp.delete(id);if(dag===d)$('l-bilder').querySelector(`[data-id="${id}"]`)?.classList.remove('laddar');klart()});igang.add(j)}catch{P.ko--;P.fel++}
    rita();klart()}
  if(navigator.onLine)await Promise.race([Promise.all(igang),paus(15000)])}
const flytta=n=>{const d=new Date(dag+'T12:00');d.setDate(d.getDate()+n);visa(iso(d))};
// Fältet är alltid lika högt som texten. Rutan ligger still medan man skriver och följer med nedåt när texten når kanten.
function vax(skriver){const t=$('l-tack'),L=$('logg');if(!L.open)return;const y=L.scrollTop;t.style.height='auto';t.style.height=t.scrollHeight+t.offsetHeight-t.clientHeight+'px';L.scrollTop=y;
  if(skriver&&t.selectionEnd===t.value.length){const v=window.visualViewport,ner=t.getBoundingClientRect().bottom+12-Math.min(L.getBoundingClientRect().bottom,v?v.offsetTop+v.height:innerHeight);if(ner>0)L.scrollTop+=ner}}
export function oppnaLogg(d){if(lager.lage==='demo'){document.dispatchEvent(new Event('prova'));return}if(lager.lage==='hamtar'){oppnaMeny();return}innan=JSON.stringify(lager.alla());oppnaKal(false);visa(d||dagnu());$('logg').dataset.oppnad=Date.now();ljud.vila(true);$('logg').showModal();vax()}
export function byggLogg(klar){klarCb=klar;
  const rad=$('l-vanor');for(const v in VANOR){const V=VANOR[v];if(!V.enhet){const b=el('button',{type:'button',id:'l-'+v,className:'val',textContent:V.namn});b.setAttribute('aria-pressed','false');b.onclick=()=>{const p=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',p);spara({[v]:p?1:null})};$('l-gjort').append(b);continue}
    const i=el('input',{id:'l-'+v,type:'text',inputMode:v==='somn'?'decimal':'numeric',autocomplete:'off',placeholder:'–'});
    i.onchange=()=>{const t=i.value.trim().replace(',','.'),n=t===''?null:Number(t);if(n!==null&&(!Number.isFinite(n)||n<0||n>MAX[v])){status(`${V.namn}: skriv ett tal mellan 0 och ${MAX[v]}.`);return}spara({[v]:n?Math.round(n*10)/10:null})};
    rad.append(el('label',{htmlFor:'l-'+v},el('span',{textContent:V.namn}),i,el('small',{textContent:V.enhet==='minuter'?'min':'tim'})))}
  $('l-tack').oninput=()=>{vax(true);clearTimeout(sparar?.t);status('');sparar={d:dag,v:$('l-tack').value,t:setTimeout(tomText,900)}};$('l-tack').onblur=tomText;addEventListener('resize',()=>vax());
  addEventListener('pagehide',tomText);document.addEventListener('visibilitychange',()=>document.hidden&&tomText());
  $('l-bak').onclick=()=>flytta(-1);$('l-fram').onclick=()=>flytta(1);$('l-rubrik').onclick=()=>oppnaKal($('l-kal').hidden);$('k-bak').onclick=()=>blad(-1);$('k-fram').onclick=()=>blad(1);$('k-namn').onclick=()=>{kalAr=!kalAr;ritaKal()};$('k-idag').onclick=()=>{oppnaKal(false);visa(iso(new Date()))};
  $('logg').addEventListener('cancel',e=>{if(!$('l-kal').hidden){e.preventDefault();oppnaKal(false);$('l-rubrik').focus()}});
  $('l-foto').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)laggBilder(l)};
  $('l-klar').onclick=()=>{document.activeElement?.blur();$('logg').close()};
  $('logg').onclose=()=>{ljud.vila(false);tomText();const nu=JSON.stringify(lager.alla());klarCb(nu!==innan?dag:null,JSON.parse(innan||'[]'))};
  $('meny').onclose=()=>klarCb(null);
  $('logga').onclick=()=>oppnaLogg();$('mer').onclick=oppnaMeny;
  byggVisare();
  for(const d of[$('logg'),$('meny')])d.onclick=e=>{if(e.target===d)d.close()}}
// Startas när dagarna är inlästa, annars öppnas inloggningen i stället för dagens kort.
export const startaNotiser=()=>vidNotis(()=>{for(const d of[$('meny'),$('storbild'),$('minnen'),$('oversikt')])if(d.open)d.close();if(lager.lage==='demo')oppnaMeny();else if(!$('logg').open)oppnaLogg()});
document.addEventListener('loggain',oppnaMeny);
const FEL={'auth/invalid-credential':'Fel e-post eller lösenord.','auth/wrong-password':'Fel e-post eller lösenord.','auth/user-not-found':'Fel e-post eller lösenord.','auth/invalid-email':'E-postadressen ser inte rätt ut.','auth/too-many-requests':'För många försök. Vänta en stund.','auth/network-request-failed':'Ingen kontakt. Är du uppkopplad?'};
export function oppnaMeny(){const m=$('m-inne');m.replaceChildren();const p=t=>el('p',{textContent:t}),knapp=(t,f,k='')=>{const b=el('button',{type:'button',className:'knapp '+k,textContent:t});b.onclick=()=>f(b);return b},fel=el('p',{className:'fel',role:'alert'});m.dataset.lage=lager.lage;
  if(lager.lage==='hamtar')m.append(el('h2',{textContent:lager.fel?'Dina dagar går inte att nå':'Hämtar dina dagar...'}),p(lager.fel||'Det brukar gå på ett par sekunder.'),knapp('Försök igen',()=>location.reload(),'fylld'),knapp('Logga in på nytt',()=>lager.loggaUt()));
  else if(lager.lage==='demo'){
    m.append(el('h2',{textContent:'Din egen trädgård'}),p('Det du ser nu växer av påhittade dagar.'));
    if(lager.harMoln&&lager.vantar())m.append(p('Dagarna du redan har skrivit finns kvar på den här enheten. De följer med när du loggar in.'));
    if(lager.harMoln){const e=el('input',{type:'email',id:'m-epost',autocomplete:'username',required:true}),l=el('input',{type:'password',id:'m-losen',autocomplete:'current-password',required:true}),b=el('button',{className:'knapp fylld',textContent:'Logga in'});
      const f=el('form',{},el('label',{htmlFor:'m-epost',textContent:'E-post'}),e,el('label',{htmlFor:'m-losen',textContent:'Lösenord'}),l,b);
      f.onsubmit=async x=>{x.preventDefault();b.disabled=true;b.textContent='Loggar in...';fel.textContent='';try{await lager.loggaIn(e.value.trim(),l.value);$('meny').close()}catch(q){fel.textContent=FEL[q.code]||q.message||'Det gick inte att logga in.'}b.disabled=false;b.textContent='Logga in'};
      m.append(f,fel,knapp('Glömt lösenordet?',async()=>{if(!e.value.trim()){fel.textContent='Skriv din e-post först.';return}try{await lager.glomt(e.value.trim());fel.textContent='Om kontot finns har du fått ett mejl.'}catch(q){fel.textContent=FEL[q.code]||'Det gick inte att skicka mejlet.'}}))}
    else m.append(p('Dagarna du loggar sparas tills vidare bara på den här enheten. De följer med när inloggningen är på plats.'),knapp('Börja med mina dagar',()=>{$('meny').close();lager.borjaLokalt();oppnaLogg()},'fylld'))}
  // Det man kan vilja ändra ligger framme, resten under Fler val
  else{const n=lager.alla().length,moln=lager.lage==='moln',fler=el('div'),f=el('details',{id:'fler'},el('summary',{textContent:'Fler val'}),fler);f.ontoggle=()=>f.open&&f.scrollIntoView({block:'start',behavior:'smooth'});m.append(el('h2',{textContent:'Inställningar'}));if(lager.fel)m.append(el('p',{className:'fel',textContent:lager.fel}));
    m.append(knapp('Minnen',()=>{$('meny').close();oppnaMinnen()}));
    if(moln)fler.append(knapp('Hämta från Journal',()=>journalVy(m,{el,p,knapp,stang:()=>$('meny').close()})));
    if(finns())m.append(paminnVy({el,p,knapp,fler,idag:()=>lager.dag(iso(new Date()))}));
    if(moln)m.append(halsaVy({el,p,knapp,fler}));
    if(ljud.finns())m.append(ljudVy({el}));
    fler.append(knapp('Prova hur det växer',()=>{$('meny').close();document.dispatchEvent(new Event('prova'))}));
    fler.append(knapp('Spara en kopia av texterna',()=>{const u=URL.createObjectURL(new Blob([lager.export()],{type:'application/json'})),a=el('a',{href:u,download:`tradgarden-${iso(new Date())}.json`});a.click();setTimeout(()=>URL.revokeObjectURL(u),5e3)}),
      p(`${moln?`Inloggad som ${lager.epost}.`:'Sparas bara på den här enheten.'} ${n===1?'1 dag finns sparad.':`${n} dagar finns sparade.`}`),
      knapp(moln?'Logga ut':'Visa påhittade dagar',async b=>{b.disabled=true;try{await sluta();await lager.loggaUt()}catch(q){fel.textContent=q.message;b.disabled=false}}),
      knapp('Radera alla dagar',async b=>{if(!b.dataset.saker){b.dataset.saker=1;b.textContent=`Tryck igen för att radera ${n===1?'dagen':`alla ${n} dagar`}. Det går inte att ångra.`;return}b.disabled=true;try{await lager.raderaAllt();$('meny').close()}catch(q){fel.textContent='Kunde inte radera. Är du uppkopplad?';b.disabled=false}},'fara'),fel,versionsrad({el,p,knapp}));m.append(f)}
  if(!$('meny').open)$('meny').showModal()}
