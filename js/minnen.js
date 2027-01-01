/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Minnena: väggen med alla lappar och bilder, en dag i taget, och en lapp dragen på måfå. En dag är en lista med flera saker.
import {lager} from './lager.js';
import {slump} from './bas.js';
import {oppnaBild} from './bilder.js';
const $=i=>document.getElementById(i),lugnt=matchMedia('(prefers-reduced-motion:reduce)');
const el=(t,a={},...b)=>{const e=document.createElement(t);for(const k in a)k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...b);return e};
const HJ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 2.8 12.3 2.8 8.9 2.8 6.2 4.9 4.2 7.4 4.2c1.9 0 3.6 1 4.6 2.8 1-1.8 2.7-2.8 4.6-2.8 2.5 0 4.6 2 4.6 4.7 0 3.4-2.2 6.7-9.2 11.6z"/></svg>';
export const saker=t=>(t||'').split('\n').map(r=>r.replace(/^\s*(?:[-–—•*·]\s*)+/,'').trim()).filter(Boolean);
// Byter sak nummer i i dagens text. Streck, tomrader och allt annat i texten ligger kvar. Har raden hunnit ändras på en annan enhet läggs den nya till i stället.
export function byt(text,i,fore,ny){const l=(text||'').split('\n'),STRECK=/^\s*(?:[-–—•*·]\s*)+/,ren=r=>r.replace(STRECK,'').trim(),med=l.map((r,k)=>k).filter(k=>ren(l[k]));let k=med[i];if(k===undefined||ren(l[k])!==fore)k=med.find(k=>ren(l[k])===fore);
  if(k===undefined){if(ny)l.push(ny)}else if(ny)l[k]=(l[k].match(STRECK)?.[0]||'')+ny;else l.splice(k,1);return l.join('\n').trim()||null}
const datum=(d,o)=>new Date(d+'T12:00').toLocaleDateString('sv-SE',o),kort=d=>datum(d,{day:'numeric',month:'short',year:'numeric'}).replaceAll('.',''),dagen=d=>datum(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}),stor=s=>s[0].toUpperCase()+s.slice(1);
const hj=(q,k)=>!!q.hjartan?.includes(k),hjBild=q=>q.foton.filter(f=>hj(q,f)),kar=q=>hj(q,'dag')||hjBild(q).length>0,ordnade=q=>[...hjBild(q),...q.foton.filter(f=>!hj(q,f))];
let manad=()=>null,hamtaAlla=()=>[],demo=()=>false,M=[],urval='alla',andrat=false,stangd=()=>{};
const valda=()=>M.filter(q=>(q.tack||q.foton.length)&&(urval==='alla'||(urval==='hjarta'?kar(q):q.foton.length)));
// Bilderna visas hela. Formen (höjd/bredd) är känd först när bilden laddats, så den sparas och väggen ligger still nästa gång.
const FORM='tradgarden.former';let former={};try{former=JSON.parse(localStorage.getItem(FORM))||{}}catch{}
const form=id=>Math.min(2.4,Math.max(.4,former[id]||4/3));let sparar=0;
function minnsForm(m){const id=m.dataset.id,f=+(m.naturalHeight/m.naturalWidth).toFixed(3);if(!f||former[id]===f)return;former[id]=f;clearTimeout(sparar);sparar=setTimeout(()=>{try{localStorage.setItem(FORM,JSON.stringify(former))}catch{}},400);
  const r=m.closest('.nat button'),k=m.closest('.mosaik');if(r)hojd(r,id);if(k)lagg(k);if(r)ankra()}
