/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Minnena: väggen med alla lappar och bilder, en dag i taget, och en lapp dragen på måfå. En dag är en lista med flera saker.
import {lager} from './lager.js';
import {slump} from './bas.js';
import {oppnaBild} from './bilder.js';
const $=i=>document.getElementById(i),lugnt=matchMedia('(prefers-reduced-motion:reduce)');
const el=(t,a={},...b)=>{const e=document.createElement(t);for(const k in a)k in e?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...b);return e};
const HJ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 2.8 12.3 2.8 8.9 2.8 6.2 4.9 4.2 7.4 4.2c1.9 0 3.6 1 4.6 2.8 1-1.8 2.7-2.8 4.6-2.8 2.5 0 4.6 2 4.6 4.7 0 3.4-2.2 6.7-9.2 11.6z"/></svg>';
export const saker=t=>(t||'').split('\n').map(r=>r.replace(/^\s*(?:[-–—•*·]\s*)+/,'').trim()).filter(Boolean);
const datum=(d,o)=>new Date(d+'T12:00').toLocaleDateString('sv-SE',o),dagen=d=>datum(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}),stor=s=>s[0].toUpperCase()+s.slice(1);
const hj=(q,k)=>!!q.hjartan?.includes(k),hjBild=q=>q.foton.filter(f=>hj(q,f)),kar=q=>hj(q,'dag')||hjBild(q).length>0,ordnade=q=>[...hjBild(q),...q.foton.filter(f=>!hj(q,f))];
let hamtaAlla=()=>[],demo=()=>false,M=[],urval='alla',andrat=false,forra='',stangd=()=>{};
const valda=()=>M.filter(q=>urval==='alla'||(urval==='hjarta'?kar(q):q.foton.length));
// Väggens bilder hämtas när de närmar sig skärmen, dagens direkt
let syn=null;const bild=(id,oga)=>{const m=el('img',{alt:'',draggable:false});m.dataset.id=id;oga?oga.observe(m):ladda(m);return m};
const ladda=m=>lager.tumme(m.dataset.id).then(u=>{if(!u){m.parentElement?.classList.add('borta');return}m.onerror=()=>{m.onerror=null;lager.tumme(m.dataset.id,true).then(n=>n&&(m.src=n),()=>{})};m.src=u},()=>m.parentElement?.classList.add('borta'));
const nyttOga=rot=>new IntersectionObserver((l,o)=>{for(const e of l)if(e.isIntersecting){o.unobserve(e.target);ladda(e.target)}},{root:rot,rootMargin:'60% 100%'});
const marke=()=>{const i=el('i');i.innerHTML=HJ;return i};
function vaggen(){syn?.disconnect();syn=nyttOga($('mi-vagg'));const l=valda(),V=$('mi-vagg'),man=[...new Set(l.map(q=>q.date.slice(0,7)))];
  V.replaceChildren(...man.flatMap(k=>{const nat=el('div',{className:'nat'});for(const q of l.filter(q=>q.date.startsWith(k))){const s=slump('vagg'+q.date),t=saker(q.tack),dag=hj(q,'dag'),ruta=(klass,...b)=>{const e=el('button',{type:'button',className:klass,ariaLabel:dagen(q.date)},...b);e.dataset.d=q.date;nat.append(e);return e};
        // En bild per dag, fler om de har hjärta. Hjärtan och var fjärde dag får en stor.
        const f=ordnade(q).slice(0,Math.max(1,Math.min(3,hjBild(q).length))),stort=s()<.26;f.forEach((id,i)=>{const h=hj(q,id)||dag&&!i;ruta(h||stort&&!i?'stor':'',bild(id,syn),...(h?[marke()]:[]),...(!i&&q.foton.length>f.length?[el('b',{textContent:q.foton.length+' bilder'})]:[]))});
        if(t.length)ruta('lapp'+(t[0].length>70||dag&&!f.length||!f.length&&s()<.3?' bred':''),el('span',{textContent:t[0]}),...(t.length>1?[el('small',{textContent:`och ${t.length-1} till`})]:[]),...(dag&&!f.length?[marke()]:[]))}
      return[el('h3',{textContent:stor(datum(k+'-01',{month:'long',year:'numeric'}))}),nat]}));
  if(!l.length)V.append(el('p',{className:'tomt',textContent:urval==='hjarta'?'Här hamnar dagar och bilder du ger ett hjärta.':urval==='bild'?'Inga bilder än.':'Här samlas det du skriver att du är tacksam för.'}));
  $('mi-dra').hidden=!M.length;for(const b of $('mi-urval').children)b.setAttribute('aria-pressed',b.dataset.u===urval);andrat=false}
