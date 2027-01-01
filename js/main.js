/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import * as T from 'three';
import {slump,brus,fbm,mix,steg} from './bas.js';
import {sol} from './sol.js';
import {stjarnor,tandStjarnor,blinka} from './stjarnor.js';
import {VANOR,niva,flaggor,pahittadManad,minnen} from './dagar.js';
import {lager} from './lager.js';
import {byggLogg,oppnaMeny,oppen,upptagen,startaNotiser} from './logg.js';
import {kant,iKanten} from './kant.js';
import {platsen,vaktaNytt} from './nytt.js';
import {bildrad} from './bilder.js';
import {byggVisning,blasForbi,ringgeo} from './liv.js';
import {byggLjus} from './ljus.js';
import {hamtaHalsa} from './halsa.js';
import {osedda,minnare} from './sett.js';
import {arstabron} from './arstabron.js';
import {byggDjur} from './djur.js';
import {hall as hallen} from './hall.js';
import {byggAsk} from './ask.js';
import {byggMinnen,oppnaMinnen} from './minnen.js';
import {fika,fikadags} from './fika.js';
import {byggProva,provas,taProv,medProv,slutaProva,tomd} from './prova.js';
import {radda,raddaFalt,dubbeltryck,forstorad} from './tryck.js';radda();raddaFalt();dubbeltryck();
import {byggOversikt,vaxten} from './oversikt.js';
import {SASONG} from './sasong.js';
import * as M from './mark.js';
import {Vaxter,vind} from './vaxter.js';
import {ljud} from './ljud.js';
import {vader,vadra,visaVader,nederbord,fall} from './vader.js';
const $=i=>document.getElementById(i),url=new URLSearchParams(location.search),MANAD=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
const mobil=matchMedia('(pointer:coarse)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HORN=[['Bryggan',-11.8],['Lunden',-3.6],['Stenarna',9.9],['Mossan',15.8+M.DX]],HORNZ=[-3.6,-4.2,-2.1,-3.4];
const R=new T.WebGLRenderer({canvas:$('scen'),antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;
R.setPixelRatio(Math.min(devicePixelRatio,mobil?2:1.75));
const S=new T.Scene(),K=new T.PerspectiveCamera(45,1,.1,260);S.fog=new T.FogExp2(0xffffff,.012);
const hemi=new T.HemisphereLight(0xffffff,0x556040,1),ljus=new T.DirectionalLight(0xffffff,3);ljus.castShadow=true;ljus.shadow.mapSize.setScalar(mobil?2048:4096);
Object.assign(ljus.shadow.camera,{left:-24,right:24,top:15,bottom:-15,near:1,far:110});ljus.shadow.bias=-.0004;ljus.shadow.normalBias=.035;S.add(hemi,ljus,ljus.target);ljus.target.position.set(5.5,0,-4);
const lampa=new T.PointLight(0xffb060,0,7,1.6);lampa.position.set(-2.9,1.05,-2.6);S.add(lampa);
const himmel=new T.Mesh(new T.SphereGeometry(200,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},g:{value:new T.Color()},s:{value:new T.Vector3()}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 v;uniform vec3 a,b,g,s;void main(){float h=pow(clamp(v.y,0.,1.),.5);vec3 c=mix(b,a,h);float d=max(dot(normalize(v),normalize(s)),0.);c+=g*(pow(d,5.)*.35+pow(d,60.)*.5);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));S.add(himmel,stjarnor);const ask=byggAsk();S.add(ask);

// 31 fasta platser per vana: dag 14 står alltid på plats 14, även om en tidigare dag fylls i efteråt.
function platser(fro,fn,min){const s=slump(fro),ut=[];while(ut.length<31){let bast=null,bd=-1;for(let i=0;i<40;i++){const p=fn(s);if(!p)continue;let d=9;for(const q of ut)d=Math.min(d,Math.hypot(p.x-q.x,p.z-q.z));if(d>bd){bd=d;bast=p}if(d>min*2)break}ut.push(bast)}return ut}
const ledig=p=>M.STIG.every(q=>Math.hypot(p.x-q[0],p.z-q[1])>.62)&&[[-5.9,-4.6,.8],[-1.2,-6.4,.8],[-2.9,-2.6,.6]].every(q=>Math.hypot(p.x-q[0],p.z-q[1])>q[2])?p:null;
const pTrad=platser('trad',s=>ledig({x:mix(-7,1.4,s()),z:mix(-10.3,-5.4,s())}),1),pBusk=platser('busk',s=>ledig({x:mix(-6.7,.9,s()),z:mix(-5.8,-.6,s())}),.8);
// Prydnadsapeln: läge och höjd. Dagarnas träd och buskar som stod för nära har flyttats rakt ut från stammen, alla andra står kvar.
const APEL=[-3.5,-4.9,3.3];for(const[l,r]of[[pTrad,1.35],[pBusk,.6]])for(const q of l){const x=q.x-APEL[0],z=q.z-APEL[1],d=Math.hypot(x,z)||1;if(d<r){q.x=APEL[0]+x/d*r;q.z=APEL[1]+z/d*r}}
const pBambu=platser('bambu',s=>({x:mix(M.GRUS.x1+.75,M.GRUS.x1+2.5,s()),z:mix(-.8,1.35,s())}),.24),pMoss=platser('moss',s=>{const p={x:M.DX+mix(13.6,22,s()),z:mix(-9.5,1.8,s())};return M.damm(p.x,p.z)>.35?p:null},.9);
const pStrand=platser('strand',s=>{const z=mix(-9,1.2,s());return Math.abs(z-M.BRYGGA.z)<1.1?null:{x:M.strandX(z)-.35+s()*.6,z}},.25);
// Bryggan och klippan skymmer en stor del av stranden. Det som hamnat där flyttas närmare verandan, dit där det är som glesast.
{const s=slump('strand fram'),syns=z=>z>-2.05||z>-5.6&&z<-5.1;pStrand.forEach((q,i)=>{if(syns(q.z))return;let bast=q,bd=-1;for(let k=0;k<90;k++){const z=mix(-2.05,1.2,s()),p={x:M.strandX(z)-.95+s()*1.2,z};let d=9;pStrand.forEach((w,j)=>{if(j!==i&&syns(w.z))d=Math.min(d,Math.hypot(p.x-w.x,p.z-w.z))});if(d>bd){bd=d;bast=p}}pStrand[i]=bast})}
// Vassen vandrar ut från land: den första står i strandkanten, nästa tätt intill, och beståndet växer längs kanten och utåt. Platsen följer ordningen i månaden, inte datumet.
const pVass=(()=>{const s=slump('vass'),l=[];for(let u=-.08;u<1.5;u+=.25)for(let z=-1.95;z<1.05;z+=.27){const q={z:z+(s()-.5)*.17+(Math.round(u/.25)%2)*.13,u:u+(s()-.5)*.14};q.x=M.strandX(q.z)+.2-q.u;q.v=Math.max(0,q.u)+Math.min(Math.abs(q.z+1.15),Math.abs(q.z-.3)+.22)*.62+s()*.16;l.push(q)}return l.sort((a,b)=>a.v-b.v).slice(0,31)})();
const pSmatt=platser('smatt',s=>{const i=Math.floor(s()*M.STIG.length),q=M.STIG[i],a=s()*6.3,r=.42+s()*.2,p={x:q[0]+Math.cos(a)*r,z:q[1]+Math.sin(a)*r};return M.STIG.every(k=>Math.hypot(p.x-k[0],p.z-k[1])>.38)?p:null},.2);
const pDopp=platser('dopp',s=>{const x=mix(-16,-9.9,s()),z=mix(-1.6,1.4,s());return{x,z:z-(x+9.9)*.12}},.7);
const utanDopp=q=>Math.hypot(q.x+13.2,q.z+5.7)>2;pDopp.forEach(q=>{if(!utanDopp(q))q.z+=1.6});
// Det som hamnat så nära verandan att golvet skymmer det, eller bakom bryggan, flyttas längre in, dit där det är som glesast
{const s=slump('smatt in'),NARA=1.6,under=q=>q.x<-7.5&&q.z<-2.4,inne=M.STIG.filter(q=>q[1]<1.2);pSmatt.forEach((q,i)=>{if(q.z<=NARA&&!under(q))return;let bast=q,bd=-1;for(let k=0;k<60;k++){const v=inne[Math.floor(s()*inne.length)],a=s()*6.3,r=.42+s()*.2,p={x:v[0]+Math.cos(a)*r,z:v[1]+Math.sin(a)*r};if(p.z>NARA||under(p)||M.STIG.some(w=>Math.hypot(p.x-w[0],p.z-w[1])<.38))continue;let d=9;pSmatt.forEach((w,j)=>{if(j!==i&&w.z<=NARA)d=Math.min(d,Math.hypot(p.x-w.x,p.z-w.z))});if(d>bd){bd=d;bast=p}}pSmatt[i]=bast});for(const q of pDopp)q.z=Math.min(q.z,1.5)}
const REP={x0:-1.9,x1:1.9,z:.9,y:1.42};

const DEMOSTART=url.get('start')||'2026-01',manStr=(a,m)=>`${a}-${String(m).padStart(2,'0')}`;
const demo=()=>lager.lage==='demo',start=()=>demo()?DEMOSTART:lager.forsta()||manStr(new Date().getFullYear(),new Date().getMonth()+1),hamta=(a,m)=>medProv(demo()?tomd(a,m)?[]:pahittadManad(a,m,new Date(),DEMOSTART):lager.manad(a,m),a,m);
const hamtaDemo=(a,m)=>pahittadManad(a,m,new Date());
let sign='';// Bara det som syns: månadens dagar, och texterna från andra månader som kan komma tillbaka som minnen
const signatur=()=>JSON.stringify([lager.lage,ar,man,start(),demo()?0:[lager.manad(ar,man),lager.alla().filter(q=>q.tack||q.foton.length).map(q=>[q.date,q.tack,q.foton])]]);
let rot=null,val=[],ar,man,gron=null;const djur=byggDjur({S,still,snabbt:url.has('djur')});
let latsas=null; // påhittat klockslag i minuter, se ljus.js
const nu=()=>{const d=new Date();if(latsas!=null)d.setHours(0,latsas,0,0);else if(url.get('t')){const[h,m]=url.get('t').split(':');d.setHours(h,m)}return d};
function rensa(o){o.traverse(q=>{if(q.userData.behall)return;q.geometry?.dispose();for(const m of[q.material].flat())if(m){m.map?.dispose();m.bumpMap?.dispose();m.emissiveMap?.dispose();m.dispose()}})}
function remsa(text,gammal,x,i){const G=new T.Group(),s=slump('r'+i+gammal),m=new T.MeshLambertMaterial({color:gammal?0xd9bd84:0xfbf7ea,side:T.DoubleSide});
  const g=new T.PlaneGeometry(.075,.36,1,8),p=g.attributes.position,b=(s()-.5)*.09;for(let k=0;k<p.count;k++){const y=p.getY(k);p.setZ(k,Math.sin((y+.18)*7)*b)}g.computeVertexNormals();
  const a=new T.Mesh(g,m);a.position.y=-.2;const kn=new T.Mesh(new T.BoxGeometry(.05,.045,.045),m);G.add(a,kn);G.traverse(o=>o.castShadow=true);
  const t=(x-REP.x0)/(REP.x1-REP.x0);G.position.set(x,REP.y-.16*4*t*(1-t),REP.z);G.rotation.set(0,(s()-.5)*.7,(s()-.5)*.12);G.userData.fas=s()*6;return G}
const remsor=[],ringar=[];
// Det nya, som dag+vana. Det byggs för sig och växer upp när dimman lättat. egna är det man just skrev in, resten har kommit från Hälsa, Flippa eller en annan enhet.
// rort: man har rört något sedan appen öppnades. Då flyttas inte vyn, utan turen vilar bakom en knapp (vilar). vantaHamt: i starten väntar allt nytt på hämtningen, så att det blir en enda tur.
let egna=new Set(),nya=egna,visning=null,sedd=null,rort=false,vantaHamt=true,vilar=false,avbryts=false,nyheten='',tittar=false;const TUR=6;
// Raden under månaden: tittar efter nytt, visar det nya, eller väntar på ett tryck
const lapp=()=>{const b=$('nytt'),tur=visning&&nyheten&&!vantaHamt,prov=provas(),t=visning&&vilar?nyheten:prov?'Bara på prov':tur?nyheten:tittar?'Tittar efter nytt ...':'';b.hidden=!t;b.classList.toggle('vilar',!!(prov||visning&&vilar));b.tabIndex=prov||vilar?0:-1;if(b.dataset.t!==t+vilar){b.dataset.t=t+vilar;b.textContent=t;if(prov||visning&&vilar)b.append(Object.assign(document.createElement('b'),{textContent:prov?'Nollställ':'Visa'}))}};
const uppraknat=l=>l.length>1?l.slice(0,-1).join(', ')+' och '+l.at(-1):l[0]||'';const steget=()=>{const b=M.BRYGGA;return{x:b.x+b.dx*5.375+b.dz*1.6,z:b.z+b.dz*5.375-b.dx*1.6}};
const nyheter=fore=>{const F=new Map(fore.map(q=>[q.date,q])),ut=new Set();for(const q of lager.alla()){const f=F.get(q.date);for(const v in VANOR)if(niva(v,q.habits[v])>niva(v,f?.habits[v]))ut.add(q.date+v);if((q.tack||q.foton.length)&&(q.tack!==(f?.tack??null)||q.foton.length>(f?.foton.length||0)))ut.add(q.date+'tack')}return ut};
let byggen=0,mossan=[]; // hur långt varje natts mossa har vuxit
// Byter man månad växer allt i den upp på nytt. Byggs den om strax efteråt, när något hämtats, får det börja om, men sedan står det.
let spela=null;
// Månadens namn byts direkt. Trädgården sveps in i dimma och byggs när man slutat bläddra, så att man kan hoppa förbi månader.
let bytT=0,vantarBygge=false,latt=0,hall=0;
function rubrik(){$('manad').textContent=`${MANAD[man-1]} ${ar}`;const n=new Date();$('forra').disabled=manStr(ar,man)<=start();$('nasta').disabled=ar===n.getFullYear()&&man===n.getMonth()+1}
function bytTill(a,m){if(rot&&(a!==ar||m!==man)){spela={m:manStr(a,m),till:Infinity};vantaHamt=false}hall=Math.sign(a*12+m-ar*12-man)||hall;[ar,man]=[a,m];vantarBygge=true;rubrik();$('kort').hidden=true;clearTimeout(bytT);if($('oversikt').open)return; // i översikten räcker det att bygga när man stänger
  const h=document.documentElement;h.style.setProperty('--dimma','#'+S.fog.color.clone().multiplyScalar(.7).getHexString());h.classList.add('bygger');if(hall&&!still)blasForbi(man,hall);hall=0;bytT=setTimeout(bygg,mobil?430:280)} // telefonen hinner då se ett andra tryck innan bygget tar all kraft
const fardig=()=>{if(vantarBygge)bygg()};
function bygg(){byggen++;clearTimeout(bytT);vantarBygge=false;latt=3;
  if(rot){S.remove(rot);rensa(rot)}rot=new T.Group();val=[];remsor.length=ringar.length=0;sign=signatur();lagesrad();$('kort').hidden=true;
  const sas=SASONG[man-1],dagar=hamta(ar,man),START=start(),X=new Vaxter(),vinter=man<4||man>9;X.hojd=M.hojd;
  const d=dagar.map(q=>({...q,n:+q.date.slice(8)})),nm=(q,v)=>niva(v,q.habits[v]);
  const vx=[],saker=[],hogar=new Map();const prov=taProv(),riktiga=lager.manad(ar,man);sedd=provas()?()=>{}:minnare(manStr(ar,man),riktiga);if(prov)egna=prov.egna;
  // Under ett prov väntar det riktiga nya tills provet är nollställt
  const fram=prov?prov.alla:provas()?new Set():osedda(riktiga);for(const k of egna)fram.delete(k);
  const om=new Set();if(spela?.m===manStr(ar,man)&&performance.now()<spela.till&&!egna.size){spela.till=Math.min(spela.till,performance.now()+6000);for(const q of dagar){for(const v in VANOR)if(niva(v,q.habits[v]))om.add(q.date+v);if(q.tack||q.foton?.length)om.add(q.date+'tack')}for(const k of fram)om.delete(k)}else spela=null;nya=new Set([...egna,...fram,...om]);
  // Kommer det mycket på en gång växer allt samtidigt, hopslaget i några få högar så att telefonen orkar
  const mycket=fram.size>TUR||!!prov?.alla.size,turen=!mycket&&!still,tur=(q,v)=>egna.has(q.date+v)||turen&&!om.has(q.date+v);
  const eget=(q,v,x,y,z)=>{const k=q.date+v;if(!nya.has(k))return X;const hog=om.has(k)||mycket&&!egna.has(k),plats=Math.floor(x/4);if(hog&&hogar.has(plats))return hogar.get(plats);const N=new Vaxter();N.hojd=M.hojd;if(hog)hogar.set(plats,N);vx.push(hog?{N,v,x:plats*4+2,y:0,z:0,hog}:{N,v,x,y,z,tur:tur(q,v)});return N};
  const pa=(q,v,x,y,z)=>val.push({p:new T.Vector3(x,y,z),dag:q.date,v,m:q.habits[v],sprak:v==='flippa'?q.sprak:null,text:q.text,foton:q.foton,gammal:q.gammal});
  // Det som alltid står
  const lage=a=>sas.kvar?'n':sas[a];
  const S1=(x,z,h,a,l,n,f)=>X.trad(x,M.hojd(x,z),z,h,a,l,n,f);
  const gamla=S1(-5.9,-4.6,4.7,'korsbar',lage('korsbar'),sas.korsbar==='b'?6800:4200,'gamla korsbaret'),gamla2=S1(-1.2,-6.4,4.1,'lonn',lage('lonn'),3300,'gamla lonnen');
  S1(8,-7.6,4.9,'korsbar',lage('korsbar'),5200,'bakom muren');X.hang(8,2.05,-7.55,lage('korsbar'),'over muren');rot.add(kant(X,M.hojd,sas,vinter));S1(13.4,-8.3,4.3,'lonn',lage('lonn'),2400,'lonn bakom muren');S1(15.4+M.DX,-6.9,4.4,'lonn',lage('lonn'),3300,'mosslonnen');S1(1.2,-7.7,2.7,'plommon',man===4?'b':lage('korsbar'),1500,'plommon');
  const apel=X.apel(...APEL,M.hojd,man);
  X.tall(1.5,M.hojd(1.5,-9.6),-9.6,4.6,'tall ett');X.tall(16.8,0,-7.9,4.6,'tall tva');X.tall(4.2,0,-8.6,4.2,'tall tre');X.tall(21.6+M.DX,M.hojd(21.6+M.DX,-4.4),-4.4,2.5,'dammtall');X.tall(-7.1,M.hojd(-7.1,-7.6),-7.6,2.7,'strandtall');
  // Skogen bakom
  const s=slump('skog'),f=new T.Color();
  for(const[x,z,h]of[[14.7,-8.9,14],[16.9,-8.4,14],[20.9,-6.9,14],[22.2,-.6,13],[13.9,-2.9,13]])X.stam(x+M.DX,M.hojd(x+M.DX,z),z,h,'stam'+x);
  for(let i=0;i<66;i++){const x=-7.5+i*.62+s()*.5,z=-12.6-s()*5,h=(5+s()*3.2)*(.75+.35*fbm(x*.25,3));i%5<3?X.furu(x,0,z,h,'f'+i):X.bjork(x,0,z,h*.92,lage('bjork'),'b'+i)}
  // Sly och buskar under träden
  for(let i=0;i<73;i++){const x=-7+i*.56+s()*.4,z=-11.4-s()*2.2,r=.7+s()*.8,gron=i%3===0;for(let k=0;k<(sas.bjork==='k'&&!gron?26:85);k++){const a=s()*6.3,u=s(),v=new T.Vector3(Math.cos(a)*r*Math.sqrt(1-u*u),u*r*1.25,Math.sin(a)*r*Math.sqrt(1-u*u));
    gron?f.setHSL(.29,.28,.1+s()*.1):sas.bjork==='h'||sas.bjork==='s'&&s()<.16?f.setHSL(.06+s()*.08,.55,.25+s()*.17):sas.kvar&&i%4===1&&k%5<3?f.setHSL(.03+s()*.09,.7,.3+s()*.16):sas.bjork==='k'?f.setHSL(.08,.25,.18+s()*.08):f.setHSL(.24+s()*.05,.4,.17+s()*.14);X.l('lov',new T.Vector3(x+v.x,v.y,z+v.z),v.clone().normalize().add(new T.Vector3(0,.4,.3)),.3,f)}}
  // Brynet öster om mossan: riktiga träd och sly innan skogen blir en kuliss. Glesast närmast dammen.
  {const s=slump('brynet');for(let i=0;i<19;i++){const x=28.8+(i%4)*1.55+s()*.9,z=-11.6+i*.74+s()*.8,y=M.hojd(x,z)-.05,h=(5+s()*3)*(.8+.05*(i%4));i%5===1||i%5===3?X.bjork(x,y,z,h*.92,lage('bjork'),'bryn'+i):X.furu(x,y,z,h,'bryn'+i)}
    S1(28.3,-7.6,3.6,'lonn',lage('lonn'),1700,'brynlonn');S1(29.3,-1.1,3.1,'lonn',lage('lonn'),1300,'brynlonn tva');X.tall(28.6,M.hojd(28.6,1.7),1.7,2.3,'bryntall');
    const f=new T.Color();for(let i=0;i<30;i++){const x=28.8+s()*5.4,z=-12+s()*11.5,r=.5+s()*.75,y=M.hojd(x,z),gron=i%3===0;for(let k=0;k<(sas.bjork==='k'&&!gron?24:62);k++){const a=s()*6.3,u=s(),v=new T.Vector3(Math.cos(a)*r*Math.sqrt(1-u*u),u*r*1.2,Math.sin(a)*r*Math.sqrt(1-u*u));
      gron?f.setHSL(.29,.28,.1+s()*.1):sas.bjork==='h'||sas.bjork==='s'&&s()<.16?f.setHSL(.06+s()*.08,.55,.25+s()*.17):sas.kvar&&i%4===1&&k%5<3?f.setHSL(.03+s()*.09,.7,.3+s()*.16):sas.bjork==='k'?f.setHSL(.08,.25,.18+s()*.08):f.setHSL(.24+s()*.05,.4,.17+s()*.14);X.l('lov',new T.Vector3(x+v.x,y+v.y,z+v.z),v.clone().normalize().add(new T.Vector3(0,.4,.3)),.3,f)}}}
  if(sas.lov)for(let i=0;i<820*sas.lov;i++){const x=mix(-7,26,s()),z=mix(-10,1.5,s());if(x>M.GRUS.x0&&x<M.GRUS.x1&&z>M.GRUS.z0&&s()<.96)continue;f.setHSL(.015+s()*.09,.65,man===10?.38:.27);X.l('lonn',new T.Vector3(x,Math.max(-.095,M.hojd(x,z)+.03),z),new T.Vector3((s()-.5)*.4,1,(s()-.5)*.4),.15,f,1)}
  { // Gräs, tätt nära stigen och glesare bort
    const g=new T.Color(sas.gras);for(let i=0;i<(mobil?21000:44000);i++){const x=mix(-8,17.6,s()),z=mix(2.6,-9.8,Math.pow(s(),1.25));if((x>M.GRUS.x0-.12&&z<M.GRUS.z1+.86&&z>M.GRUS.z0-.75)||M.STIG.some(q=>Math.hypot(x-q[0],z-q[1])<.4)||x<M.strandX(z)+.35||iKanten(x,z)||fbm(x*1.2+9,z*1.2)<.27)continue;f.copy(g).offsetHSL((s()-.5)*.03,.04,(s()-.4)*.13);X.langblad(x,M.hojd(x,z)-.01,z,.03+s()*.065,.005,.04*s(),s()*6.3,f)}}
  // Dagarna
  const ring=[0,0,0,0,0],natter=[],vaten=[];mossan=[];
  let vass=0;for(const q of d){const i=q.n-1;let n;
    if(n=nm(q,'traning')){if(n===2){const p=pTrad[i],y=M.hojd(p.x,p.z),h=1.7+slump(q.date)()*.8,a=['korsbar','lonn','tall'][q.n%3],X=eget(q,'traning',p.x,y,p.z);a==='tall'?X.tall(p.x,y,p.z,h,'t'+q.date):X.trad(p.x,y,p.z,h,a,lage(a),a==='korsbar'?620:480,'t'+q.date);pa(q,'traning',p.x,y+h*.6,p.z)}
      else{const p=pBusk[i],y=M.hojd(p.x,p.z);eget(q,'traning',p.x,y-.03,p.z).buske(p.x,y-.03,p.z,.3+slump(q.date)()*.13,sas,man,'b'+q.date);pa(q,'traning',p.x,y+.2,p.z)}}
    if(nm(q,'lasning')){const p=pBambu[i];eget(q,'lasning',p.x,M.hojd(p.x,p.z),p.z).bambu(p.x,M.hojd(p.x,p.z),p.z,'s'+q.date);pa(q,'lasning',p.x,1.6,p.z)}
    if(nm(q,'situps')){const p=sas.strand[1]==='kaveldun'?pVass[vass++]:pStrand[i],y=Math.max(-.13,M.hojd(p.x,p.z));eget(q,'situps',p.x,y,p.z).strand(p.x,y,p.z,sas.strand,false,'l'+q.date,vinter);pa(q,'situps',p.x,y+.4,p.z)}
    if(n=nm(q,'flippa')){const p=pSmatt[i],y=M.hojd(p.x,p.z),X=eget(q,'flippa',p.x,y,p.z);X.smatt(p.x,y,p.z,sas.smatt,false,'f'+q.date);// Ett helt pass blir en tuva
      if(n===2)for(let k=0;k<3;k++){const a=k*2.1+q.n,x=p.x+Math.cos(a)*.15,z=p.z+Math.sin(a)*.15;X.smatt(x,M.hojd(x,z),z,sas.smatt,false,'f'+k+q.date)}pa(q,'flippa',p.x,y+.1,p.z)}
    if(n=nm(q,'somn')){const p=pMoss[i];{const X1=eget(q,'somn',p.x,M.hojd(p.x,p.z),p.z);const ny=X1===X?null:natter.length;natter.push({...p,r:n===2?2:1.3,X:X1===X?null:X1,ny});/* själva mossan i marken: i en tur växer den med sina strån, annars för sig */if(ny!=null){const moss=t=>{mossan[ny]=t},e=vx.at(-1);if(e.N===X1&&!e.hog)e.med=moss;else saker.push({v:'somn',x:p.x,z:p.z,moss})}}pa(q,'somn',p.x,M.hojd(p.x,p.z)+.1,p.z)}
    if(nm(q,'andas')){const g=q.n%5;ring[g]+=2;const a=M.MOSSA[g];/* två ringar per gång */if(nya.has(q.date+'andas'))saker.push({v:'andas',tur:tur(q,'andas'),x:a.x,z:a.z,a:a.a+.088*ring[g]+.05,b:a.b+.088*ring[g]+.05});pa(q,'andas',a.x-.5+(q.n%4)*.35,.05,a.z+a.b+.088*ring[g]);val.at(-1).grupp=g}
    if(nm(q,'dopp')){const p=pDopp[i];vaten.push(p);if(sas.nack)eget(q,'dopp',p.x,-.1,p.z).nackros(p.x,-.1,p.z,'d'+q.date);if(nya.has(q.date+'dopp')){const k=saker.find(k=>k.v==='dopp');if(k)k.tur||=tur(q,'dopp');else saker.push({v:'dopp',tur:tur(q,'dopp'),...steget(),is:sas.is})}pa(q,'dopp',p.x,-.1,p.z)}
  }
  {const g=new T.Color();for(let i=0;i<(mobil?12000:30000);i++){const x=M.DX+mix(12.9,23,s()),z=mix(-9,2.4,s());if(M.strandkant(x,z)<.3)continue;let t=.18,X0=X;for(const q of natter){const d=Math.hypot(x-q.x,z-q.z);t+=steg(q.r,q.r*.25,d)*1.1;if(q.X&&d<q.r*.8)X0=q.X}const n=fbm(x*1.7+30,z*1.7+30),tat=t*.75+n*.45-.05>.56;if(!tat&&s()<.6)continue;
    f.setHSL(.19+s()*.06,.42,(tat?.06:.04)+s()*.06);X0.langblad(x,M.hojd(x,z)+(tat?.07+.1*brus(x*2.6,z*2.6):0),z,.018+s()*.025,.005,.02*s(),s()*6.3,f)}}
  const mk=M.mark(sas,natter);mossan=mk.userData.vaxt;rot.add(mk,M.grus(ring),M.brygga(),M.bro(),hallen(X,vinter),M.stig(),X.bygg());rot.add(rot.userData.golv=M.veranda(),rot.userData.runt=M.omgivning(sas,man),rot.userData.fika=fika());
  for(const q of vx){const g=new T.Group(),i=q.N.bygg();i.position.set(-q.x,-q.y,-q.z);g.position.set(q.x,q.y,q.z);g.add(i);rot.add(g);saker.push({v:q.v,x:q.x,y:q.y,z:q.z,g,tur:q.tur,hog:q.hog,med:q.med})}
  const v=M.vatten(sas,mobil);rot.add(v);rot.userData.vatten=v.material.uniforms?.time?v:null;
  const ly=M.lykta();ly.position.set(-2.9,M.hojd(-2.9,-2.6),-2.6);rot.add(ly);rot.userData.glas=ly.userData.glas;
  if(sas.is){ // Handsågad vak vid stegen: fyra sneda hörn och lätt ojämna kanter. Blir lite större för varje dopp.
    const b=M.BRYGGA,sv=slump('vak'),bx=.85+.02*vaten.length,by=.72+.015*vaten.length,H=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[u*bx+(sv()-.5)*.24,v*by+(v>0?(sv()-.5)*.26:0)]),kant=[];
    for(let k=0;k<4;k++){const A=H[k],B=H[(k+1)%4];for(let t=0;t<9;t++){const r=t?(sv()-.5)*.035:0;kant.push([mix(A[0],B[0],t/9)+r,mix(A[1],B[1],t/9)+r])}}
    const varld=sk=>kant.map(([u,v])=>{const a=5.375+u*sk,c=1.25+by+v*sk;return[b.x+b.dx*a+b.dz*c,b.z+b.dz*a-b.dx*c]});for(const q of saker)if(q.v==='dopp')q.vak=varld(1);
    const yta=(sk,y,mat)=>{const sh=new T.Shape(varld(sk).map(([x,z])=>new T.Vector2(x,-z))),m=new T.Mesh(new T.ShapeGeometry(sh),mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;rot.add(m)};
    yta(1.09,-.11,new T.MeshStandardMaterial({color:0xe9f2f4,roughness:.7}));yta(1,-.1,new T.MeshStandardMaterial({color:0x0d1d22,roughness:.1,userData:{tork:1}}))}
  else{const RINGG=ringgeo();for(const p of vaten)for(let k=0;k<3;k++){const m=new T.Mesh(RINGG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.2,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(p.x,-.105,p.z);m.scale.setScalar(.25+k*.26);m.userData.k=k/3+p.x;ringar.push(m);rot.add(m)}}
  {const sh=new T.Shape();sh.moveTo(-7,-1);for(let x=-7;x<=42;x+=.2)sh.lineTo(x,(1.3+1.6*fbm(x*.8+40,4))*(sas.bjork==='k'?.7:1)*steg(-7,-4,x));sh.lineTo(42,-1);const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshLambertMaterial({color:man>10||man<4?0x2c3024:0x24341e}));m.position.z=-18.5;rot.add(m);rot.userData.kuliss=m}
  {const st=M.stad();rot.add(st);rot.userData.stad=st.userData.tand;const bron=arstabron(man);rot.add(bron);rot.userData.bron=bron.userData.tand;rot.userData.bro=bron.userData}
  // Andra stranden av viken
  {const sh=new T.Shape();sh.moveTo(-150,-2);for(let x=-150;x<=60;x+=.25)sh.lineTo(x,2+5.5*fbm(x*.035+30,2)+1.1*fbm(x*.55+90,7)+.9*fbm(x*1.7+190,9));sh.lineTo(60,-2);const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshLambertMaterial({color:man>10||man<4?0x3d4238:0x3c5232}));m.position.z=-72;rot.add(m)}
  // Tacksamhet: remsor på ett rep, och minnen från samma månad tidigare år
  const st=new T.MeshStandardMaterial({color:0x9a8d52,roughness:.8});for(const x of[REP.x0,REP.x1]){const m=new T.Mesh(new T.CylinderGeometry(.03,.034,1.75,9),st);m.position.set(x,.72,REP.z);m.castShadow=true;rot.add(m)}
  const kv=new T.QuadraticBezierCurve3(new T.Vector3(REP.x0,REP.y,REP.z),new T.Vector3(0,REP.y-.32,REP.z),new T.Vector3(REP.x1,REP.y,REP.z));rot.add(new T.Mesh(new T.TubeGeometry(kv,40,.009,6),new T.MeshStandardMaterial({color:0xb59a63,roughness:1})));
  const repX=n=>mix(REP.x0+.13,REP.x1-.13,(n-.5)/31);
  for(const q of d)if(q.tack||q.foton?.length){const r=remsa(q.tack,0,repX(q.n),q.date);rot.add(r);remsor.push(r);if(nya.has(q.date+'tack'))saker.push({v:'tack',tur:tur(q,'tack'),r,x:r.position.x,z:REP.z});pa({date:q.date,habits:{},text:q.tack,foton:q.foton},'tack',r.position.x,r.position.y-.2,REP.z);val.at(-1).r=r}
  const upptagna=new Set(d.filter(q=>q.tack||q.foton?.length).map(q=>q.n)),mi=slump('minne'+ar+man);
for(const q of (demo()?minnen(ar,man,`${+START.slice(0,4)-1}-01`,mi):minnen(ar,man,START,mi,hamta)).slice(0,2)){const l=[...Array(31)].map((_,i)=>i+1).filter(n=>!upptagna.has(n)),n=l[Math.floor(mi()*l.length)];if(!n)break;upptagna.add(n);const r=remsa(q.tack,1,repX(n),q.date);rot.add(r);remsor.push(r);pa({date:q.date,habits:{},text:q.tack,foton:q.foton,gammal:q.sedan},'tack',r.position.x,r.position.y-.2,REP.z);val.at(-1).r=r}
  // Var fjärilarna kan sätta sig, och de grenar längst fram där en fågel får plats
  {const ut=[],h=sas.strand[1];for(const q of val){const{x,y,z}=q.p;if(q.gammal)continue;if(q.v==='flippa')ut.push({x,y:M.hojd(x,z)+sas.smatt[4]+.02,z,n:niva('flippa',q.m)});else if(q.v==='situps'&&h!=='kaveldun')ut.push({x,y:y-.4+(h==='lag'?.2:.72),z,n:1});else if(q.v==='traning'&&sas.azalea&&niva('traning',q.m)===1)ut.push({x,y:y+.07,z,n:1})}
    const fram=l=>l.filter(p=>p.y>1.6&&p.y<3.6).sort((a,b)=>b.z-a.z).slice(0,2),i=new Date(),nuet=ar===i.getFullYear()&&man===i.getMonth()+1;
    djur.manad({rot,man,is:sas.is,blommor:ut,grenar:[...fram(gamla),...fram(gamla2),...fram(apel)],idag:nuet,dag:nuet?i.toLocaleDateString('sv-SE'):`${ar}-${man}`})}
  rot.userData.golv.traverse(o=>{if(o.material)o.material.userData.tork=1}); // verandan ligger under tak
  lager.hamtaTummar(val.flatMap(q=>q.foton||[]));vadra(rot);S.add(rot);rubrik();avbryts=mycket||egna.size>0||!fram.size;nyheten=avbryts?'':'Nytt: '+uppraknat([...new Set([...fram].map(k=>k.slice(10)))].map(v=>v==='tack'?'tacksamhet':['flippa','andas'].includes(v)?VANOR[v].namn:VANOR[v].namn.toLowerCase()));const forst=saker.find(q=>q.tur);egna=new Set();visning=!still&&saker.length?byggVisning({rot,saker,till:narmare,smal:K.aspect<1,skugga:()=>{R.shadowMap.needsUpdate=true}}):null;if(!visning)sedd();narma=null;vilar=!!visning&&!avbryts&&(rort||oppen())&&visning.vila();lapp();
  if(still&&forst)till(forst.x,forst.z);ljusna()}
const F=(...a)=>a.map(x=>new T.Color(x)),lerpa=(st,h)=>{let i=0;while(i<st.length-2&&h>st[i+1][0])i++;const t=steg(0,1,(h-st[i][0])/(st[i+1][0]-st[i][0]));return st[i].slice(1).map((v,k)=>v.isColor?v.clone().lerp(st[i+1][k+1],t):mix(v,st[i+1][k+1],t))};
// solhöjd, zenit, horisont, solens färg, solstyrka, himmelsljus
const LJUS=[[-14,...F(0x070d1c,0x131d30,0x000000),0,.32],[-6,...F(0x142444,0x4a4a63,0x40241c),0,.5],[-.5,...F(0x3f618f,0xe8a884,0xff8850),0,.95],[5,...F(0x5f8ec0,0xf3d0a2,0xffb06a),2.3,1.15],[16,...F(0x4f8ccb,0xdbe4e2,0xffdcae),3.4,1.35],[45,...F(0x3f82cc,0xcfe2ee,0xfff3de),3.9,1.5]];
let vindstyrka=null;const lagetext=akt=>{$('t-vader').checked=vader.pa;$('t-lage').textContent=vader.text;$('t-kalla').hidden=!vader.pa;$('t-vadret').hidden=!akt};
function ljusna(){const n=nu(),d=new Date(n),akt=ar===n.getFullYear()&&man===n.getMonth()+1;if(!akt)d.setFullYear(ar,man-1,15);const s=sol(d),w=vader.nu(akt),u=himmel.material.uniforms;let[z,h,g,st,hs]=lerpa(LJUS,Math.max(-14,Math.min(45,s.hojd)));
  if(w.moln){ // Molnen släcker solen och gör himlen jämngrå
    const m=w.moln*w.moln,l=(h.r+h.g+h.b)/3,gra=new T.Color(l*.8,l*.84,l*.88);z.lerp(gra,m*.9);h.lerp(gra.clone().multiplyScalar(1.12),m*.85);st*=1-.88*m;hs*=1+.12*m;u.g.value.copy(g).multiplyScalar(.7*(1-.95*m));g.lerp(new T.Color(1,1,1),m*.7)}else u.g.value.copy(g).multiplyScalar(.7);
  S.fog.density=.012+.042*w.dis+.011*w.regn+.016*w.sno;vindstyrka=w.vind;vind.styrka.value=w.vind==null?1:.45+.2*w.vind;visaVader(w,steg(-8,12,s.hojd));$('sol').classList.toggle('vader',vader.pa&&akt);$('sol').ariaLabel='Ändra ljuset'+(vader.pa&&akt?', vädret just nu visas':'');if(!$('tid').hidden)lagetext(akt);ljuset.visa();
  tandStjarnor(d,s.hojd,w);u.a.value.copy(z);u.b.value.copy(h);u.s.value.set(s.x,Math.max(s.y,.01),s.z);S.fog.color.copy(h);
  hemi.intensity=hs*1.25;hemi.color.copy(z).lerp(new T.Color(1,1,1),.55);hemi.groundColor.set(0x6b6a4a);ljus.color.copy(g);ljus.intensity=st;ljus.castShadow=st>0;
  ljus.position.set(s.x,Math.max(s.y,.05),s.z).multiplyScalar(50).add(ljus.target.position);const natt=steg(1,-5,s.hojd);lampa.intensity=natt*9;rot.userData.glas.material.color.set(natt>.1?0xffc070:0x33302a);
  rot.userData.stad(steg(4,-4,s.hojd));rot.userData.bron(steg(4,-4,s.hojd));rot.userData.fika.visible=fikadags(n);
  const v=rot.userData.vatten;if(v){v.material.uniforms.sunDirection.value.set(s.x,s.y,s.z).normalize();v.material.uniforms.sunColor.value.copy(g).multiplyScalar(st*.12);v.material.uniforms.waterColor.value.set(0x1c3a3a).multiplyScalar(Math.min(1,.12+hs*.6));v.material.uniforms.natt.value=mix(1,.25,natt)}
  djur.ljus({hojd:s.hojd,w,tim:n.getHours(),himmel:h});R.toneMappingExposure=1.02;R.shadowMap.needsUpdate=true}
// Kameran sitter på verandan och glider i sidled
let cx=0,mal=0,grans=[0,0];
function storlek(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);K.aspect=w/h;const smal=K.aspect<1;vidd=Math.tan((smal?56:43)*Math.PI/360);ram=smal?[-14.6,20.5+M.DX]:[-9,13+M.DX];zooma(1,0,0)}
// Zoom från verandan: som en kikare. Man når precis det som syntes innan man zoomade in.
let vidd=.5,ram=[0,0],zm=1,zn=1,hm=0,hn=0;
function zooma(k,x,y){const a=vidd/zm;zm=Math.min(5,Math.max(.8,zm*k));const b=vidd/zm,o=Math.max(0,vidd-b);grans=[ram[0]-o*11*K.aspect,ram[1]+o*11*K.aspect];
  mal=Math.min(grans[1],Math.max(grans[0],mal+x*11*K.aspect*(a-b)));const h=Math.atan(vidd)-Math.atan(b);hm=Math.min(Math.max(0,h),Math.max(-Math.max(0,h),hm+y*(a-b)))}
// Den fria vyn: snett uppifrån. m är dit man är på väg, f där kameran är. u glider från 0 (verandan) till 1 (uppifrån).
const klam=(a,b,x)=>Math.min(b,Math.max(a,x)),f={x:0,z:-3,d:17,v:0,h:.9,k:1,p:0},m={...f};let fri=false,u=0,kvick=false;
// Lågt: man står på verandans kant och ser sig om. Dit kommer man genom att vrida med två fingrar från verandan.
const lagt=()=>m.h>1.1&&m.d<10,vrid=v=>{if(lagt())vand(v*(m.k>1.05?1:1.7));else m.v+=v},vand=v=>{const r=Math.sin(m.h)*m.d,x=m.x+r*Math.sin(m.v),z=m.z+r*Math.cos(m.v);m.v=klam(-1.4,1.4,m.v+v);m.x=x-r*Math.sin(m.v);m.z=z-r*Math.cos(m.v)};
// Närmare: uppifrån flyttar man sig, lågt är det en kikare mot punkten mellan fingrarna. Inzoomad flyttar man blicken i stället för sig själv.
const kikar=()=>lagt()&&m.k>1.05;
function narm(k,nx=0,ny=0){if(!lagt()||(k<1&&m.k<=1)){m.d/=k;halla();return}const a=vidd/m.k;m.k=klam(1,8,m.k*k);const s=a-vidd/m.k;vand(-nx*K.aspect*s);m.p+=ny*s;halla()}
function blick(dx,dy){const s=2*vidd/m.k/innerHeight;vand(dx*s);m.p+=dy*s;halla()}
function seOm(){vaxla(true,true)}
const halla=()=>{m.x=klam(lagt()?-23:-14,27.5,m.x);m.z=klam(-11,2.5,m.z);m.d=klam(6,K.aspect<1?40:27,m.d);m.h=klam(.35,1.27,m.h);{const l=lagt(),g=l?1.4:1.25;m.v=klam(-g,g,m.v);m.k=l?klam(1,8,m.k):1;const r=Math.atan(vidd)-Math.atan(vidd/m.k);m.p=klam(-r,r,m.p)}};
function vaxla(pa,lag){if(pa===fri)return;fri=pa;if(pa)kvick=!!lag;hm=0;zooma(1/zm,0,0);$('kort').hidden=true;
  if(lag){Object.assign(m,{x:cx,z:-5,d:8.4,h:1.25,v:0,k:1,p:0});halla();Object.assign(f,m)}
  else if(fri){Object.assign(m,{x:mal,z:K.aspect<1?-4.6:-2.6,d:K.aspect<1?25:17,v:0,k:1,p:0,h:K.aspect<1?.78:.9});halla();Object.assign(f,m);
    let sett=1;try{sett=localStorage.getItem('tradgarden.fri');localStorage.setItem('tradgarden.fri','1')}catch{}
    if(!sett){$('kort').className=$('kort').style.transform=$('kort').style.maxHeight='';$('kort').textContent=mobil?'Dra för att flytta dig och nyp för att zooma. Vrid eller dra med två fingrar för att se från ett annat håll.':'Svep med två fingrar eller dra för att flytta dig, nyp eller använd hjulet för att zooma. Håll in skift och dra för att se från ett annat håll.';$('kort').hidden=false;valt=null}}
  else{mal=cx=klam(...grans,lagt()?K.position.x:f.x)}
  $('vy').textContent=fri?'Till verandan':'Uppifrån'}
$('vy').onclick=()=>vaxla(!fri);
function till(x,z=-2.6){if(fri){if(lagt())Object.assign(m,{x,z:-5,v:0,k:1,p:0});else{m.x=x;m.z=z}halla()}else{hm=0;zooma(1/zm,0,0);mal=klam(...grans,x)}$('kort').hidden=true}
// Turen går närmare det som är litet, och tillbaka igen när allt har vuxit klart
let narma=null;const NARA={flippa:2.1,situps:1.7,lasning:1.6,somn:1.6,traning:1.25};
function narmare(x,z,y,s){if(fri&&lagt())vaxla(false); // från verandakanten hamnar det närmaste under en
  const fore=narma||{d:m.d};till(x,z);const k=Math.min(...s.map(q=>NARA[q.v]||1)),bred=Math.max(...s.map(q=>q.x))-Math.min(...s.map(q=>q.x));narma=fore;
  if(fri){m.d=Math.min(fore.d,(K.aspect<1?20:15)/Math.sqrt(k));halla();return}if(k<=1)return;zooma(Math.max(1,Math.min(k,8*K.aspect/(bred+1))),0,0);mal=klam(...grans,x);
  hm=Math.atan((y+.25-2.75)/(7.6-z))-Math.atan(((K.aspect<1?1.5:.75)-2.75)/11);zooma(1,0,0)}
function tillbaka(){if(!narma)return;if(fri){m.d=narma.d;halla()}else{hm=0;zooma(1/zm,0,0)}narma=null}
HORN.forEach(([n,x],i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>till(i===3&&K.aspect<1?M.BRO.x-.4:x,HORNZ[i]);$('horn').append(b)});
const c=$('scen'),fingrar=new Map();let drag=null,vack=()=>{};
// Flyttar marken med fingret, åt det håll kameran tittar
function dra(dx,dy){if(kikar()){blick(dx,dy);return}const k=2*f.d*Math.tan(K.fov*Math.PI/360)/innerHeight,X=-dx*k,Z=-dy*k/Math.max(.45,Math.cos(f.h));m.x+=X*Math.cos(f.v)+Z*Math.sin(f.v);m.z+=-X*Math.sin(f.v)+Z*Math.cos(f.v);halla()}
const par=()=>{const[a,b]=[...fingrar.values()];return{l:Math.hypot(a.x-b.x,a.y-b.y),v:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
// Svep med fingret: på en stående telefon går det längre än fingret, och ett snabbt svep glider vidare när man släpper
const langt=()=>mobil&&K.aspect<1?1+.4*klam(0,1,2-zm):1;let spar=[];
const minnsSvep=e=>{spar.push([e.timeStamp,e.clientX,e.clientY]);if(spar.length>12)spar.shift()};
function glid(e){const l=spar.filter(q=>e.timeStamp-q[0]<90);spar=[];if(!mobil||still||l.length<2)return;const a=l[0],b=l.at(-1),t=b[0]-a[0];if(t<8||e.timeStamp-b[0]>60)return;const vx=klam(-2.6,2.6,(b[1]-a[1])/t),vy=klam(-2.6,2.6,(b[2]-a[2])/t);if(Math.hypot(vx,vy)<.25)return;
  if(fri)dra(vx*150,vy*150);else{mal-=vx*190*langt()/innerHeight*11/zm;zooma(1,0,0)}}
c.onpointerdown=e=>{vack();spar=[];if(e.isPrimary)fingrar.clear(); // första fingret: inget annat kan ligga kvar
  for(const[i,p]of fingrar)if(e.timeStamp-p.t>3000)fingrar.delete(i); // ett finger som legat helt stilla så länge är borttappat
  fingrar.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});try{c.setPointerCapture(e.pointerId)}catch{}if(fingrar.size===1||!drag)drag={x:e.clientX,y:e.clientY,rort:0};if(fingrar.size>1){drag.rort=1;drag.vrid=drag.nyp=0;drag.kik=fri&&kikar()}};
c.onpointermove=e=>{let p=fingrar.get(e.pointerId);
  // Ett finger som telefonen släppt fast det ligger kvar tas upp igen
  if((!p||!drag)&&e.buttons&&e.pointerType!=='mouse'){if(!p)fingrar.set(e.pointerId,p={x:e.clientX,y:e.clientY,t:e.timeStamp});drag||={x:p.x,y:p.y,rort:1};if(fingrar.size>1)Object.assign(drag,{rort:1,vrid:0,nyp:0,kik:fri&&kikar()})}
  if(!p||!drag)return;p.t=e.timeStamp;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!fri){if(fingrar.size===2){const a=par();p.x=e.clientX;p.y=e.clientY;const b=par();{let v=b.v-a.v;v-=Math.PI*2*Math.round(v/Math.PI/2);drag.vrid+=v;drag.nyp+=b.l-a.l;/* En tydlig vridning, inte ett snett nyp */if(b.l>50&&Math.abs(drag.vrid)>.16&&Math.abs(drag.vrid)*b.l>Math.abs(drag.nyp)){seOm();return}}mal-=(b.x-a.x)/innerHeight*11/zm;hm+=(b.y-a.y)*2*vidd/zm/innerHeight;zooma(b.l/Math.max(20,a.l),b.x/innerWidth*2-1,1-b.y/innerHeight*2);return}
    if(!drag.rort&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=6)return;drag.rort=1;if(e.shiftKey||e.buttons===2){seOm();return}p.x=e.clientX;p.y=e.clientY;minnsSvep(e);mal-=dx*langt()/innerHeight*11/zm;hm+=dy*2*vidd/zm/innerHeight;zooma(1,0,0);return}
  if(fingrar.size===2){const a=par();p.x=e.clientX;p.y=e.clientY;const b=par();let v=b.v-a.v;v-=Math.PI*2*Math.round(v/Math.PI/2);const z=kikar();vrid(v);if(z)blick(b.x-a.x,b.y-a.y);else m.h-=(b.y-a.y)*.005;const k=Math.max(20,b.l)/Math.max(20,a.l);if(!drag.kik||k>1||m.k>1)/* ut ur kikaren, men inte bakåt i samma nyp */narm(k,b.x/innerWidth*2-1,1-b.y/innerHeight*2);return}
  if(!drag.rort&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=6)return;drag.rort=1;p.x=e.clientX;p.y=e.clientY;minnsSvep(e);
  if(e.shiftKey||e.buttons===2){vrid(-dx*.006);m.h-=dy*.005;halla()}else dra(dx,dy)};