// Väggens rader är en 24-del av en kolumn höga, så att varje ruta kan få bildens egen höjd
const hojd=(e,id)=>{const n=e.classList.contains('stor')?2:1;e.style.gridRowEnd='span '+Math.round((24*n+(n-1)*1.2)*form(id)+1.2)};
// Dagens bilder: en eller två rader där alla i raden är lika höga. Den delning som fyller ytan bäst vinner.
function lagg(k){const b=[...k.children],a=b.map(x=>1/form(x.querySelector('img').dataset.id)),sum=l=>l.reduce((s,x)=>s+x,0),val=[[a]];for(let i=1;i<a.length;i++)val.push([a.slice(0,i),a.slice(i)]);
  const bredd=v=>1/sum(v.map(r=>1/sum(r))),v=val.sort((x,y)=>Math.abs(Math.log(bredd(x)/1.05))-Math.abs(Math.log(bredd(y)/1.05)))[0],A=bredd(v);k.style.setProperty('--a',A.toFixed(4));
  let i=0,y=0;for(const r of v){const h=A/sum(r);let x=0;for(const q of r){const w=q/sum(r);Object.assign(b[i++].style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});x+=w}y+=h}}
// Väggens bilder hämtas när de närmar sig skärmen, dagens direkt
let syn=null;const bild=(id,oga)=>{const m=el('img',{alt:'',draggable:false});m.dataset.id=id;m.addEventListener('load',()=>minnsForm(m));oga?oga.observe(m):ladda(m);return m};
const ladda=m=>lager.tumme(m.dataset.id).then(u=>{if(!u){m.parentElement?.classList.add('borta');return}m.onerror=()=>{m.onerror=null;lager.tumme(m.dataset.id,true).then(n=>n&&(m.src=n),()=>{})};m.src=u},()=>m.parentElement?.classList.add('borta'));
const nyttOga=rot=>new IntersectionObserver((l,o)=>{for(const e of l)if(e.isIntersecting){o.unobserve(e.target);ladda(e.target)}},{root:rot,rootMargin:'60% 100%'});
// Lapparna är så höga som texten. Allt mäts först och sätts sedan, annars räknar webbläsaren om väggen för varje lapp.
function lappHojd(){const l=[...$('mi-vagg').querySelectorAll('.lapp')];if(!l.length)return;const u=parseFloat(getComputedStyle(l[0].parentElement).gridAutoRows),h=l.map(e=>e.firstChild.offsetHeight+e.children[1].offsetHeight+24);l.forEach((e,i)=>e.style.gridRowEnd='span '+Math.ceil(h[i]/u))}
const marke=()=>{const i=el('i');i.innerHTML=HJ;return i};
function vaggen(){syn?.disconnect();syn=nyttOga($('mi-vagg'));const l=valda(),V=$('mi-vagg'),man=[...new Set(l.map(q=>q.date.slice(0,7)))];
  V.replaceChildren(...man.flatMap(k=>{const nat=el('div',{className:'nat'});for(const q of l.filter(q=>q.date.startsWith(k))){const s=slump('vagg'+q.date),t=saker(q.tack),dag=hj(q,'dag'),ruta=(klass,...b)=>{const e=el('button',{type:'button',className:klass,ariaLabel:dagen(q.date)},...b);e.dataset.d=q.date;nat.append(e);return e};
        // Varje bild och varje sak har en egen plats. Hjärtan och var fjärde dags första bild blir stora.
        const stort=s()<.26;ordnade(q).forEach((id,i)=>{const h=hj(q,id)||dag&&!i;hojd(ruta(h||stort&&!i?'stor':'',bild(id,syn),...(h?[marke()]:[]),...(i?[]:[el('b',{textContent:kort(q.date)})])),id)});
        t.forEach((x,i)=>ruta('lapp'+(x.length>48?' bred':''),el('span',{textContent:x}),el('small',{textContent:kort(q.date)}),...(dag&&!i&&!q.foton.length?[marke()]:[])))}
      const h=el('h3',{textContent:stor(datum(k+'-01',{month:'long',year:'numeric'}))});h.dataset.man=k;return[h,nat]}));
  if(!l.length)V.append(el('p',{className:'tomt',textContent:urval==='hjarta'?'Här hamnar dagar och bilder du ger ett hjärta.':urval==='bild'?'Inga bilder än.':'Här samlas det du skriver att du är tacksam för.'}));
  lappHojd();$('mi-dra').hidden=!M.length;for(const b of $('mi-urval').children)b.setAttribute('aria-pressed',b.dataset.u===urval);andrat=false}