// En dag i taget, svep i sidled till nästa. Sidorna fylls när de närmar sig.
let sidor=null,ogat=null;
const hjarta=(pa,namn)=>{const b=el('button',{type:'button',className:'hj',ariaLabel:namn});b.innerHTML=HJ;b.setAttribute('aria-pressed',pa);return b};
const satt=(q,k,pa)=>{q.hjartan=pa?[...(q.hjartan||[]),k]:(q.hjartan||[]).filter(x=>x!==k);andrat=true;lager.satt(q.date,{hjartan:{[k]:pa||null}}).catch(()=>{})};
function fyll(S){const q=M.find(q=>q.date===S.dataset.d),t=saker(q.tack),f=ordnade(q),B=el('article',{className:'blad'+(f.length?'':' ord')+(t.length>5?' manga':'')});
  if(f.length){const m=el('div',{className:'mosaik n'+Math.min(4,f.length)});f.slice(0,4).forEach((id,i)=>{const b=el('button',{type:'button',ariaLabel:`Visa bild ${i+1} av ${f.length}`},bild(id),...(hj(q,id)?[marke()]:[]),...(i===3&&f.length>4?[el('b',{textContent:'+'+(f.length-4)})]:[]));b.onclick=()=>oppnaBild(f,i,null,demo()?null:{har:id=>hj(q,id),satt:(id,pa)=>satt(q,id,pa),klart:()=>S.isConnected&&fyll(S)});m.append(b)});B.append(m)}
  const rad=el('div',{className:'dagrad'},el('small',{textContent:stor(dagen(q.date))}));if(!demo()){const h=hjarta(hj(q,'dag'),'Hjärta på dagen');h.onclick=()=>{const pa=!hj(q,'dag');h.setAttribute('aria-pressed',pa);satt(q,'dag',pa)};rad.append(h)}
  B.append(el('div',{className:'in'},rad,t.length>1?el('ul',{},...t.map(x=>el('li',{textContent:x}))):el('p',{textContent:t[0]||''})));S.replaceChildren(B)}
function visaDag(d){const l=valda(),P=$('mi-spar');ogat?.disconnect();P.replaceChildren(...l.map(q=>{const s=el('div',{className:'sida'});s.dataset.d=q.date;return s}));$('mi-dag').hidden=false;$('mi-vagg').inert=true;
  ogat=new IntersectionObserver((e,o)=>{for(const x of e)if(x.isIntersecting){o.unobserve(x.target);fyll(x.target)}},{root:P,rootMargin:'0px 100%'});const i=Math.max(0,l.findIndex(q=>q.date===d));sidor=l;P.scrollTo({left:i*P.clientWidth,behavior:'instant'});for(const s of P.children)ogat.observe(s);P.focus({preventScroll:true});pilar();topp()}
