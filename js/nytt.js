/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Laddar om när en ny version har publicerats, men bara när det inte stör.
// Varje publicering ger sidan en ny tidsstämpel, så här finns inget versionsnummer att glömma.
import {raddade,faltlogg} from './tryck.js';
const K='tradgarden.ny',P='tradgarden.plats',min=Date.parse(document.lastModified);
const minns=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{return null}};
// Tidsstämpeln på det som ligger ute, om den är nyare än det som körs. Servrarna kan skilja några sekunder på samma version.
async function nyare(){const r=await fetch('index.html?cb='+Date.now(),{method:'HEAD',cache:'no-store'}),t=r.ok?Date.parse(r.headers.get('last-modified')):NaN;if(!t)throw Error('ingen tid');return t>min+3e4?t:0}
// Raden längst ner i Fler val: när versionen publicerades, och en knapp när det finns en nyare
export function versionsrad({el,p,knapp}){const n=raddade(),ut=el('div',{id:'version'}),v=new Date(min).toLocaleString('sv-SE',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}).replace(' kl. ',' '),rad=p('Version '+v);ut.append(rad);if(n)ut.append(p(n===1?'Ett tryck som telefonen tappade har räddats':`${n} tryck som telefonen tappade har räddats`));
  {const f=faltlogg(),k=f.kort;if(k||f.rader.length)ut.append(p(`Skrivfälten, senast ${k?`${k.kl}: ${k.finger} tryck i rutan, ${k.falt} på ett fält, ${k.pek} pekningar`:'okänt'}${f.rader.length?'. '+f.rader.join(' · '):''}`))}
  nyare().then(t=>{if(t)ut.append(knapp('Hämta nya versionen',()=>{minns('tradgarden.uppdaterar','1');location.reload()}));else rad.textContent+=' · senaste'},()=>{});return ut}
// Var man stod före omladdningen. Läses en gång.
export function platsen(){try{const p=JSON.parse(minns(P));minns(P,null);return p}catch{return null}}
// ledig: inget är öppet eller på väg att sparas. Får veta om man just kom tillbaka. plats: det som ska vara likadant efteråt.
export function vaktaNytt({ledig,plats}){let ny=0,rort=0,kom=0;
  for(const h of['pointerdown','wheel','keydown'])addEventListener(h,()=>{rort=Date.now()},{capture:true,passive:true});
  // Just tillbaka och har inte rört något, eller stilla en halv minut
  const nyss=()=>Date.now()-kom<6e3&&rort<kom,lugnt=()=>nyss()||Date.now()-rort>3e4;
  const byt=()=>{if(!ny||document.hidden||!navigator.onLine||!lugnt()||!ledig(nyss()))return;
    // En gång per version: en seg server ska inte kunna ge en slinga
    if(minns(K)===String(ny))return;minns(K,String(ny));if(minns(K)!==String(ny))return;
    minns(P,JSON.stringify(plats()));minns('tradgarden.uppdaterar','1');location.reload()};
  const kolla=async om=>{if(document.hidden)return;try{ny=await nyare()||ny}catch{if(!om)setTimeout(()=>kolla(1),1500)}byt()}; // nätet kan dröja när telefonen vaknar
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){kom=Date.now();kolla()}});
  setInterval(()=>kolla(),3e5);setInterval(byt,1e4);kolla()}
