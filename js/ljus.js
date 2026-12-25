/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Solbågen: dagens riktiga solbana. Dra solen för att se trädgården i annat ljus. Ligger kvar tills man stänger den.
import {sol} from './sol.js';
import {vader} from './vader.js';
const $=i=>document.getElementById(i),kl=n=>new Date(2026,0,1,0,n).toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'}),klam=x=>Math.min(1439,Math.max(0,x));
let dag='',B=null;
// Banan för den dag som visas: höjd per minut, upp, ner och hur länge det är ljust
function bana(d){const k=d.toDateString();if(k===dag)return B;dag=k;const h=Array.from({length:1440},(_,n)=>sol(new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,n)).hojd),upp=h.findIndex(v=>v>-.83),ner=h.findLastIndex(v=>v>-.83)+1;return B={h,upp,ner,max:Math.max(...h),min:Math.min(...h)}}
// nu(): visat klockslag, dagen(): dagen som visas, satt(minuter|null): ändra, null är nu
export function byggLjus({nu,dagen,satt,latsas,still}){const P=$('tid'),V=$('t-bage'),K=$('sol');let glid=0,pa=false;
  const minut=()=>{const d=nu();return d.getHours()*60+d.getMinutes()};
  const visa=()=>{K.classList.toggle('andrad',P.hidden&&latsas()!=null);$('sol-t').textContent=P.hidden&&latsas()!=null?kl(latsas()):'';K.setAttribute('aria-expanded',!P.hidden);if(P.hidden)return;
    const b=bana(dagen()),n=minut(),W=V.clientWidth,H=V.clientHeight,y0=H*.6,upp=H*(.32+.12*b.max/54),ned=H*(.08+.24*Math.abs(b.min)/54),x=q=>q/1439*W,y=q=>{const h=b.h[q];return h>0?y0-h/b.max*upp:y0-h/b.min*-ned},ljust=b.h[n]>-.83;
    let d='';for(let q=0;q<1440;q+=6)d+=`${q?'L':'M'}${x(q).toFixed(1)} ${y(q).toFixed(1)}`;d+=`L${W} ${y(1439).toFixed(1)}`;const i=new Date(),riktig=i.getHours()*60+i.getMinutes();
    V.innerHTML=`<rect width="${W}" height="${H}" fill="transparent"/><path d="M0 ${y0}H${W}" stroke="#f6f0df" stroke-opacity=".45"/><path d="${d}" fill="none" stroke="#f6f0df" stroke-opacity=".85" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M${x(riktig)} ${y0-5}v10" stroke="#f6f0df" stroke-width="2"/><circle cx="${x(n)}" cy="${y(n)}" r="21" fill="${ljust?'#ffd98a':'#f6f0df'}" fill-opacity=".22"/><circle cx="${x(n)}" cy="${y(n)}" r="11" fill="${ljust?'#ffe2a3':'#20261f'}" stroke="#f6f0df" stroke-width="2"/>`;
    const h=b.h[n],m=n<(b.upp+b.ner)/2,l=b.ner-b.upp,ord=h>-.83?(n<b.upp+45?'Soluppgång':n>b.ner-45?'Solnedgång':'Dag'):h>-6?(m?'Gryning':'Skymning'):'Natt';
    $('t-upp').textContent='Upp '+kl(b.upp);$('t-ner').textContent='Ner '+kl(b.ner);$('t-langd').textContent=`${Math.floor(l/60)} tim ${l%60} min ljust`;$('t-klocka').textContent=kl(n);$('t-ord').textContent=ord;
    $('t-nu').disabled=latsas()==null;V.setAttribute('aria-valuenow',n);V.setAttribute('aria-valuetext',`${kl(n)}, ${ord}`)};
  const oppna=p=>{P.hidden=!p;satt(latsas())},stopp=()=>cancelAnimationFrame(glid);
  K.onclick=()=>{$('kort').hidden=true;oppna(P.hidden)};$('t-stang').onclick=()=>{oppna(false);K.focus({preventScroll:true})};
  $('t-nu').onclick=()=>{stopp();const fran=minut(),i=new Date(),till=i.getHours()*60+i.getMinutes();if(still)return satt(null);const t0=performance.now(),steg=t=>{const k=Math.min(1,(t-t0)/900),e=k*k*(3-2*k);satt(k<1?Math.round(fran+(till-fran)*e):null);if(k<1)glid=requestAnimationFrame(steg)};glid=requestAnimationFrame(steg)};
  const dra=e=>{if(!pa)return;const r=V.getBoundingClientRect();satt(Math.round(klam((e.clientX-r.left)/r.width*1439)))};
  V.onpointerdown=e=>{if(e.button)return;stopp();pa=true;V.setPointerCapture(e.pointerId);dra(e)};V.onpointermove=dra;V.onpointerup=V.onpointercancel=()=>pa=false;
  V.onkeydown=e=>{const d={ArrowLeft:-10,ArrowDown:-10,ArrowRight:10,ArrowUp:10,PageUp:60,PageDown:-60}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();stopp();satt(klam(minut()+d))};
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!P.hidden&&!document.querySelector('dialog[open]'))oppna(false)});
  $('t-vader').onchange=e=>vader.satt(e.target.checked);addEventListener('resize',visa);
  return{visa,
    // Ett tryck utanför stänger. Svarar om det fanns något att stänga.
    stang(){if(P.hidden)return false;oppna(false);return true},nollstall(){stopp();pa=false;P.hidden=true;satt(null)}}}
