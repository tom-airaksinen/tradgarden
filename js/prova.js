/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Prova hur det växer: låtsasdagar ovanpå de riktiga. De finns bara i minnet och sparas aldrig.
import {pahittadManad} from './dagar.js';
const $=i=>document.getElementById(i),el=(t,a={},...b)=>{const e=Object.assign(document.createElement(t),a);e.append(...b);return e};
const VAL=[['somn',7.2,'Sömn 7 tim'],['somn',8.2,'Sömn 8 tim'],['traning',25,'Träning 20 min'],['traning',60,'Träning 45 min'],['flippa',1,'Flippa'],['flippa',2,'Flippa, helt pass'],['lasning',1,'Läsning'],['situps',1,'Situps'],['andas',1,'Andas'],['dopp',1,'Morgondopp'],['tack',1,'Tacksamhet']];
const TEXT='Det här är bara en provtext.',extra=new Map(),valda=new Set(),str=(a,m,d)=>`${a}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const tomda=new Set(); // utloggad: månader som nollställts och står tomma i stället för med påhittade dagar
let vaxer=null; // {egna, alla}: det som ska växa upp vid nästa bygge
export const provas=()=>extra.size>0;
export const taProv=()=>{const v=vaxer;vaxer=null;return v};
// Lägger låtsasdagarna ovanpå månadens dagar
export function medProv(dagar,ar,man){if(!extra.size)return dagar;const p=str(ar,man,1).slice(0,8),ut=new Map(dagar.map(q=>[q.date,q]));
  for(const[d,h]of extra)if(d.startsWith(p)){const q=ut.get(d)||{date:d,habits:{},tack:null,foton:[]},{tack,...v}=h;ut.set(d,{...q,habits:{...q.habits,...v},tack:q.tack||tack||null})}
  return[...ut.values()].sort((a,b)=>a.date<b.date?-1:1)}
export const tomd=(ar,man)=>tomda.has(str(ar,man,1));
// Med ar och man (utloggad) töms månaden helt, annars syns de riktiga dagarna igen
export function slutaProva(ar,man){extra.clear();vaxer=null;if(ar)tomda.add(str(ar,man,1))}
// nu() ger månaden som visas, bygg() ritar om den, vaxten(v,m,dag) ger bild och namn
export function byggProva({nu,bygg,vaxten,demo}){const D=$('prova'),I=$('p-inne');let dag=1,sist=1,man='';
  const datum=()=>{const{ar,man}=nu();return str(ar,man,dag)};
  function rita(){const h=el('h2',{textContent:new Date(datum()+'T12:00').toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'})}),steg=(n,t,l)=>{const b=el('button',{type:'button',textContent:t,ariaLabel:l,disabled:dag+n<1||dag+n>sist});b.onclick=()=>{dag+=n;rita()};return b};
    const g=el('div',{id:'p-val'});VAL.forEach(([v,m,t],i)=>{const x=v==='tack'?{bild:vaxten('tack',1,dag).bild,namn:'En remsa'}:vaxten(v,m,dag),b=el('button',{type:'button',className:'val',innerHTML:x.bild});b.append(el('span',{},t,el('small',{textContent:v==='somn'&&m>=8?'En större mosstuva':x.namn})));b.setAttribute('aria-pressed',valda.has(i));
      b.onclick=()=>{if(!valda.delete(i)){VAL.forEach((q,k)=>q[0]===v&&valda.delete(k));valda.add(i)}g.querySelectorAll('button').forEach((q,k)=>q.setAttribute('aria-pressed',valda.has(k)));vax.disabled=!valda.size};g.append(b)});
    const knapp=(t,f,k='')=>{const b=el('button',{type:'button',className:'knapp '+k,textContent:t});b.onclick=f;return b};
    const vax=knapp('Låt det växa',()=>{const q={},d=datum();for(const i of valda){const[v,m]=VAL[i];q[v]=v==='tack'?TEXT:m}extra.set(d,q);vaxer={egna:new Set(Object.keys(q).map(v=>d+v)),alla:new Set()};D.close();bygg()},'fylld');vax.disabled=!valda.size;
    const allt=knapp('Fyll hela månaden på en gång',()=>{const{ar,man}=nu(),alla=new Set();for(const q of pahittadManad(ar,man)){extra.set(q.date,{...q.habits,...q.tack?{tack:q.tack}:{}});for(const v in q.habits)alla.add(q.date+v);if(q.tack)alla.add(q.date+'tack')}vaxer={egna:new Set(),alla};D.close();bygg()});
    I.replaceChildren(el('p',{className:'p-om',textContent:'Prova hur det växer. Inget sparas'+(demo()?'.':', och dina riktiga dagar rörs inte.')}),el('div',{className:'dagval'},steg(-1,'‹','Dagen före'),h,steg(1,'›','Dagen efter')),g,vax,allt,...provas()||demo()&&!tomd(nu().ar,nu().man)?[knapp(demo()?'Nollställ till tom trädgård':'Nollställ provet',()=>{const{ar,man}=nu();demo()?slutaProva(ar,man):slutaProva();D.close();bygg()})]:[],...demo()?[knapp('Logga in',()=>{D.close();document.dispatchEvent(new Event('loggain'))})]:[],knapp('Stäng',()=>D.close()))}
  const oppna=()=>{const{ar,man:m}=nu(),n=new Date(),k=ar+'-'+m;sist=ar===n.getFullYear()&&m===n.getMonth()+1?n.getDate():new Date(ar,m,0).getDate();if(man!==k)dag=sist;man=k;rita();D.showModal();D.scrollTop=0;oppnad=Date.now()};
  // Långt tryck på Skriv i dagen. Klicket som kommer när fingret lyfts ska varken öppna dagen eller träffa något i rutan.
  const B=$('logga');let t=0,start=null,oppnad=0,slappt=0;const av=()=>{clearTimeout(t);start=null};
  B.addEventListener('pointerdown',e=>{if(e.button)return;start={x:e.clientX,y:e.clientY};clearTimeout(t);t=setTimeout(()=>{start=null;slappt=0;oppna()},550)});
  addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>12)av()},{passive:true});for(const h of['pointerup','pointercancel'])addEventListener(h,()=>{av();if(oppnad&&!slappt)slappt=Date.now()},true);
  B.oncontextmenu=e=>e.preventDefault();addEventListener('click',e=>{if(oppnad&&D.open&&(!slappt||Date.now()-slappt<350)&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true);
  D.onclick=e=>{if(e.target===D)D.close()};D.addEventListener('close',()=>oppnad=0);document.addEventListener('prova',()=>{slappt=1;oppna()})}
