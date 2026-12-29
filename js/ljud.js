/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import {lager} from './lager.js';
// Ljuden: vatten vid bryggan, vind i lunden, porl och bamburöret vid mossan. Allt räknas fram här, inga filer hämtas. Avstängt tills man slår på det, och ihågkommet på enheten. Än så länge bara för den som är inloggad, aldrig bland de påhittade dagarna.
const K='tradgarden.ljud',klam=(a,b,x)=>Math.max(a,Math.min(b,x)),steg=(a,b,x)=>{const t=klam(0,1,(x-a)/(b-a));return t*t*(3-2*t)},mellan=(a,b)=>a+Math.random()*(b-a);
// Brus som går runt utan skarv
function brus(c,rosa,sek){const n=Math.floor(sek*c.sampleRate),o=Math.floor(.5*c.sampleRate),r=new Float32Array(n+o),B=c.createBuffer(1,n,c.sampleRate),u=B.getChannelData(0);let a=0,b=0,d=0;
  for(let i=0;i<n+o;i++){const w=Math.random()*2-1;if(rosa){a=.99765*a+w*.099046;b=.963*b+w*.2965164;d=.57*d+w*1.0526913;r[i]=(a+b+d+w*.1848)*.16}else r[i]=w*.4}
  for(let i=0;i<n;i++){const t=i<o?i/o:1;u[i]=i<o?r[i]*Math.sqrt(t)+r[n+i]*Math.sqrt(1-t):r[i]}return B}
// Hela ljudbilden mot ett sammanhang, så att den också går att räkna ut i förväg och mäta
export function byggLjudbild(c){const ut=c.createGain(),tak=c.createDynamicsCompressor();tak.threshold.value=-12;tak.ratio.value=8;ut.connect(tak).connect(c.destination);
  const R=brus(c,true,11),V=brus(c,false,7.3);
  const gang=(b,fart,...f)=>{const s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner();s.buffer=b;s.loop=true;s.playbackRate.value=fart;g.gain.value=0;let q=s;for(const[typ,hz,Q]of f){const l=c.createBiquadFilter();l.type=typ;l.frequency.value=hz;l.Q.value=Q;q=q.connect(l)}q.connect(g).connect(p).connect(ut);s.start(0,Math.random()*5);return{g:g.gain,p:p.pan}};
  const tall=gang(R,.9,['highpass',180,.4],['lowpass',900,.3]),lov=gang(V,.8,['highpass',1500,.4],['lowpass',5200,.3]),torr=gang(V,1.1,['bandpass',4300,.8]),vag=gang(R,1,['highpass',220,.5],['lowpass',1100,.4]),sorl=gang(V,.7,['bandpass',1250,.9]);
  // Ett litet rum runt bambun, så att slaget dröjer kvar mellan träden
  const eko=c.createConvolver(),E=c.createBuffer(2,Math.floor(1.3*c.sampleRate),c.sampleRate);for(let k=0;k<2;k++){const d=E.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){l+=(Math.random()*2-1-l)*.35;d[i]=l*Math.exp(-i/c.sampleRate*5)}}eko.buffer=E;const ekoG=c.createGain();ekoG.gain.value=.35;eko.connect(ekoG).connect(ut);
  const ton=(t,hz,till,tid,styrka,pan,mal=ut)=>{const o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(till,t+tid);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(styrka,t+.004);g.gain.exponentialRampToValueAtTime(.00005,t+tid);p.pan.value=pan;o.connect(g).connect(p).connect(mal);if(mal===ut&&tid<.13&&hz<1000)p.connect(eko);o.start(t);o.stop(t+tid+.02)};
  const slag=(t,s,pan)=>{for(const[hz,tid,k]of[[395,.12,1],[640,.075,.55],[1180,.045,.3]])ton(t,hz*1.04,hz,tid,s*k,pan);const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=V;f.type='bandpass';f.frequency.value=900;f.Q.value=1.2;g.gain.setValueAtTime(s*.8,t);g.gain.exponentialRampToValueAtTime(.0001,t+.03);n.connect(f).connect(g).connect(ut);g.connect(eko);n.start(t,Math.random()*5,.05)};
  const vagor=[];let nastaVag=0,nastaDroppe=0,nastaKluck=0,nastaSlag=null,by=.5,byMal=.5,byTid=0,slagen=0;
  const till=(p,v,t,s=.25)=>p.setTargetAtTime(v,t,s);
  return{ut,get slagen(){return slagen},steg(t,{x,upp=0,vind,is,trad,xBambu}){
    const nara=1-.45*upp,V0=1-steg(-10,-2.5,x),lund=steg(-13,-6,x)*(1-steg(3,10,x)),moss=steg(10,17.5,x),blas=klam(.35,1.7,.45+(vind??2.2)*.16);
    // Byar: vinden tar i och mojnar, aldrig i samma takt
    if(t>byTid){byTid=t+mellan(2.5,7);byMal=mellan(.25,1)}by+=(byMal-by)*.045;const b=blas*(.35+.65*by*by)*nara;
    till(tall.g,b*(.09+.21*lund+.07*moss),t,.4);till(lov.g,trad==='l'||trad==='s'?b*b*(.006+.055*lund+.025*moss):b*b*.012*moss,t,.4);till(torr.g,trad==='h'||trad==='s'?b*b*b*.09*lund:0,t,.3);till(tall.p,.35*Math.sin(t*.07),t);till(lov.p,.5*Math.sin(t*.05+1),t);
    // Vågor mot stolparna: var och en stiger fort och rinner undan
    const vatten=is?0:V0*nara;if(t>nastaVag){vagor.push({t,a:mellan(.35,1),l:mellan(1.1,2)});nastaVag=t+mellan(1.3,3.4)/Math.sqrt(blas);if(vagor.length>4)vagor.shift()}
    let h=.1;for(const v of vagor){const q=(t-v.t)/v.l;if(q>0&&q<1)h+=v.a*Math.sin(Math.PI*Math.pow(q,.55))}till(vag.g,vatten*h*.3,t,.09);till(vag.p,klam(-.7,.7,(-11-x)/14),t);
    if(vatten>.05&&t>nastaKluck){nastaKluck=t+mellan(.5,2.6);const n=1+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const hz=mellan(260,520);ton(t+.05+i*mellan(.07,.16),hz,hz*mellan(1.25,1.7),mellan(.05,.11),vatten*mellan(.012,.04),klam(-.8,.8,(-11-x)/14+mellan(-.3,.3)))}}
    // Porl vid dammen
    const porl=is?0:moss*nara,pan=klam(-.7,.7,(xBambu-x)/12);till(sorl.g,porl*.02*(1+.4*Math.sin(t*.9)),t);till(sorl.p,pan,t);
    if(porl>.05)while(nastaDroppe<t+.12){nastaDroppe=Math.max(nastaDroppe,t)+mellan(.03,.17);const hz=mellan(520,1500);ton(nastaDroppe,hz,hz*mellan(1.15,1.5),mellan(.03,.075),porl*mellan(.004,.02),klam(-.9,.9,pan+mellan(-.25,.25)))}
    // Bamburöret: ett slag en stund efter att man kommit dit, sedan ungefär en gång i minuten. Fryser det är det tyst.
    if(porl<.3)nastaSlag=null;else if(nastaSlag==null)nastaSlag=t+mellan(4,8);else if(t>=nastaSlag){slag(t+.02,.2*porl,pan);slag(t+.2,.04*porl,pan);nastaSlag=t+mellan(40,75);slagen++}}}}