const slapp=e=>{if(!fingrar.delete(e.pointerId))return;if(!fingrar.size){if(drag&&!drag.rort&&e.type==='pointerup'&&e.button!==2&&!ljuset.stang())tryck(e.clientX,e.clientY);if(drag?.rort&&e.type==='pointerup')glid(e);drag=null}};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=slapp;
// iPhone tappar ibland bort att ett finger lyfts. Då räknades nästa svep som ett nyp: halva farten, och zoom i sidled.
const slappAlla=()=>{fingrar.clear();drag=null;spar=[]};for(const h of['touchend','touchcancel'])addEventListener(h,e=>{if(!e.touches.length)setTimeout(()=>{if(fingrar.size&&!nere)slappAlla()},60)},{passive:true});
let nere=0;for(const h of['touchstart','touchend','touchcancel'])addEventListener(h,e=>{nere=e.touches.length;/* ett enda finger nere: resten är borttappade */if(h==='touchstart'&&nere===1&&fingrar.size>1)for(const i of[...fingrar.keys()].slice(0,-1))fingrar.delete(i)},{capture:true,passive:true});document.addEventListener('visibilitychange',()=>document.hidden&&slappAlla());c.oncontextmenu=e=>e.preventDefault();
// Styrplatta: svep flyttar, nyp zoomar. Mushjul zoomar. Vad det är avgörs när gesten börjar och gäller tills den är slut.
{let sist=0,gest='';const zoomma=(k,x,y)=>{if(fri)narm(k,x/innerWidth*2-1,1-y/innerHeight*2);else zooma(k,x/innerWidth*2-1,1-y/innerHeight*2)};
  c.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){zoomma(Math.exp(-klam(-60,60,e.deltaY)*.01),e.clientX,e.clientY);return}
    if(e.timeStamp-sist>180){const hjul=e.deltaMode||!e.deltaX&&Math.abs(e.wheelDeltaY)>=120&&e.wheelDeltaY%120===0;gest=hjul?'zoom':fri?'fritt':Math.abs(e.deltaX)>=Math.abs(e.deltaY)?'sida':'zoom'}sist=e.timeStamp;
    if(gest==='zoom')zoomma(Math.exp(-klam(-60,60,e.deltaY*(e.deltaMode?20:1))*.003),e.clientX,e.clientY);else if(gest==='fritt')dra(-e.deltaX,-e.deltaY);else{mal+=e.deltaX/innerHeight*11/zm;zooma(1,0,0)}},{passive:false});
  // Safari på dator har egna händelser för nyp. På telefonen sköter fingrarna det redan.
  let g=null;for(const t of['gesturestart','gesturechange','gestureend'])c.addEventListener(t,e=>{if(forstorad())return;e.preventDefault();if(fingrar.size)return;if(t==='gesturechange'&&g){zoomma(e.scale/g.s,e.clientX,e.clientY);if(!fri&&Math.abs(e.rotation)>10)seOm();if(fri){vrid((e.rotation-g.r)*Math.PI/180);halla()}}g=t==='gestureend'?null:{s:e.scale,r:e.rotation}})}
