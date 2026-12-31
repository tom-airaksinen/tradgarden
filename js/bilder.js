/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Bildraden på korten och bildvisaren. Raden visar små bilder, originalet hämtas först när en bild öppnas.
import {lager} from './lager.js';
const $=i=>document.getElementById(i),lugnt=matchMedia('(prefers-reduced-motion:reduce)');
const el=(t,a={},...b)=>{const e=Object.assign(document.createElement(t),a);e.append(...b);return e},klam=(a,b,x)=>Math.min(b,Math.max(a,x));
export function bildrad(ids,taBort,pa){const r=el('div',{className:'bilder'});ids.forEach((id,i)=>{const b=el('button',{type:'button',ariaLabel:ids.length>1?`Visa bild ${i+1} av ${ids.length}`:'Visa bilden större'});b.onclick=()=>oppnaBild(ids,i,taBort);b.dataset.id=id;if(pa?.upp.has(id))b.classList.add('laddar');r.append(b);
  const borta=()=>{b.querySelector('img')?.remove();b.classList.add('borta')};
  lager.tumme(id).then(u=>{if(!u){b.remove();return}const m=el('img',{src:u,alt:''});m.onerror=()=>{m.onerror=borta;lager.tumme(id,true).then(n=>n?m.src=n:borta(),borta)};b.append(m)},borta)});for(let k=0;k<(pa?.ko||0);k++)r.append(el('span',{className:'laddar'}));
  // Raden tonar ut åt det håll där det finns fler bilder
  const tona=()=>{const x=r.scrollLeft,kvar=r.scrollWidth-r.clientWidth-x;r.classList.toggle('fler-v',x>4);r.classList.toggle('fler-h',kvar>4)};
  r.addEventListener('scroll',tona,{passive:true});r.addEventListener('load',tona,true);new ResizeObserver(tona).observe(r);new MutationObserver(tona).observe(r,{childList:true,subtree:true});return r}

let ids=[],nr=0,radera=null,hjarta=null,adress=[],z={k:1,x:0,y:0};
const spar=()=>$('b-spar'),bild=()=>spar().children[nr]?.querySelector('img');
// hj: {har(id), satt(id, på), klart()} när bilden kan få ett hjärta
export function oppnaBild(l,i,taBort,hj=null){ids=[...l];nr=i;radera=taBort;hjarta=hj;rita();if(!$('storbild').open)$('storbild').showModal();$('b-stang').focus({preventScroll:true})}
function rita(){for(const u of adress)URL.revokeObjectURL(u);adress=[];spar().replaceChildren(...ids.map((_,i)=>el('div',{className:'b-ruta'},el('img',{alt:`Bild ${i+1} av ${ids.length}`,draggable:false}))));
  ids.forEach((id,i)=>lager.tumme(id).then(u=>{const m=spar().children[i]?.querySelector('img');if(u&&ids[i]===id&&m&&!m.src){m.onerror=()=>m.removeAttribute('src');m.src=u}},()=>{}));ga(nr,false)}
// Den lilla bilden ligger framme tills originalet är färdigt att visa. Grannarna hämtas i förväg.
function skarp(i){const ruta=spar().children[i],id=ids[i];if(!ruta||ruta.dataset.klar)return;ruta.dataset.klar=1;const m=ruta.querySelector('img');
  lager.foto(id).then(async u=>{if(!u)throw 0;if(!ruta.isConnected){URL.revokeObjectURL(u);return}adress.push(u);const n=new Image();n.src=u;await n.decode();m.src=u},()=>{throw 0}).catch(()=>{delete ruta.dataset.klar;if(!m.src)ruta.dataset.fel='Bilden gick inte att hämta.'})}
function ga(i,mjukt=true){nollstall();nr=klam(0,ids.length-1,i);lagg(0,mjukt);for(const j of[nr,nr+1,nr-1])skarp(j);
  $('b-nr').textContent=ids.length>1?`${nr+1} av ${ids.length}`:'';$('b-pilar').hidden=ids.length<2;$('b-forra').disabled=!nr;$('b-nasta').disabled=nr>=ids.length-1;const h=$('b-hj');h.hidden=!hjarta;if(hjarta)h.setAttribute('aria-pressed',hjarta.har(ids[nr]));const t=$('b-bort');t.hidden=!radera;t.textContent='Ta bort';delete t.dataset.saker}
function lagg(dx,mjukt){spar().style.transition=mjukt&&!lugnt.matches?'transform .28s cubic-bezier(.2,.7,.3,1)':'none';spar().style.transform=`translate3d(calc(${-nr*100}% + ${dx}px),0,0)`}
function zooma(mjukt){const m=bild();if(!m)return;const mx=(z.k-1)*m.clientWidth/2,my=(z.k-1)*m.clientHeight/2;z.x=klam(-mx,mx,z.x);z.y=klam(-my,my,z.y);m.style.transition=mjukt&&!lugnt.matches?'transform .2s':'none';m.style.transform=z.k===1?'':`translate(${z.x}px,${z.y}px) scale(${z.k})`}
const nollstall=()=>{z={k:1,x:0,y:0};zooma()};
// Skalar runt en punkt på skärmen, så att det som ligger under fingret stannar där
function skala(k,p,f){const r=$('b-yta').getBoundingClientRect(),x=p.x-r.left-r.width/2,y=p.y-r.top-r.height/2;z.k=klam(1,6,k);const s=z.k/f.k;z.x=x-s*(x-f.x);z.y=y-s*(y-f.y)}

