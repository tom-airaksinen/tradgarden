/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Året i bilder: varje månad som en liten trädgård, för att hoppa dit. Vattnet till vänster, gruset i mitten och mossan till höger, som på riktigt.
import {slump} from './bas.js';
import {niva} from './dagar.js';
import {SASONG} from './sasong.js';
const MANAD=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'],hex=n=>'#'+n.toString(16).padStart(6,'0'),r=n=>n.toFixed(1);
const KRONA={b:'#efc6d4',l:'#55823a',h:'#cf6a2b',s:'#8d8c38',u:'#a3b25a'},HIMMEL={is:'#d3dce0',k:'#d6d8d4',b:'#dbe8ee',u:'#dbe8ee',l:'#cbe0eb',s:'#cfdfe6',h:'#dfe0dc'};
const g=(x,y,k,s)=>`<g transform="translate(${r(x)} ${r(y)}) scale(${k})">${s}</g>`,c=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
// Vad en vana blir i det lilla. Läget i sidled följer den riktiga trädgården.
const VAXT={
  traning:(s,q,n,i,t)=>g(20+t*42,32+i%3*2.2,.86,n>1?`<path d="M0 0V-9M0-6L-5-12M0-7L5-13M0-9V-16" stroke="#6d5140" stroke-width="1.8" fill="none"/>`+(q.kvar?c(-5,-12,2,KRONA.h)+c(4,-13,2.2,'#e09a45')+c(1,-16,1.8,'#e09a45'):q.korsbar==='k'?'':c(-4,-12,4.6,KRONA[q.korsbar])+c(4.5,-12.5,4.6,KRONA[q.korsbar])+c(0,-17,5,KRONA[q.korsbar])):`<path d="M-6 0Q-6-8 0-8T6 0Z" fill="${q.azalea?hex(q.azalea):q.bjork==='k'?'#76714a':q.bjork==='h'?'#a5552c':'#4a7535'}"/>`),
  situps:(s,q,n,i,t)=>g(12.5+s()*4,39+t*15,.8,`<path d="M-3 0L-5-10M0 0V-13M3 0L6-9" stroke="${q.strand[1]==='kaveldun'?'#8d8650':'#557f36'}" stroke-width="1.4" fill="none"/>`+(q.strand[2]?c(0,-13,2.6,hex(q.strand[2]))+c(6,-9.5,2.2,hex(q.strand[2])):'<path d="M0-13V-9" stroke="#5b3d28" stroke-width="2.8"/>')),
  flippa:(s,q,n,i,t)=>g(20+t*52,(t>.45?55:46+s()*8),n>1?.95:.72,`<path d="M0 0V-5" stroke="#5f7a3c" stroke-width="1.3"/>`+[[-2,-6],[2,-6],[0,-9]].map(p=>c(...p,2.2,hex(q.smatt[2]))).join('')),
  lasning:(s,q,n,i,t)=>g(74+t*9,34+i%3*2.5,.8,'<path d="M-3 0V-14M2 0V-19" stroke="#7f9a3f" stroke-width="2"/><path d="M2-14L8-16M-3-9L-8-11M2-9L7-10" stroke="#5f8a3c" stroke-width="1.8"/>'),
  somn:(s,q,n,i,t)=>g(80+s()*13,39+t*15,n>1?1.05:.8,'<path d="M-6 0Q-5-5 0-5T6 0Z" fill="#66802f"/><path d="M-3-2.6Q0-5 3-2.8" stroke="#93ab4c" fill="none"/>'),
  andas:(s,q,n,i)=>`<ellipse cx="${i%3?54.5:68}" cy="${i%3?47.5:41.3}" rx="${r((i%3?6:3.6)+i*.55)}" ry="${r((i%3?2.2:1.4)+i*.3)}" fill="none" stroke="#8f897a" stroke-width=".5"/>`,
  dopp:(s,q,n,i,t)=>g(2+s()*7,35+t*18,.85,q.nack?'<ellipse rx="4.5" ry="2" fill="#6f9e55"/>'+c(0,-1.6,1.7,'#fff'):q.is?'<path d="M-4 1L3-1.4 4.4 1.4-3 3z" fill="#16282e"/>':'<ellipse rx="4.5" ry="2" fill="none" stroke="#fff" stroke-width=".8"/>'),
  tack:(s,q,n,i)=>`<path d="M${r(24+i*7%22)} ${r(29.5+Math.sin(i)*.4)}v4.6" stroke="#fffdf5" stroke-width="1.5"/>`};