// En dag i taget, svep i sidled till nästa. Sidorna fylls när de närmar sig.
let sidor=null,ogat=null;
const hjarta=(pa,namn)=>{const b=el('button',{type:'button',className:'hj',ariaLabel:namn});b.innerHTML=HJ;b.setAttribute('aria-pressed',pa);return b};
const satt=(q,k,pa)=>{q.hjartan=pa?[...(q.hjartan||[]),k]:(q.hjartan||[]).filter(x=>x!==k);andrat=true;lager.satt(q.date,{hjartan:{[k]:pa||null}}).catch(()=>{})};
// Tryck på en rad och skriv om den på plats. Den sparas när man trycker på Klar eller någon annanstans, en tömd rad försvinner. På iPhone släpper knappar inte fältet själva, därför klarRad.
let klarRad=()=>{};
function skrivRad(q,i,b){klarRad();const fore=b.textContent,f=el('textarea',{rows:1,value:fore,enterKeyHint:'done',ariaLabel:'Ändra raden'}),hojd=()=>{f.style.height='auto';f.style.height=f.scrollHeight+'px'};let klar=false;
  const slut=spara=>{if(klar)return;klar=true;klarRad=()=>{};f.replaceWith(b);const ny=f.value.replace(/\s*\n\s*/g,' ').trim();if(spara&&ny!==fore){q.tack=byt(lager.dag(q.date).tack,i,fore,ny);andrat=true;lager.satt(q.date,{tack:q.tack}).catch(()=>{});b.textContent=ny;if(!ny){b.dataset.borta=1;b.parentElement.hidden=true}}};
  klarRad=()=>slut(true);f.oninput=hojd;f.onblur=()=>slut(true);f.onkeydown=e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();slut(e.key==='Enter');b.focus({preventScroll:true})}};
  b.replaceWith(f);hojd();f.focus();f.setSelectionRange(fore.length,fore.length)}
function fyll(S){const q=M.find(q=>q.date===S.dataset.d),t=saker(q.tack),f=ordnade(q),B=el('article',{className:'blad'+(f.length?'':' ord')+(t.length>5?' manga':'')});
  if(f.length){const m=el('div',{className:'mosaik'});f.slice(0,4).forEach((id,i)=>{const b=el('button',{type:'button',ariaLabel:`Visa bild ${i+1} av ${f.length}`},bild(id),...(hj(q,id)?[marke()]:[]),...(i===3&&f.length>4?[el('b',{textContent:'+'+(f.length-4)})]:[]));b.onclick=()=>oppnaBild(f,i,null,demo()?null:{har:id=>hj(q,id),satt:(id,pa)=>satt(q,id,pa),klart:()=>S.isConnected&&fyll(S)});m.append(b)});lagg(m);B.append(m)}
  const rad=el('div',{className:'dagrad'},el('small',{textContent:stor(dagen(q.date))}));if(!demo()){const h=hjarta(hj(q,'dag'),'Hjärta på dagen');h.onclick=()=>{const pa=!hj(q,'dag');h.setAttribute('aria-pressed',pa);satt(q,'dag',pa)};rad.append(h)}
  const sak=(x,i)=>{if(demo())return x;const b=el('button',{type:'button',className:'sak',textContent:x});
    // En borttagen rad ovanför flyttar upp de andra
    b.onclick=()=>skrivRad(q,i-[...S.querySelectorAll('.sak')].slice(0,i).filter(e=>e.dataset.borta).length,b);return b};
  B.append(el('div',{className:'in'},rad,t.length>1?el('ul',{},...t.map((x,i)=>el('li',{},sak(x,i)))):el('p',{},...t.map(sak))));S.replaceChildren(B)}