addEventListener('touchstart',()=>{},{passive:true}); // utan den visar iPhone inte att en knapp trycks ner
// Bara trädgården zoomar, aldrig sidan runt den. Ett nyp på en knapp förstorade annars allt, och det gick inte att nypa tillbaka.
for(const t of['gesturestart','gesturechange'])document.addEventListener(t,e=>forstorad()||e.preventDefault(),{passive:false});
// Kortet hör till sin växt och försvinner när växten lämnar bilden.
// star: platsen kortet håller medan man bläddrar bland lapparna, så att pilarna ligger kvar under fingret. vag: hit till är vyn på väg till lappen. tand: remsan som hör till kortet lyser svagt.
// Grannen: lappen som glider in bredvid medan man sveper
const G2=Object.assign(document.createElement('div'),{id:'kort2',hidden:true});G2.setAttribute('aria-hidden','true');$('kort').after(G2);let gran=null;
let valt=null,star=null,vag=0,tand=null;const tandR=r=>{if(tand===r)return;tand?.children[0].material.emissive.setHex(0);tand=r;r?.children[0].material.emissive.setHex(0x8a6a2c)};
const vp=new T.Vector3(),foljKort=()=>{const oppet=valt&&!$('kort').hidden;tandR(oppet&&valt.r||null);if(!oppet){star=null;G2.hidden=true;return}K.updateMatrixWorld();vp.copy(valt.p).project(K);if(performance.now()>vag&&(vp.z>1||Math.abs(vp.x)>1.04||Math.abs(vp.y)>1.04)){$('kort').hidden=G2.hidden=true;valt=null;return}
  // Helst ovanför växten, annars under, och alltid mellan månaden och knapparna
  // Stående telefon: mitt på skärmen i sidled, och så hög som behövs
  const st=K.aspect<1;for(const k of G2.hidden?[$('kort')]:[$('kort'),G2]){const topp=$('manad').getBoundingClientRect().bottom+6,golv=$('logga').getBoundingClientRect().top-10,mh=st?Math.floor(golv-topp)+'px':'';if(k.style.maxHeight!==mh)k.style.maxHeight=mh;
  const w=k.offsetWidth,h=k.offsetHeight,x=st?innerWidth/2:(vp.x+1)/2*innerWidth,y=(1-vp.y)/2*innerHeight,bott=golv-h;
  const Y=star?Math.max(topp,Math.min(bott,star.b-h)):y-22-h>=topp?y-22-h:y+26<=bott?y+26:Math.max(topp,Math.min(bott,y-22-h));k.style.transform=`translate(${Math.round(klam(12,Math.max(12,innerWidth-w-12),(star&&!st?star.x:x)-w/2))}px,${Math.round(Y)}px)`}};