let pa=false,c=null,bild=null,sist=0,sov=0,stannar=false,vilar=false;try{pa=localStorage.getItem(K)==='1'}catch{}
const egna=()=>lager.lage==='moln'||lager.lage==='lokal',nyc=()=>globalThis.AudioContext||globalThis.webkitAudioContext;
// Telefonen släpper bara fram ljud efter ett tryck
function vack(){if(!pa||vilar||!egna()||document.hidden||!nyc())return;clearTimeout(sov);
  if(!c){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{} // blandas med musik och följer ljudlöst läge
    c=new(nyc())();bild=byggLjudbild(c);bild.ut.gain.value=0}
  if(c.state!=='running')c.resume().catch(()=>{});bild.ut.gain.cancelScheduledValues(c.currentTime);bild.ut.gain.setTargetAtTime(1,c.currentTime,.7)}
function tyst(tid=.35){if(!c)return;bild.ut.gain.cancelScheduledValues(c.currentTime);bild.ut.gain.setTargetAtTime(0,c.currentTime,tid);clearTimeout(sov);sov=setTimeout(()=>c.suspend().catch(()=>{}),tid*5000)}
for(const h of['pointerup','touchend','click','keydown'])addEventListener(h,e=>{if(pa&&!e.target.closest?.('input:not([type=checkbox]),textarea')&&(!c||c.state!=='running'))vack()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>document.hidden?tyst(.08):c&&vack());
export const ljud={finns:()=>!!nyc(),get pa(){return pa},get lage(){return c?c.state:'inget'},// Tyst medan man skriver i dagen, så att telefonen inte har ljudet igång när tangentbordet ska upp
  vila(v){vilar=v;v?tyst(.05):c&&vack()},satt(v){pa=v;try{v?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch{}v?vack():tyst()},
  steg(q){if(!pa||!c||c.state!=='running')return;if(!egna()){if(!stannar){stannar=true;tyst()}return}stannar=false;if(c.currentTime-sist<.09&&c.currentTime>=sist)return;sist=c.currentTime;bild.steg(sist,q())}};
// Raden i inställningarna
export function ljudVy({el}){const b=el('input',{type:'checkbox',id:'m-ljud',className:'vaxel',checked:pa});b.setAttribute('role','switch');b.onchange=()=>ljud.satt(b.checked);
  return el('div',{},el('div',{className:'prad'},el('label',{htmlFor:'m-ljud'},b,'Ljud i trädgården')),el('p',{textContent:'Vatten vid bryggan, vind i lunden och bambu vid mossan.'}))}