export function byggVisare(){const D=$('storbild'),Y=$('b-yta'),fingrar=new Map();let drag=null,nyp=null,tapp=null;
  const stang=()=>D.close();D.addEventListener('close',()=>{hjarta?.klart();hjarta=null;for(const u of adress)URL.revokeObjectURL(u);adress=[];spar().replaceChildren();D.style.opacity='';fingrar.clear();drag=nyp=null});
  $('b-stang').onclick=stang;$('b-forra').onclick=()=>ga(nr-1);$('b-nasta').onclick=()=>ga(nr+1);
  // På hela sidan: en pil som just stängts av tappar markeringen, och då når tangenterna inte rutan
  document.addEventListener('keydown',e=>{if(!D.open)return;if(e.key==='ArrowLeft')ga(nr-1);else if(e.key==='ArrowRight')ga(nr+1);else return;e.preventDefault()});
  $('b-hj').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.6 2.8 12.3 2.8 8.9 2.8 6.2 4.9 4.2 7.4 4.2c1.9 0 3.6 1 4.6 2.8 1-1.8 2.7-2.8 4.6-2.8 2.5 0 4.6 2 4.6 4.7 0 3.4-2.2 6.7-9.2 11.6z"/></svg>';$('b-hj').onclick=()=>{const pa=!hjarta.har(ids[nr]);hjarta.satt(ids[nr],pa);$('b-hj').setAttribute('aria-pressed',pa)};
  $('b-bort').onclick=()=>{const t=$('b-bort');if(!t.dataset.saker){t.dataset.saker=1;t.textContent='Tryck igen för att ta bort';return}const[id]=ids.splice(nr,1);radera(id);if(ids.length)rita();else stang()};
  const mitt=()=>{const[a,b]=[...fingrar.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y))}};
  Y.onpointerdown=e=>{if(e.button)return;if(e.isPrimary){fingrar.clear();nyp=null}Y.setPointerCapture(e.pointerId);fingrar.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingrar.size===2){if(drag?.typ==='sida')lagg(0);if(drag?.typ==='ned')ned(0);drag=null;nyp={...mitt(),z:{...z}}}else if(fingrar.size===1)drag={x:e.clientX,y:e.clientY,t:performance.now(),z:{...z},typ:null}};
  const ned=dy=>{spar().style.transition='none';spar().style.transform=`translate3d(${-nr*100}%,${dy}px,0)`;D.style.opacity=Math.max(.25,1-dy/420)};
  Y.onpointermove=e=>{const p=fingrar.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
    if(nyp&&fingrar.size>1){const m=mitt();skala(nyp.z.k*m.l/nyp.l,nyp,nyp.z);z.x+=m.x-nyp.x;z.y+=m.y-nyp.y;zooma();return}if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.typ){if(Math.hypot(dx,dy)<7)return;drag.typ=z.k>1?'flytta':dy>Math.abs(dx)*1.3?'ned':'sida'}
    if(drag.typ==='flytta'){z.x=drag.z.x+dx;z.y=drag.z.y+dy;zooma()}else if(drag.typ==='ned')ned(Math.max(0,dy));else lagg((dx>0&&!nr)||(dx<0&&nr>=ids.length-1)?dx/3:dx)};
  const slapp=e=>{if(!fingrar.delete(e.pointerId))return;
    if(nyp){if(fingrar.size<2){nyp=null;if(z.k<1.05){z={k:1,x:0,y:0};zooma(true)}const k=[...fingrar.values()][0];drag=k&&z.k>1?{x:k.x,y:k.y,z:{...z},typ:'flytta'}:null}return}
    if(!drag)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y,fart=1/Math.max(1,performance.now()-d.t);drag=null;const avbrutet=e.type==='pointercancel';
    if(d.typ==='sida'){const n=!avbrutet&&(Math.abs(dx)>Math.max(48,innerWidth*.18)||Math.abs(dx)*fart>.45)?-Math.sign(dx):0;if(ids[nr+n]&&n)ga(nr+n);else lagg(0,true);return}
    if(d.typ==='ned'){if(!avbrutet&&(dy>90||dy>30&&dy*fart>.45))stang();else{D.style.opacity='';lagg(0,true)}return}
    if(d.typ||avbrutet)return;const nu=performance.now();if(tapp&&nu-tapp.t<300&&Math.hypot(e.clientX-tapp.x,e.clientY-tapp.y)<24){tapp=null;if(z.k>1)z={k:1,x:0,y:0};else skala(2.5,{x:e.clientX,y:e.clientY},{...z});zooma(true)}else tapp={t:nu,x:e.clientX,y:e.clientY}};
  Y.onpointerup=Y.onpointercancel=slapp;
  // Styrplatta: svep i sidled bläddrar en bild per svep, nyp zoomar
  let sist=0,sum=0,fore=0,g=1;const zoomma=(k,e)=>{skala(z.k*k,{x:e.clientX,y:e.clientY},{...z});if(z.k===1)z.x=z.y=0;zooma()};
  Y.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){zoomma(Math.exp(-e.deltaY*.01),e);return}if(z.k>1){z.x-=e.deltaX;z.y-=e.deltaY;zooma();return}
    const ax=Math.abs(e.deltaX);if(e.timeStamp-sist>180||ax>fore*2+10)sum=0;sist=e.timeStamp;fore=ax; // ett nytt svep räknas även om det förra ännu rullar ut
    if(sum===null||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;sum+=e.deltaX;if(Math.abs(sum)>50){const n=Math.sign(sum);sum=null;if(ids[nr+n])ga(nr+n)}},{passive:false});
  for(const t of['gesturestart','gesturechange','gestureend'])Y.addEventListener(t,e=>{e.preventDefault();if(fingrar.size)return;if(t==='gesturechange')zoomma(e.scale/g,e);g=e.scale})}