function mini(ar,m,dagar){const q=SASONG[m-1],s=slump(`mini${ar}-${m}`),l=[],nr={},b=`b${ar}-${m}`,sno=q.is?'#c9d8dc':'#8fb3bf';
  for(const d of dagar){for(const v in VAXT){const n=v==='tack'?+!!(d.tack||d.foton?.length):niva(v,d.habits[v]);if(n)l.push([v,n,nr[v]=(nr[v]??-1)+1])}}
  // Var tredje växt räcker i det lilla, utspridda så att de inte klumpar ihop sig
  const rita=v=>{const a=l.filter(q=>q[0]===v),k=v==='andas'||v==='tack'?2:3,u=a.filter((_,i)=>i%k===0);return u.map(([,n],i)=>VAXT[v](s,q,Math.max(n,...a.slice(i*k,i*k+k).map(q=>q[1])),i,(i*.618+.2)%1)).join('')};
  return`<svg viewBox="0 0 96 56" aria-hidden="true"><clipPath id="${b}"><path d="M0 0H96V56H0Z"/></clipPath><g clip-path="url(#${b})" stroke-linecap="round"><path d="M0 0H96V56H0Z" fill="${HIMMEL[q.is?'is':q.bjork]}"/><path d="M0 27Q24 22 50 25T96 23V56H0Z" fill="${hex(q.gras)}" opacity=".78"/><path d="M0 30H9Q14 38 11 46T13 56H0Z" fill="${sno}"/><path d="M80 25H96V56H78Q83 40 80 25Z" fill="#7d8f45"/>
<path d="M49 37H72L75 52H46Z" fill="#e9e4d8"/><path d="M48 34.5H73V37H48Z" fill="#6b5442"/><path d="M50 48q1-8 4-7t5 7z" fill="#77736a"/><path d="M66 41.5q2-3 4.5 0z" fill="#8a857a"/>${l.some(q=>q[0]==='tack')?'<path d="M21 29Q35 31 50 29" stroke="#b59a63" stroke-width=".7" fill="none"/>':''}${['dopp','traning','tack','lasning','somn','andas','situps','flippa'].map(rita).join('')}</g></svg>`}
// Nyast först, både år och månader. År där inget alls är antecknat hoppas över.
export function aret({ar,man},hamta,start){const n=new Date(),nu=n.getFullYear()*12+n.getMonth(),[sa,sm]=start.split('-').map(Number),forst=Math.min(sa*12+sm-1,ar*12+man-1),ut=[];
  for(let a=n.getFullYear();a*12+11>=forst;a--){let nagot=a===ar||a===n.getFullYear(),h='';for(let m=12;m>=1;m--){const i=a*12+m-1;if(i<forst||i>nu)continue;const d=hamta(a,m),tom=!d.length,vald=a===ar&&m===man;if(!tom)nagot=true;
      h+=`<button type="button" class="m${tom?' tom':''}" data-ar="${a}" data-man="${m}"${vald?' aria-current="true"':''} aria-label="${MANAD[m-1]} ${a}${tom?', inget antecknat':''}">${mini(a,m,d)}<span>${MANAD[m-1].slice(0,3)}</span></button>`}
    if(nagot)ut.push(`<section class="ar"><h3>${a}</h3><div>${h}</div></section>`)}
  return ut.join('')}
