/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Läser en export från Apples Journal i webbläsaren. Bara de inlägg som väljs lämnar enheten, och platsfilerna (.json) öppnas aldrig.
import {lager} from './lager.js';
const BLOCK=/^(P|LI|DIV|BR|UL|OL|H\d)$/,TACK=/^\s*tacksam för\s*:?\s*$/i;
export function tolka(html){const d=new DOMParser().parseFromString(html,'text/html'),bilder=[];
  for(const g of d.querySelectorAll('.gridItem')){if(!/assetType_(livePhoto|photo)\b/.test(g.className))continue;const s=g.querySelector('img')?.getAttribute('src');if(s)bilder.push(decodeURIComponent(s.split('/').pop()))}
  const titel=(d.querySelector('.title')?.textContent||'').trim();d.querySelectorAll('.pageHeader,.assetGrid,.title,style,title,script').forEach(e=>e.remove());
  const rader=[''];(function ga(n){for(const c of n.childNodes){if(c.nodeType===3){rader[rader.length-1]+=c.data.replace(/\s+/g,' ');continue}if(c.nodeType!==1)continue;const b=BLOCK.test(c.nodeName);if(b)rader.push(c.nodeName==='LI'?'– ':'');ga(c);if(b)rader.push('')}})(d.body);
  const text=rader.map(r=>r.trim().replace(/^-\s+/,'– ')).filter(r=>r&&r!=='–'&&!TACK.test(r));if(titel&&!TACK.test(titel))text.unshift(titel);
  return{text:text.join('\n').slice(0,20000),bilder:[...new Set(bilder)]}}
export async function lasExport(filer){const html=[],bild=new Map();for(const f of filer){const n=f.name.normalize('NFC');if(/^\d{4}-\d\d-\d\d.*\.html$/i.test(n))html.push([n,f]);else if(/\.(heic|heif|jpe?g|png|webp)$/i.test(n))bild.set(n,f)}
  const dagar=new Map();let saknas=0;for(const[n,f]of html.sort((a,b)=>{const x=a[0].slice(0,-5),y=b[0].slice(0,-5);return x<y?-1:x>y?1:0})){const q=tolka(await f.text()),d=n.slice(0,10),g=dagar.get(d)||{date:d,text:'',bilder:[]};if(q.text)g.text+=(g.text?'\n\n':'')+q.text;
    for(const b of q.bilder){const fil=bild.get(b.normalize('NFC'));if(!fil)saknas++;else if(!g.bilder.includes(fil))g.bilder.push(fil)}dagar.set(d,g)}
  return{dagar:[...dagar.values()].filter(q=>q.text||q.bilder.length),saknas}}
export async function krymp(fil){let b;try{b=await createImageBitmap(fil)}catch{b=await new Promise((ok,nej)=>{const i=new Image(),u=URL.createObjectURL(fil);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{URL.revokeObjectURL(u);nej(Error('HEIC'))};i.src=u})}
  const W=b.naturalWidth||b.width,H=b.naturalHeight||b.height;let ut;for(const[m,q]of[[1280,.8],[1100,.7],[900,.6]]){const s=Math.min(1,m/Math.max(W,H)),c=document.createElement('canvas');c.width=Math.round(W*s);c.height=Math.round(H*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);ut=await new Promise(r=>c.toBlob(r,'image/jpeg',q));c.width=0;if(ut&&ut.size<9e5)break}
  b.close?.();if(!ut||ut.size>=9e5)throw Error('för stor');return ut}
// Samma inlägg två gånger ger samma resultat: bildernas id kommer från exporten och texten läggs bara till om den inte redan finns.
export async function plantera(valda,framsteg=()=>{}){let klara=0,fel=0;const n=valda.length;
  for(const q of valda){const ids=[];for(const f of q.bilder){const id=f.name.replace(/\.[^.]+$/,'').replace(/[^\w-]/g,'').slice(0,80);try{if(!lager.dag(q.date).foton.includes(id))await lager.sparaFoto(id,q.date,await krymp(f));ids.push(id)}catch(e){if(e.code)throw e;fel++}}
    const nu=lager.dag(q.date).tack,a={};if(q.text&&!nu?.includes(q.text))a.tack=nu?`${nu}\n\n${q.text}`:q.text;if(ids.length)a.foton=ids;if(Object.keys(a).length)await lager.satt(q.date,a);framsteg(++klara,n)}
  return{klara,fel}}
export function journalVy(m,{el,p,knapp,stang}){m.replaceChildren(el('h2',{textContent:'Hämta från Journal'}),p('Välj mappen AppleJournalEntries. Använd Safari, för andra webbläsare kan inte läsa iPhonens bilder.'));
  const info=el('p',{className:'fel',role:'status'}),lista=el('div',{id:'j-lista'}),mapp=el('input',{type:'file',id:'j-mapp',multiple:true}),filer=el('input',{type:'file',id:'j-filer',multiple:true});mapp.webkitdirectory=true;let alla=[];
  const tag=async e=>{const nya=[...e.target.files];if(!nya.length)return;alla=alla.concat(nya);e.target.value='';info.textContent='Läser...';try{visa(await lasExport(alla))}catch{info.textContent='Det gick inte att läsa filerna.'}};mapp.onchange=filer.onchange=tag;
  const rad=(i,t)=>el('div',{className:'filval'},el('label',{htmlFor:i.id,textContent:t}),i);m.append(rad(mapp,'Välj mappen'),rad(filer,'Eller filer: först allt i Entries, sedan allt i Resources'),info,lista);
  function visa({dagar,saknas}){lista.replaceChildren();if(!dagar.length){info.textContent='Hittade inga inlägg. Välj också filerna i Entries.';return}info.textContent=saknas?`${saknas} ${saknas===1?'bild':'bilder'} saknas i urvalet. Välj även mappen Resources, eller fortsätt utan dem.`:'';
    const rutor=dagar.map((q,i)=>{const r=el('input',{type:'checkbox',id:'j'+i,checked:true});r.onchange=rakna;lista.append(el('label',{htmlFor:'j'+i,className:'inlagg'},r,el('span',{},el('small',{textContent:new Date(q.date+'T12:00').toLocaleDateString('sv-SE',{day:'numeric',month:'long',year:'numeric'})+(q.bilder.length?` · ${q.bilder.length} ${q.bilder.length===1?'bild':'bilder'}`:'')}),q.text.replace(/^– /,'').split('\n')[0]||'Bara bilder')));return r});
    const vand=knapp('Avmarkera alla',()=>{const till=!rutor.some(r=>r.checked);rutor.forEach(r=>r.checked=till);rakna()}),go=knapp('',async()=>{const valda=dagar.filter((_,i)=>rutor[i].checked);[go,vand,...rutor].forEach(x=>x.disabled=true);info.textContent='';
      try{const r=await plantera(valda,(a,n)=>go.textContent=`Planterar... ${a} av ${n}`);info.textContent=r.fel?`${r.fel} bilder gick inte att läsa. Prova att köra importen i Safari, så fylls de på.`:'';go.textContent='Klart';if(!r.fel)setTimeout(stang,900)}catch(e){info.textContent='Avbröts. Kontrollera nätet och försök igen, inget blir dubbelt.';[go,vand,...rutor].forEach(x=>x.disabled=false);rakna()}},'fylld');
    function rakna(){const n=rutor.filter(r=>r.checked).length;go.textContent=n===1?'Plantera 1 dag':`Plantera ${n} dagar`;go.disabled=!n;vand.textContent=n?'Avmarkera alla':'Markera alla'}
    lista.prepend(vand);lista.append(el('div',{className:'planta'},go));rakna()}}