function visaDag(d){const l=valda(),P=$('mi-spar');ogat?.disconnect();P.replaceChildren(...l.map(q=>{const s=el('div',{className:'sida'});s.dataset.d=q.date;return s}));$('mi-dag').hidden=false;$('mi-vagg').inert=true;
  ogat=new IntersectionObserver((e,o)=>{for(const x of e)if(x.isIntersecting){o.unobserve(x.target);fyll(x.target)}},{root:P,rootMargin:'0px 100%'});const i=Math.max(0,l.findIndex(q=>q.date===d));sidor=l;P.scrollTo({left:i*P.clientWidth,behavior:'instant'});for(const s of P.children)ogat.observe(s);P.focus({preventScroll:true});pilar();topp()}
const plats=()=>{const P=$('mi-spar');return Math.round(P.scrollLeft/(P.clientWidth||1))},pilar=()=>{const i=plats();$('mi-fore').disabled=i<=0;$('mi-efter').disabled=i>=sidor.length-1};
const ga=n=>{klarRad();const P=$('mi-spar');P.scrollTo({left:(plats()+n)*P.clientWidth,behavior:lugnt.matches?'instant':'smooth'})};
// Det man öppnade vid ligger still medan bilderna ovanför får sin rätta höjd, tills man själv tar i väggen
let ankare=null;const ankra=()=>{if(!ankare?.isConnected)return;const V=$('mi-vagg');if(ankare.matches('h3'))V.scrollTop+=ankare.nextElementSibling.getBoundingClientRect().top-V.getBoundingClientRect().top-ankare.offsetHeight;else/* rubriken sitter fast, så det är rutorna under den som mäts */ ankare.scrollIntoView({block:'center',behavior:'instant'})};
// Månaden man står i, eller den närmaste som har minnen
function tillManad(k){const n=s=>+s.slice(0,4)*12+ +s.slice(5,7);let e=null;for(const h of $('mi-vagg').querySelectorAll('h3'))if(!e||Math.abs(n(h.dataset.man)-n(k))<Math.abs(n(e.dataset.man)-n(k)))e=h;ankare=e;ankra()}
function rulla(d){const e=d&&$('mi-vagg').querySelector(`[data-d="${d}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:'instant'})}
function tillVaggen(){klarRad();const d=!$('mi-dag').hidden&&sidor?.[plats()]?.date;$('mi-dag').hidden=$('mi-lapp').hidden=true;$('mi-vagg').inert=false;if(andrat){const y=$('mi-vagg').scrollTop;vaggen();$('mi-vagg').scrollTop=y}
  // Den dag man bläddrat till är i bild, annars ligger väggen still
  if(d){const e=$('mi-vagg').querySelector(`[data-d="${d}"]`),r=e?.getBoundingClientRect(),v=$('mi-vagg').getBoundingClientRect();if(r&&(r.bottom<v.top+20||r.top>v.bottom-20))rulla(d);e?.focus({preventScroll:true})}topp()}
// En enda sak, inte hela dagen. Dagen lottas först, så att långa listor inte tar över, och varannan gång ur det senaste året. Det med hjärta kommer oftare, det som nyss dragits väntar.
export function lotta(l,nyss=[],r=Math.random,idag=new Date()){const sen=new Date(idag);sen.setFullYear(sen.getFullYear()-1);const g=`${sen.getFullYear()}-${String(sen.getMonth()+1).padStart(2,'0')}-${String(sen.getDate()).padStart(2,'0')}`;
  const nya=l.filter(q=>q.date>=g),aldre=l.filter(q=>q.date<g),h=!aldre.length||nya.length&&r()<.5?nya:aldre,har=new Set(h.map(q=>q.date)),vila=new Set(nyss.filter(d=>har.has(d)).slice(0,h.length>>1)),k=h.filter(q=>!vila.has(q.date)),p=(k.length?k:h).flatMap(q=>Array(kar(q)?3:1).fill(q));return p[Math.floor(r()*p.length)]}
const DRAGNA='tradgarden.dragna';let nyss=[];try{const x=JSON.parse(localStorage.getItem(DRAGNA));if(Array.isArray(x))nyss=x}catch{}
function dra(){const l=valda(),q=lotta(l.length>1?l.filter(q=>q.date!==nyss[0]):l,nyss);if(!q)return;const t=saker(q.tack),v={q,x:t[Math.floor(Math.random()*t.length)]};nyss=[q.date,...nyss.filter(d=>d!==q.date)].slice(0,60);if(!demo())try{localStorage.setItem(DRAGNA,JSON.stringify(nyss))}catch{}
  const kn=(t,f)=>{const b=el('button',{type:'button',textContent:t});b.onclick=f;return b},en=el('div',{className:'en'},el('small',{textContent:stor(dagen(v.q.date))}));if(v.x)en.append(el('p',{textContent:v.x}));else{const b=el('span',{className:'ensam'},bild(ordnade(v.q)[0]));en.append(b)}
  $('mi-lapp').replaceChildren(el('article',{className:'blad ord dragen'},en,el('div',{className:'igen'},kn('Lägg tillbaka',tillVaggen),kn('Hela dagen',()=>{$('mi-lapp').hidden=true;visaDag(v.q.date)}),kn('Dra en till',dra))));$('mi-lapp').hidden=false;$('mi-vagg').inert=true;topp()}
const topp=()=>{const inne=!$('mi-dag').hidden||!$('mi-lapp').hidden;$('mi-bak').hidden=!inne;$('mi-urval').style.visibility=$('mi-dra').style.visibility=inne?'hidden':''};
export function oppnaMinnen(d){M=hamtaAlla().filter(q=>q.tack||q.foton?.length).map(q=>({...q,foton:q.foton||[]})).sort((a,b)=>a.date<b.date?1:-1);urval='alla';const D=$('minnen');$('mi-demo').hidden=!demo();D.classList.toggle('utan-hj',demo());$('mi-dag').hidden=$('mi-lapp').hidden=true;$('mi-vagg').inert=false;if(!D.open)D.showModal();vaggen();topp();$('mi-vagg').scrollTop=0;ankare=null;const k=manad();if(d){rulla(d);ankare=$('mi-vagg').querySelector(`[data-d="${d}"]`)}else if(k)tillManad(k);$('mi-stang').focus({preventScroll:true})}
export function byggMinnen(q){hamtaAlla=q.alla;manad=q.manad;demo=q.demo;stangd=q.stangd;const D=$('minnen');
  $('mi-stang').onclick=()=>{klarRad();D.close()};document.addEventListener('visibilitychange',()=>document.hidden&&klarRad());addEventListener('pagehide',()=>klarRad());$('mi-bak').onclick=tillVaggen;$('mi-dra').onclick=dra;$('mi-fore').onclick=()=>ga(-1);$('mi-efter').onclick=()=>ga(1);
  $('mi-urval').onclick=e=>{const b=e.target.closest('button');if(b){urval=b.dataset.u;vaggen();$('mi-vagg').scrollTop=0}};
  for(const t of['pointerdown','touchstart','wheel','keydown'])$('mi-vagg').addEventListener(t,()=>{ankare=null},{passive:true});$('mi-vagg').onclick=e=>{const b=e.target.closest('[data-d]');if(b)visaDag(b.dataset.d)};$('mi-spar').addEventListener('scroll',()=>sidor&&pilar(),{passive:true});
  D.addEventListener('cancel',e=>{if(e.target===D&&!$('mi-bak').hidden){e.preventDefault();tillVaggen()}});
  D.addEventListener('keydown',e=>{if(!$('mi-dag').hidden&&!$('storbild').open&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();ga(e.key==='ArrowRight'?1:-1)}});
  // Vrids telefonen ska samma dag vara kvar
  let b=innerWidth,sist=0;$('mi-spar').addEventListener('scroll',()=>{if(innerWidth===b)sist=plats()},{passive:true});addEventListener('resize',()=>{if(innerWidth===b)return;b=innerWidth;if(D.open)lappHojd();const P=$('mi-spar');if(!$('mi-dag').hidden)P.scrollTo({left:sist*P.clientWidth,behavior:'instant'})});
  D.onclose=()=>{klarRad();syn?.disconnect();ogat?.disconnect();$('mi-vagg').replaceChildren();$('mi-spar').replaceChildren();$('mi-lapp').replaceChildren();sidor=null;stangd()}}
