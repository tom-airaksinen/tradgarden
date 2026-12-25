/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Laddar om när en ny version har publicerats, men bara när det inte stör.
// Varje publicering ger sidan en ny tidsstämpel, så här finns inget versionsnummer att glömma.
const K='tradgarden.ny',P='tradgarden.plats',min=Date.parse(document.lastModified);
const minns=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{return null}};
// Var man stod före omladdningen. Läses en gång.
export function platsen(){try{const p=JSON.parse(minns(P));minns(P,null);return p}catch{return null}}
// ledig: inget är öppet eller på väg att sparas. Får veta om man just kom tillbaka. plats: det som ska vara likadant efteråt.
export function vaktaNytt({ledig,plats}){let ny=0,rort=0,kom=0;
  for(const h of['pointerdown','wheel','keydown'])addEventListener(h,()=>{rort=Date.now()},{capture:true,passive:true});
  // Just tillbaka och har inte rört något, eller stilla en halv minut
  const nyss=()=>Date.now()-kom<5e3&&rort<kom,lugnt=()=>nyss()||Date.now()-rort>3e4;
  const byt=()=>{if(!ny||document.hidden||!navigator.onLine||!lugnt()||!ledig(nyss()))return;
    // En gång per version: en seg server ska inte kunna ge en slinga
    if(minns(K)===String(ny))return;minns(K,String(ny));if(minns(K)!==String(ny))return;
    minns(P,JSON.stringify(plats()));location.reload()};
  const kolla=async()=>{if(document.hidden||!navigator.onLine)return;try{const r=await fetch('index.html?cb='+Date.now(),{method:'HEAD',cache:'no-store'}),t=r.ok?Date.parse(r.headers.get('last-modified')):0;if(t>min+999)ny=t}catch{}byt()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){kom=Date.now();kolla()}});
  setInterval(kolla,3e5);setInterval(byt,1e4);kolla()}