// Lapparna: svep eller tryck på pilarna för nästa på repet
const lappar=()=>val.filter(q=>q.v==='tack').sort((a,b)=>a.p.x-b.p.x),granne=(d,b=valt)=>{const l=lappar(),i=l.indexOf(b);return i<0?null:l[i+d]};
const hallKvar=()=>{const k=$('kort'),q=k.getBoundingClientRect();star||={x:q.left+q.width/2-forsk(),b:q.bottom}},forsk=()=>parseFloat(getComputedStyle($('kort')).translate)||0,stegBredd=()=>K.aspect<1?innerWidth:$('kort').offsetWidth+16;
// Lägger kortet nu punkter åt sidan, med grannen tätt efter. Bredvid finns det plats på en bred skärm, så där tonas den in.
const lagg=nu=>{const k=$('kort'),s=stegBredd(),t=K.aspect<1?1:Math.min(1,Math.abs(nu)/s);k.style.translate=nu?nu+'px 0':'';k.style.opacity=t<1&&nu&&gran?1-t:'';if(!G2.hidden&&gran){G2.style.translate=nu+gran.d*s+'px 0';G2.style.opacity=t}};
function hamtaGranne(d){const b=granne(d);if(!b){G2.hidden=true;gran=null;return}if(gran?.b===b&&gran.d===d&&!G2.hidden)return;for(const a of G2.getAnimations())a.cancel();gran={b,d};G2.hidden=false;fyllKort(G2,b);foljKort()}
function vyTill(b){K.updateMatrixWorld();vp.copy(b.p).project(K);if(Math.abs(vp.x)>.72){vag=performance.now()+1500;if(fri){m.x=b.p.x;halla()}else mal=klam(...grans,b.p.x)}b.r.userData.gung=still?0:1}
// Pilarna: ett kort byte på stället, så att pilen ligger kvar under fingret
function bladdra(d){const b=granne(d),k=$('kort');if(!b)return;for(const a of k.getAnimations())a.cancel();G2.hidden=true;gran=null;hallKvar();vyTill(b);visaKort(b);if(!still)k.animate([{translate:d*46+'px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:190,easing:'cubic-bezier(.2,.8,.25,1)'})}
// Svepet är klart: korten byter innehåll med varandra och glider sista biten tillsammans
function glidIn(nu){const{b,d}=gran,k=$('kort'),s=stegBredd(),stor=K.aspect<1,t=stor?1:Math.min(1,Math.abs(nu)/s),nytt=[...G2.childNodes],gammalt=[...k.childNodes];k.classList.toggle('minne',!!b.gammal);G2.classList.toggle('minne',!!valt.gammal);for(const e of[k,G2])e.classList.add('stilla');k.replaceChildren(...nytt);G2.replaceChildren(...gammalt);k.scrollTop=0;valt=b;gran=null;k.style.translate=k.style.opacity=G2.style.translate=G2.style.opacity='';vyTill(b);foljKort();
  if(still){G2.hidden=true;return}const o={duration:280,easing:'cubic-bezier(.2,.7,.3,1)'};k.animate([{translate:nu+d*s+'px 0',opacity:t},{translate:'0 0',opacity:1}],o);const a=G2.animate([{translate:nu+'px 0',opacity:stor?1:1-t},{translate:-d*s+'px 0',opacity:stor?1:0}],{...o,fill:'forwards'});a.onfinish=()=>{G2.hidden=true;a.cancel()}}
let kd=null,svept=0;{const k=$('kort'),slut=e=>{if(!kd||e.pointerId!==kd.id)return;const q=kd;kd=null;if(!q.lock)return;svept=e.timeStamp;const dx=e.clientX-q.x,d=dx<0?1:-1,snabb=Math.abs(dx)/Math.max(1,e.timeStamp-q.t)>.35;
    if(e.type==='pointerup'&&gran?.d===d&&(Math.abs(dx)>56||snabb&&Math.abs(dx)>18)){glidIn(q.nu);return}
    // Ångrat: båda tillbaka
    const o={duration:220,easing:'cubic-bezier(.2,.7,.3,1)'},g=gran,op=k.style.opacity||1,op2=G2.style.opacity;lagg(0);if(still){G2.hidden=true;gran=null;return}k.animate([{translate:q.nu+'px 0',opacity:op},{translate:'0 0',opacity:1}],o);if(g){const s=g.d*stegBredd(),a=G2.animate([{translate:q.nu+s+'px 0',opacity:op2},{translate:s+'px 0',opacity:K.aspect<1?1:0}],{...o,fill:'forwards'});a.onfinish=()=>{G2.hidden=true;gran=null;a.cancel()}}};
  for(const y of[k,G2]){y.onpointerdown=e=>{kd=null;if(valt?.v!=='tack'||e.button||!e.isPrimary||e.target.closest('.fler-v,.fler-h')||lappar().length<2)return;kd={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,lock:false,nu:0}};
    y.onpointermove=e=>{if(!kd||e.pointerId!==kd.id)return;const dx=e.clientX-kd.x,dy=e.clientY-kd.y;if(!kd.lock){if(Math.hypot(dx,dy)<8)return;if(Math.abs(dy)>Math.abs(dx)){kd=null;return}kd.lock=true;kd.bas=forsk();hallKvar();for(const a of k.getAnimations())a.cancel();if(!gran)G2.hidden=true;try{k.setPointerCapture(e.pointerId)}catch{}}
      const nu=kd.bas+dx;hamtaGranne(nu<0?1:-1);kd.nu=gran?nu:nu*.25;lagg(kd.nu)}; // tar emot när det inte finns fler
    y.onpointerup=y.onpointercancel=slut;y.ondragstart=e=>e.preventDefault();y.addEventListener('click',e=>{if(svept&&e.timeStamp-svept<60||y===G2){e.stopImmediatePropagation();e.preventDefault()}svept=0},true)}}
$('kort').onclick=e=>{const p=e.target.closest('.bladd');if(p){const n=e.target.closest('button');if(n?.dataset.minne){const d=n.dataset.minne;$('kort').hidden=true;valt=null;oppnaMinnen(d)}else if(n&&!n.disabled)bladdra(+n.dataset.d);return}if(!e.target.closest('.bilder')){$('kort').hidden=true;valt=null}}; // det kan ligga över en annan växt
// Stenarna i gruset: ett tryck på en sten, mossan eller ringarna runt den visar alla dagar med Andas där
const RIKT=new T.Raycaster();function stengrupp(x,y){RIKT.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),K);const o=RIKT.ray.origin,d=RIKT.ray.direction;if(d.y>-.01)return null;
  for(let h=1.4;h>=0;h-=.04){const t=(h-o.y)/d.y,X=o.x+d.x*t,Z=o.z+d.z*t;for(let g=0;g<5;g++){const a=M.MOSSA[g],alla=val.filter(q=>q.grupp===g);if(!alla.length)continue;const r=.3+.176*alla.length;
    if(h<.05?Math.hypot((X-a.x)/(a.a+r),(Z-a.z)/(a.b+r))<1:M.STENAR[g].some(s=>h<s.h+.08&&Math.hypot(X-s.x,Z-s.z)<Math.max(s.l,s.d)/2+.06))return{v:'andas',alla,p:new T.Vector3(a.x,.35,a.z)}}}return null}
// Asken på verandan: locket går upp, och när man ser lapparna kommer minnena fram
function oppnaAsk(){if(ask.oppen())return;$('kort').hidden=true;valt=null;if(lager.lage==='hamtar'){oppnaMeny();return}ask.lock(true,still);setTimeout(()=>{if(oppen()){ask.lock(false);return}oppnaMinnen()},still?0:620)}
function tryck(x,y){if(!fri&&u<.05&&ask.traff(K,x,y)){oppnaAsk();return}if(djur.traff(K,x,y)){$('kort').hidden=true;valt=null;return}let b=null,bd=34;const p=new T.Vector3();for(const q of val){p.copy(q.p).project(K);if(p.z>1)continue;const d=Math.hypot((p.x+1)/2*innerWidth-x,(1-p.y)/2*innerHeight-y);if(d<bd){bd=d;b=q}}
  if(!b||b.v==='andas'){const g=stengrupp(x,y)||b&&{v:'andas',alla:val.filter(q=>q.grupp===b.grupp),p:b.p};if(g)b=g.alla.length>1?g:g.alla[0]}
  star=null;vag=0;if(b){visaKort(b);return}$('kort').hidden=true;valt=null;if(fri&&rot.userData.bro.traff(K,x,y))rot.userData.bro.kor(K)}
function visaKort(b){const k=$('kort');k.hidden=false;valt=b;fyllKort(k,b);foljKort()}
function fyllKort(k,b){k.className='vid'+(b.gammal?' minne':'');if(b.alla){const n=b.alla.length,t=document.createElement('div'),sm=document.createElement('small'),h=document.createElement('div'),vad=document.createElement('span'),q=b.alla[0];h.className='vaxt';h.innerHTML=vaxten('andas',1,+q.dag.slice(8),SASONG[man-1]).bild;vad.className='vad';
    sm.textContent=new Intl.ListFormat('sv').format(b.alla.map(q=>+q.dag.slice(8)+''))+new Date(q.dag+'T12:00').toLocaleDateString('sv-SE',{month:'long'}).replace(/^/,' ');vad.textContent=(['','','fyra','sex','åtta','tio','tolv'][n]||n*2)+' ringar i gruset';t.append(sm,'Andas',vad);h.append(t);k.scrollTop=0;k.replaceChildren(h);return}
  const d=new Date(b.dag+'T12:00'),V=VANOR[b.v],sm=document.createElement('small');
  sm.textContent=(b.gammal?`Ett minne, ${b.gammal} · `:'')+d.toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',...(b.gammal?{year:'numeric'}:{})});
  k.scrollTop=0;if(b.v==='tack')k.replaceChildren(sm,b.text||'');else{const x=vaxten(b.v,b.m,+b.dag.slice(8),SASONG[man-1]),t=document.createElement('div'),h=document.createElement('div'),vad=document.createElement('span');h.className='vaxt';h.innerHTML=x.bild;vad.className='vad';vad.textContent=x.namn;t.append(sm,V.enhet?`${V.namn}, ${String(b.m).replace('.',',')} ${b.m===1?'minut':V.enhet}`:V.namn+(b.v==='flippa'?(b.m>=2?', helt pass':'')+(b.sprak?.length?' '+flaggor(b.sprak):''):''),vad);h.append(t);k.replaceChildren(h)}if(b.foton?.length)k.append(bildrad(b.foton));
  if(b.v==='tack'){const flera=lappar().length>1;if(flera)k.classList.add('lapp');const n=document.createElement('div');n.className='bladd';for(const[d,t,l]of[[-1,'‹','Föregående lapp'],[1,'›','Nästa lapp']]){const p=document.createElement('button');p.type='button';p.textContent=t;p.dataset.d=d;p.setAttribute('aria-label',l);p.disabled=!granne(d,b);if(flera)n.append(p);if(d<0){const f=document.createElement('button');f.type='button';f.className='fler';f.textContent='Fler minnen';f.dataset.minne=b.dag;n.append(f)}}k.append(n)}}
function byt(d){const k=ar*12+man-1+d;bytTill(Math.floor(k/12),k%12+1)}
$('forra').onclick=()=>byt(-1);$('nasta').onclick=()=>byt(1);
addEventListener('keydown',e=>{if(oppen())return;if(e.key==='Escape')$('kort').hidden=true;if(valt?.v==='tack'&&!$('kort').hidden&&/^Arrow(Left|Right)$/.test(e.key)){bladdra(e.key==='ArrowLeft'?-1:1);return}if(!['BUTTON','INPUT'].includes(e.target.tagName)){const h=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,l=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0;const k=e.key==='+'?1.2:e.key==='-'?1/1.2:1;if(!fri){mal+=h*2/zm;hm+=l*.2*vidd/zm;zooma(k,0,0)}else if(h||l)dra(-h*110,l*110);else if(k!==1)narm(k)}});
const ljuset=byggLjus({nu,latsas:()=>latsas,still,dagen(){const n=new Date();return ar===n.getFullYear()&&man===n.getMonth()+1?n:new Date(ar,man-1,15)},satt(n){latsas=n;ljusna()}});
// Markeringen runt knappar är till för tangentbord. iPhone visar den annars när en ruta öppnas.
addEventListener('keydown',e=>/^(Tab|Arrow)/.test(e.key)&&document.documentElement.classList.add('tangent'),true);addEventListener('pointerdown',()=>document.documentElement.classList.remove('tangent'),true);
addEventListener('resize',storlek);setInterval(ljusna,6e4);
// Klockan börjar alltid om på nu när man kommer tillbaka. Vädret är ihågkommet.
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(rot)ljuset.nollstall();return}rort=false;if(vilar&&!oppen())visaNytt();vader.farsk();halsa();if(rot)ljusna()});
const visaNytt=()=>{if(!visning)return;vilar=vantaHamt=false;$('kort').hidden=true;visning.vidare();lapp()};$('nytt').onclick=()=>{if(provas()){demo()?slutaProva(ar,man):slutaProva();bytTill(ar,man)}else if(vilar)visaNytt()};
// Raden syns bara om hämtningen tar en stund, och då så länge att man hinner läsa den
const halsa=()=>{let fran=0;const t=setTimeout(()=>{if(lager.lage==='moln'){fran=Date.now();tittar=true;lapp()}},250);return hamtaHalsa().then(n=>n&&snart(),()=>{}).finally(()=>{clearTimeout(t);if(fran)setTimeout(()=>{tittar=false;lapp()},Math.max(300,900-Date.now()+fran))})};
const D=new Date();[ar,man]=(url.get('m')||`${D.getFullYear()}-${D.getMonth()+1}`).split('-').map(Number);
mal=cx=HORN[url.get('h')??1][1];storlek();cx=mal;const forut=platsen();if(forut){[ar,man]=[forut.ar,forut.man];mal=cx=klam(...grans,forut.mal)}
// Karpar i dammen, april till november. Lugn fart, omkring 0,2 m/s.
const karpar=[];{const s=slump('karpar'),F2=[0xd8572a,0xe8e0d0,0xd8572a,0xc9a040,0xe07a45];for(let i=0;i<5;i++){const n=14,g=new T.PlaneGeometry(.46,.12,n,2),p=g.attributes.position,bas=[];
  for(let k=0;k<p.count;k++){const t=p.getX(k)/.46+.5,b=t<.2?mix(.75,.16,t/.2):Math.sin(Math.min(1,(t-.12)/.88)*Math.PI)**.7*.95+.05;bas.push([p.getX(k),p.getY(k)*b])}
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:F2[i],transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false}));m.rotation.order='YXZ';m.renderOrder=2;S.add(m);karpar.push({m,bas,fas:s()*6,cx:M.DX+17.2+s()*2.2,cz:-1.9-s()*.4,r:.65+s()*.55,v:(i%2?1:-1)*(.16+s()*.08)})}}
function simma(){for(const k of karpar){const syns=man>3&&man<12;k.m.visible=syns;if(!syns)continue;const a=k.fas+tid*k.v/k.r,x=k.cx+Math.cos(a)*k.r*1.25,z=k.cz+Math.sin(a)*k.r*.8,dx=-Math.sin(a)*1.25*k.v,dz=Math.cos(a)*.8*k.v;
  k.m.position.set(x,-.108,z);k.m.rotation.set(-Math.PI/2,Math.atan2(-dz,dx),0);const p=k.m.geometry.attributes.position;k.bas.forEach(([X,Y],i)=>p.setXY(i,X,Y+Math.sin(tid*3.2+X*9+k.fas)*.022*(.6-X/.46)));p.needsUpdate=true}}