const plats=()=>{const P=$('mi-spar');return Math.round(P.scrollLeft/(P.clientWidth||1))},pilar=()=>{const i=plats();$('mi-fore').disabled=i<=0;$('mi-efter').disabled=i>=sidor.length-1};
const ga=n=>{const P=$('mi-spar');P.scrollTo({left:(plats()+n)*P.clientWidth,behavior:lugnt.matches?'instant':'smooth'})};
function rulla(d){const e=d&&$('mi-vagg').querySelector(`[data-d="${d}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:'instant'})}
function tillVaggen(){const d=!$('mi-dag').hidden&&sidor?.[plats()]?.date;$('mi-dag').hidden=$('mi-lapp').hidden=true;$('mi-vagg').inert=false;if(andrat){const y=$('mi-vagg').scrollTop;vaggen();$('mi-vagg').scrollTop=y}
  // Den dag man bläddrat till är i bild, annars ligger väggen still
  if(d){const e=$('mi-vagg').querySelector(`[data-d="${d}"]`),r=e?.getBoundingClientRect(),v=$('mi-vagg').getBoundingClientRect();if(r&&(r.bottom<v.top+20||r.top>v.bottom-20))rulla(d);e?.focus({preventScroll:true})}topp()}
// En enda sak, inte hela dagen. Det med hjärta kommer oftare.
function dra(){const l=valda().flatMap(q=>{const t=saker(q.tack);return(t.length?t:[null]).map((x,i)=>({q,x,id:q.date+i}))}),k=l.length>1?l.filter(x=>x.id!==forra):l;if(!k.length)return;const p=k.flatMap(x=>Array(kar(x.q)?4:1).fill(x)),v=p[Math.floor(Math.random()*p.length)];forra=v.id;
  const kn=(t,f)=>{const b=el('button',{type:'button',textContent:t});b.onclick=f;return b},en=el('div',{className:'en'},el('small',{textContent:stor(dagen(v.q.date))}));if(v.x)en.append(el('p',{textContent:v.x}));else{const b=el('span',{className:'ensam'},bild(ordnade(v.q)[0]));en.append(b)}
  $('mi-lapp').replaceChildren(el('article',{className:'blad ord dragen'},en,el('div',{className:'igen'},kn('Lägg tillbaka',tillVaggen),kn('Hela dagen',()=>{$('mi-lapp').hidden=true;visaDag(v.q.date)}),kn('Dra en till',dra))));$('mi-lapp').hidden=false;$('mi-vagg').inert=true;topp()}
const topp=()=>{const inne=!$('mi-dag').hidden||!$('mi-lapp').hidden;$('mi-bak').hidden=!inne;$('mi-urval').style.visibility=$('mi-dra').style.visibility=inne?'hidden':''};
export function oppnaMinnen(d){M=hamtaAlla().filter(q=>q.tack||q.foton?.length).map(q=>({...q,foton:q.foton||[]})).sort((a,b)=>a.date<b.date?1:-1);urval='alla';const D=$('minnen');$('mi-demo').hidden=!demo();D.classList.toggle('utan-hj',demo());$('mi-dag').hidden=$('mi-lapp').hidden=true;$('mi-vagg').inert=false;if(!D.open)D.showModal();vaggen();topp();$('mi-vagg').scrollTop=0;rulla(d);$('mi-stang').focus({preventScroll:true})}
export function byggMinnen(q){hamtaAlla=q.alla;demo=q.demo;stangd=q.stangd;const D=$('minnen');
  $('mi-stang').onclick=()=>D.close();$('mi-bak').onclick=tillVaggen;$('mi-dra').onclick=dra;$('mi-fore').onclick=()=>ga(-1);$('mi-efter').onclick=()=>ga(1);
  $('mi-urval').onclick=e=>{const b=e.target.closest('button');if(b){urval=b.dataset.u;vaggen();$('mi-vagg').scrollTop=0}};
  $('mi-vagg').onclick=e=>{const b=e.target.closest('[data-d]');if(b)visaDag(b.dataset.d)};$('mi-spar').addEventListener('scroll',()=>sidor&&pilar(),{passive:true});
  D.addEventListener('cancel',e=>{if(e.target===D&&!$('mi-bak').hidden){e.preventDefault();tillVaggen()}});
  D.addEventListener('keydown',e=>{if(!$('mi-dag').hidden&&!$('storbild').open&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();ga(e.key==='ArrowRight'?1:-1)}});
  // Vrids telefonen ska samma dag vara kvar
  let b=innerWidth,sist=0;$('mi-spar').addEventListener('scroll',()=>{if(innerWidth===b)sist=plats()},{passive:true});addEventListener('resize',()=>{if(innerWidth===b)return;b=innerWidth;const P=$('mi-spar');if(!$('mi-dag').hidden)P.scrollTo({left:sist*P.clientWidth,behavior:'instant'})});
  D.onclose=()=>{syn?.disconnect();ogat?.disconnect();$('mi-vagg').replaceChildren();$('mi-spar').replaceChildren();$('mi-lapp').replaceChildren();sidor=null;stangd()}}
