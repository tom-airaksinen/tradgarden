/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import {slump} from './bas.js';
// Flippa är 1 när man flippat och 2 när ett helt pass blev klart.
// En dag är {date, habits:{vana: mängd}, tack}. Saknas något betyder det bara att inget växte.
export const VANOR={
  traning:{namn:'Träning',niva:[20,45],enhet:'minuter'},
  situps:{namn:'Situps',niva:[1]},
  lasning:{namn:'Läsning',niva:[1]},
  flippa:{namn:'Flippa',niva:[1,2]},
  somn:{namn:'Sömn',niva:[7,8],enhet:'timmar'},
  andas:{namn:'Andas',niva:[1]},
  dopp:{namn:'Morgondopp',niva:[1]},
};
export const niva=(v,m)=>m==null?0:VANOR[v].niva.filter(n=>m>=n).length;
// Språkkoder till flaggor, uk-UA blir 🇺🇦. Samma undantag som i Flippa: all franska får franska flaggan.
export const flaggor=l=>[...new Set((l||[]).map(k=>/^fr\b/.test(k)?'FR':k==='sv'?'SE':k.split('-').slice(1).find(x=>/^[a-z]{2}$/i.test(x))?.toUpperCase()).filter(Boolean))].map(r=>String.fromCodePoint(...[...r].map(c=>127397+c.charCodeAt(0)))).join(' ');
// Alla texter är påhittade.
const TACK=['Kaffet på bryggan innan någon annan var vaken.','Att regnet slutade lagom till promenaden.','Ett långt samtal i telefon med en gammal vän.','Att vi skrattade så mycket vid middagen.','Ljuset över viken i morse.','En bok som jag inte ville skulle ta slut.','Att benen orkade hela vägen hem.','Nybakat bröd och ingen brådska.','Att någon frågade hur jag mådde och väntade på svaret.','En ledig förmiddag utan planer.','Koltrasten utanför fönstret.','Soppan som blev bättre än receptet.'];
const MAN=(ar,m)=>`${ar}-${String(m).padStart(2,'0')}`,TAL=['','en månad','två månader','tre månader','fyra månader','fem månader','sex månader','sju månader','åtta månader','nio månader','tio månader','elva månader'];
// Samma månad tidigare år går först. Finns inget sådant får tre, sex och nio månader gamla texter hänga med.
export function minnen(ar,m,start,s,hamta=pahittadManad){const ut=[],ta=(a,k,sedan)=>{if(MAN(a,k)<start)return;const l=hamta(a,k).filter(q=>q.tack||q.foton?.length);if(l.length)ut.push({...l[Math.floor(s()*l.length)],sedan})};
  for(let i=1;ar-i>=+start.slice(0,4);i++)ta(ar-i,m,i===1?'för ett år sedan':`för ${i} år sedan`);
  if(!ut.length)for(const n of[3,6,9]){const d=new Date(ar,m-1-n,1);ta(d.getFullYear(),d.getMonth()+1,`för ${TAL[n]} sedan`)}
  return ut}
export function pahittadManad(ar,m,idag=new Date(),start='0'){
  if(MAN(ar,m)<start)return[];
  const ut=[],n=new Date(ar,m,0).getDate();
  for(let d=1;d<=n;d++){
    if(new Date(ar,m-1,d)>idag)break;
    const s=slump(`${ar}-${m}-${d}`),h={},vinter=m<4||m>10;
    if(s()<.62)h.traning=Math.round(22+s()*s()*85);
    if(s()<.55)h.situps=1;
    if(s()<.5){s();h.lasning=1}
    {const f=s();if(f<.65)h.flippa=f<.3?2:1}
    if(s()<.9)h.somn=Math.round((6+s()*2.6)*10)/10;
    if(s()<.45)h.andas=1;
    if(s()<(vinter?.2:.4))h.dopp=1;
    const tack=s()<.42?TACK[Math.floor(s()*TACK.length)]:null;
    ut.push({date:`${ar}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`,habits:h,tack});
  }
  return ut;
}