// Raden under månaden: påhittade dagar, eller att de egna är på väg
function lagesrad(){const h=lager.lage==='hamtar';$('pahittat').hidden=!demo()&&!h;$('pahittat').textContent=h?lager.fel||'Hämtar dina dagar...':'Påhittade dagar'}
addEventListener('online',()=>lager.lage==='hamtar'&&location.reload());
// Ändringar som kommer tätt blir en enda ombyggnad, och aldrig mitt i en rörelse
let vantan=0;const snart=()=>{clearTimeout(vantan);if(rot&&!sign.startsWith(JSON.stringify([lager.lage]).slice(0,-1))){uppdatera();return} // in- eller utloggad syns direkt
  vantan=setTimeout(()=>drag||visning&&!vantaHamt&&!vilar?snart():uppdatera(),250)};
const uppdatera=()=>{if(rot)lagesrad();if($('meny').open&&$('m-inne').dataset.lage==='hamtar'&&lager.lage!=='hamtar'){$('meny').close();return}if(!rot||oppen()||signatur()===sign)return;if(manStr(ar,man)<start())[ar,man]=start().split('-').map(Number);bygg()};
// Ljusprickar som pekar ut det man valde i översikten
const prick=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const k=cv.getContext('2d'),g=k.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fffbe8ff');g.addColorStop(.35,'#ffe9a0b0');g.addColorStop(1,'#ffd87000');k.fillStyle=g;k.fillRect(0,0,64,64);const o=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:new T.CanvasTexture(cv),size:.75,transparent:true,opacity:0,depthTest:false,depthWrite:false}));o.frustumCulled=false;o.visible=false;o.renderOrder=5;S.add(o);return o})();
let lyst=0;function visaI(v){fardig();if(vilar){vilar=false;visning.avbryt();sedd();lapp()}const l=val.filter(q=>q.v===v&&!q.gammal);if(!l.length)return;const m=k=>l.reduce((a,q)=>a+q.p[k],0)/l.length;till(m('x'),m('z'));prick.geometry.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(q=>[q.p.x,q.p.y,q.p.z]),3));lyst=6}
const medPlats=()=>val.filter(q=>!q.gammal).map(q=>({d:+q.dag.slice(8),v:q.v,m:q.m,x:q.p.x,z:q.p.z}));
// Vad som växte i en månad som inte är byggd än. Bara kartan behöver veta var.
const utanPlats=()=>hamta(ar,man).flatMap(q=>[...Object.keys(VANOR).filter(v=>niva(v,q.habits[v])).map(v=>({d:+q.date.slice(8),v,m:q.habits[v]})),...(q.tack||q.foton?.length?[{d:+q.date.slice(8),v:'tack'}]:[])]);
byggOversikt(()=>({ar,man,demo:demo(),sas:SASONG[man-1],dagar:hamta(ar,man),val:vantarBygge?utanPlats():medPlats(),plats(){fardig();return medPlats()}}),byt,visaI,{hamta,start,ga(a,m){if(a!==ar||m!==man)bytTill(a,m)}});$('oversikt').onclose=()=>vantarBygge?bytTill(ar,man):uppdatera();
byggMinnen({demo,manad:()=>manStr(ar,man),alla(){if(!demo())return lager.alla();const n=new Date(),ut=[];for(let k=+DEMOSTART.slice(0,4)*12-12;k<=n.getFullYear()*12+n.getMonth();k++)ut.push(...hamtaDemo(Math.floor(k/12),k%12+1));return ut},stangd(){ask.lock(false,still);uppdatera()}});
byggProva({demo,nu:()=>({ar,man}),bygg(){vantaHamt=false;bytTill(ar,man)},vaxten:(v,q,d)=>vaxten(v,q,d,SASONG[man-1])});
byggLogg((d,fore)=>{if(!d){uppdatera();halsa();return}egna=nyheter(fore);vantaHamt=false;bytTill(+d.slice(0,4),+d.slice(5,7))});
for(const h of['pointerdown','wheel','keydown'])addEventListener(h,()=>{rort=true;narma=null;if(!visning||vilar)return;if(avbryts){if(!vantarBygge)spela=null;visning.avbryt();if(!vantaHamt)sedd()}else if(visning.vila()){vilar=true;lapp()}},{capture:true,passive:true});
S.add(nederbord);await lager.starta(snart);bygg();vader.starta(ljusna);startaNotiser();{const slut=()=>{vantaHamt=false;lapp()};halsa().finally(()=>setTimeout(slut,700));setTimeout(slut,6e3)}
// På en dator görs tumnaglarna till alla äldre bilder i bakgrunden. Telefonen tar bara månaden som visas.
if(matchMedia('(pointer:fine)').matches)setInterval(()=>lager.hamtaTummar(lager.alla().flatMap(q=>q.foton)),2e4);
if('serviceWorker'in navigator&&(location.protocol==='https:'||url.has('sw')))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
const kl=new T.Clock(),A=new T.Vector3(),Q=new T.Quaternion();if(url.get('vy')==='fri'||forut?.fri){vaxla(true);u=1;if(forut?.fri){Object.assign(m,forut.m);halla();Object.assign(f,m)}}
vaktaNytt({ledig:nyss=>!oppen()&&!upptagen()&&$('tid').hidden&&(nyss||$('kort').hidden)&&latsas==null&&!drag&&(!visning||vilar),plats:()=>({ar,man,mal,fri,m})});let tid=0,blas=0,bilder=0;
// Slutar telefonen rita startar en beröring om det
let ritad=0;vack=()=>{if(performance.now()-ritad>1200){R.setAnimationLoop(null);R.setAnimationLoop(rita)}};const rita=()=>{ritad=performance.now();const dt=Math.min(.05,kl.getDelta());if(!still)tid+=dt;M.blink.value=tid;const mj=1-Math.exp(-dt*4);cx+=(mal-cx)*mj;K.position.set(cx,2.75,7.6);K.lookAt(cx,K.aspect<1?1.5:.75,-3.4);
  {const zq=1-Math.exp(-dt*10);zn+=(zm-zn)*zq;hn+=(hm-hn)*zq;K.rotateX(hn);const v=Math.atan(vidd/(1+(zn-1)*(1-u))/(1+(f.k-1)*u))*360/Math.PI;if(Math.abs(v-K.fov)>.001){K.fov=v;K.updateProjectionMatrix()}}
  u=still?+fri:klam(0,1,u+(fri?dt:-dt)/(kvick?.9:1.5));
  if(u){const q=1-Math.exp(-dt*9);for(const k in f)f[k]+=(m[k]-f[k])*q;let h=f.h;const y=()=>Math.cos(h)*f.d,z=()=>f.z+Math.sin(h)*f.d*Math.cos(f.v);
    while(z()>3.5&&y()<7&&h>.1)h-=.01; // aldrig ner i taket
    const w=u*u*(3-2*u);A.copy(K.position);Q.copy(K.quaternion);K.position.set(f.x+Math.sin(h)*f.d*Math.sin(f.v),y(),z());K.lookAt(f.x,1.4*steg(1.12,1.24,f.h)*steg(11,9,f.d),f.z);K.rotateX(f.p);K.position.lerpVectors(A,K.position,w);K.quaternion.copy(Q.slerp(K.quaternion,w))}
  // Skogen runt om och taket hör till vyn uppifrån, hur nära marken man än zoomar. På vägen dit och tillbaka avgör höjden.
  {const upp=u===1||K.position.y>5.5||u>0&&K.position.z<3.5,d=rot.userData;d.runt.visible=upp;d.kuliss.visible=!upp;d.golv.scale.x=upp?.47:1;d.golv.position.x=upp?9.5-3*.47:0}
  if(!still)blas+=dt*(vindstyrka==null?1:.6+.13*vindstyrka);vind.t.value=blas;fall(tid,u>.5?f.x:cx,u>.5?f.z:-5,u>.5?Math.max(26,f.d*1.9):26,u>.5?Math.max(14,f.d*1.3):15,innerHeight*R.getPixelRatio());himmel.position.copy(K.position);blinka(tid,K,R.getPixelRatio());const v=rot.userData.vatten;if(v){v.material.uniforms.time.value=tid*.22;v.userData.zoom(fri?f.k:zn)}
  if(visning&&!latt&&!vantarBygge&&!vantaHamt&&!visning.steg(dt)){visning=null;sedd();lapp();tillbaka()}
  for(const r of remsor)r.rotation.x=Math.sin(tid*1.1+r.userData.fas)*.07+(r.userData.extra||0)+(r.userData.gung?(r.userData.gung*=Math.exp(-dt*2.6))*Math.sin(tid*11)*.45:0);
  for(const m of ringar){const t=(tid*.05+m.userData.k%1+1)%1;m.scale.setScalar(.12+t*.8);m.material.opacity=.62*(1-t)*Math.min(1,t*6)}
  if(rot.userData.fika.visible)rot.userData.fika.userData.rok(tid,Math.min(1,.12+hemi.intensity*.5),K.position);
  rot.userData.bro.tag.steg(dt);simma();djur.steg(still?0:dt,tid,K,fri?f.x:cx);if(lyst>0){lyst-=dt;prick.visible=lyst>0;prick.material.opacity=Math.min(1,lyst/1.5)*(still?.9:.7+.3*Math.sin(tid*4))}
  if(ask.steg(dt))R.shadowMap.needsUpdate=true;
  const har=!fri?cx:lagt()?K.position.x:f.x;let i=0;HORN.forEach((q,k)=>{if(Math.abs(q[1]-har)<Math.abs(HORN[i][1]-har))i=k});if(i!==gron){gron=i;[...$('horn').children].forEach((b,k)=>b.setAttribute('aria-current',k===i))}
  // Ligger en ruta framför räcker några bilder i sekunden. Annars tar trädgården kraft från det man gör i rutan, till exempel tangentbordet.
  ljud.steg(()=>{const n=new Date(),w=vader.nu(ar===n.getFullYear()&&man===n.getMonth()+1),s=SASONG[man-1];return{x:har,upp:u,vind:w.vind,is:!!s.is,trad:s.lonn,xBambu:M.DAMM[0][0]}});foljKort();if(latt||vantarBygge||visning||!(bilder%8)||!oppen())R.render(S,K);if(latt&&!--latt&&!vantarBygge)document.documentElement.classList.remove('bygger','startar');window.__bilder=++bilder};R.setAnimationLoop(rita);
window.__djur={...djur,K};window.__vy=q=>{Object.assign(f,q);return Object.assign(m,q)};window.__pa=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(K);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]};window.__info=()=>({byggen,ask:ask.vinkel(),ljud:ljud.lage,mossa:Math.min(...mossan),mal,zm,vantaHamt,vilar,stjarnor:stjarnor.visible,visning:!!visning,runt:rot.userData.runt.visible,fika:rot.userData.fika.visible,tag:rot.userData.bro.tag.ute(),minne:R.info.memory,zoom:zn,hojd:hn,x:cx,sol:ljus.intensity,dis:S.fog.density,vind:vind.styrka.value,...R.info.render,val:val.map(q=>{const p=q.p.clone().project(K);return[q.v,q.gammal,(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]})});
