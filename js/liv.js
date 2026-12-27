/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Rörelserna: det man just loggat växer upp, dopp plaskar, remsan landar på repet och årstiden blåser förbi när månaden byts.
import * as T from 'three';
import {steg} from './bas.js';
const ut=t=>1-(1-t)**3;
// Vågkam och skugga bredvid varandra: då syns ringen på både ljust och mörkt vatten.
export const ringgeo=()=>{const g=new T.RingGeometry(.86,1,72,4),p=g.attributes.position,c=[],a=new T.Color(0x24373c),b=new T.Color(0xf4fafa),f=new T.Color();for(let i=0;i<p.count;i++){f.copy(a).lerp(b,steg(.9,.96,Math.hypot(p.getX(i),p.getY(i))));c.push(f.r,f.g,f.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};
const RG=ringgeo(),platt=()=>{const m=new T.Mesh(RG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;return m};
// Varje sort: tid i sekunder, och en funktion från 0 till 1
function vaxa({g,hog,med}){return t=>{const e=ut(t);med?.(t*(2-t));g.visible=t>0;const b=e+Math.sin(t*Math.PI)*.05;const w=hog?1:Math.max(.001,e**1.4);g.scale.set(w,Math.max(.001,b),w)}}
// Det nya pekas ut innan det växer: en ljusring på marken och små ljus som stiger
const ljusbild=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d'),g=k.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#fffdf0ff');g.addColorStop(.3,'#ffe9a0c0');g.addColorStop(1,'#ffd87000');k.fillStyle=g;k.fillRect(0,0,64,64);return t=new T.CanvasTexture(c)}})();
// Räknas en halvmeter närmare än det är: gräs och ojämn mark skymmer inte ljuset, men det gör en klippa eller ett träd framför
const framfor=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 n=projectionMatrix*(mvPosition+vec4(0.,0.,min(.55,-mvPosition.z*.5),0.));gl_Position.z=n.z/n.w*gl_Position.w;}')};
const VIDD={traning:.95,somn:1.05,dopp:.6},FORE=.9,EFTER=1.1;
function markor({v,x,y=0,z}){const r=VIDD[v]||.42,G=new T.Group(),n=16,p=new Float32Array(n*3),g=new T.BufferGeometry(),l=[];g.setAttribute('position',new T.BufferAttribute(p,3));for(let i=0;i<n;i++){const a=i*2.4;l.push([Math.cos(a)*r*(.35+.65*Math.random()),Math.sin(a)*r*(.35+.65*Math.random()),Math.random(),.7+Math.random()*.6])}
  const mat=(o,q)=>({color:0xffe9a0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,onBeforeCompile:framfor,...q}),R=[0,1].map(k=>{const m=new T.Mesh(new T.RingGeometry(k?.9:.82,1,64),new T.MeshBasicMaterial(mat()));m.rotation.x=-Math.PI/2;m.position.y=.04;m.renderOrder=4;return m}),
    sken=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial(mat(0,{map:ljusbild()}))),P=new T.Points(g,new T.PointsMaterial(mat(0,{map:ljusbild(),size:.17})));sken.rotation.x=-Math.PI/2;sken.position.y=.03;sken.scale.setScalar(r*1.5);sken.renderOrder=4;P.frustumCulled=false;P.renderOrder=5;G.add(sken,...R,P);G.position.set(x,Math.max(y,-.09),z);G.visible=false;
  return{g:G,f(s,T1){G.visible=s>0&&s<T1;if(!G.visible)return;const in_=steg(0,.35,s),ut=1-steg(T1-EFTER,T1,s),a=in_*ut;R[0].scale.setScalar(r*(1.7-.7*steg(0,.8,s))+.03*Math.sin(s*4));R[0].material.opacity=.95*a;
    const q=s*.75%1;R[1].scale.setScalar(r*(1+q*.7));R[1].material.opacity=.6*(1-q)*a;sken.material.opacity=.4*a;
    l.forEach(([X,Z,f,h],i)=>{const t=(s*.42+f)%1;p[i*3]=X+Math.sin(s*2+i)*.05;p[i*3+1]=t*(.9+r)*h*1.3;p[i*3+2]=Z});g.attributes.position.needsUpdate=true;P.material.opacity=.95*a}}}
// Växten med sin ljusring: ringen först, sedan växer det långsamt, och ljuset dröjer kvar en stund
function utpekad(q,tid){const m=markor(q),v=vaxa(q),hela=FORE+tid+EFTER;return{g:m.g,tid:hela,lang:(FORE+tid+.35)/hela,f:t=>{const s=t*hela;m.f(s,hela);v(Math.max(0,Math.min(1,(s-FORE)/tid)))}}}
// Ringarna i vaken syns bara på det öppna vattnet: allt utanför den sågade kanten klipps bort
const iVaken=vak=>s=>{s.uniforms.vak={value:vak.map(q=>new T.Vector2(...q))};s.vertexShader='varying vec2 vPa;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvPa=(modelMatrix*vec4(transformed,1.)).xz;');
  s.fragmentShader=`varying vec2 vPa;uniform vec2 vak[${vak.length}];\n`+s.fragmentShader.replace('void main() {',`void main() {
bool inne=false;for(int i=0;i<${vak.length};i++){vec2 a=vak[i],b=vak[(i+1)%${vak.length}];if((a.y>vPa.y)!=(b.y>vPa.y)&&vPa.x<(b.x-a.x)*(vPa.y-a.y)/(b.y-a.y)+a.x)inne=!inne;}if(!inne)discard;`)};
function plask({x,z,is,vak}){const G=new T.Group(),n=80,v=[],p=new Float32Array(n*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  for(let i=0;i<n;i++){const a=Math.random()*6.3,r=.25+Math.random()*(is?.5:1);v.push([Math.cos(a)*r,1.5+Math.random()*2.1,Math.sin(a)*r])}
  const d=new T.Points(g,new T.PointsMaterial({color:0xeef7f8,size:.11,transparent:true,opacity:.9,depthWrite:false}));d.frustumCulled=false;const R=[0,1,2,3].map(platt);if(vak)for(const m of R)m.material.onBeforeCompile=iVaken(vak);G.add(d,...R);G.position.set(x,-.09,z);G.visible=false;
  return{g:G,f:t=>{G.visible=t>0&&t<1;const s=t*3.4;v.forEach(([a,b,c],i)=>{const y=b*s-4.9*s*s;p[i*3]=a*s;p[i*3+1]=y;p[i*3+2]=c*s});g.attributes.position.needsUpdate=true;d.material.opacity=.9*(1-steg(.7,1.1,s));d.visible=s<1.1;
    R.forEach((m,k)=>{const q=Math.max(0,Math.min(1,(t-k*.13)/(1-k*.13)));m.scale.setScalar(.1+ut(q)*(is?1.5-k*.15:2.8-k*.35));m.material.opacity=.85*(1-q)*Math.min(1,q*9)})}}}
// En kratta som drar en ny ring runt stenarna
// (två varv, det yttre strax efter)
function kratta({x,z,a,b}){const G=new T.Group(),R=[0,1].map(k=>{const m=new T.Mesh(new T.RingGeometry(.955,1,90),new T.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.07,z);G.add(m);return m});
  return{g:G,f:t=>R.forEach((m,k)=>{const q=Math.max(0,Math.min(1,(t-k*.22)/.78)),e=ut(q),i=k?0:.088;m.scale.set((a-i)*(.55+.45*e),(b-i)*(.55+.45*e),1);m.material.opacity=.85*Math.sin(Math.min(1,q*1.02)*Math.PI)})}}
// Remsan kommer singlande uppifrån och svänger ut på repet
function landa({r}){const h=r.position.clone(),q=r.rotation.clone();return t=>{const e=1-(1-Math.min(1,t/.72))**2,k=1-e,eft=t>.72?Math.exp(-(t-.72)*13)*Math.sin((t-.72)*46)*.55:0;r.visible=t>0;
  r.position.set(h.x+k*1.5+Math.sin(t*13)*.28*k,h.y+k*1.35,h.z+k*.8);r.rotation.y=q.y+k*Math.sin(t*9)*1.6;r.rotation.z=q.z+k*Math.sin(t*11)*.9+eft*.35;r.userData.extra=k*1.1*Math.sin(t*15)+eft;if(t>=1){r.position.copy(h);r.rotation.copy(q);r.userData.extra=0}}}
// Tar det nya i en månad och visar det. Det med tur visas plats för plats från vänster till höger, resten växer där det står utan att vyn rör sig. Ett tryck avbryter turen och låter allt växa klart.
export function byggVisning({rot,saker,till,skugga,smal}){
  const l=saker.map(q=>{const s=q.v==='tack'?{f:landa(q),tid:2.6}:q.moss?{f:t=>q.moss(t*(2-t)),tid:2.8}:q.g?q.tur?utpekad(q,q.v==='traning'?3.4:2.9):{f:vaxa(q),tid:q.v==='traning'?2.5:1.8}:q.v==='dopp'?{...plask(q),tid:3.4,lang:.6}:{...kratta(q),tid:3.4};if(s.g)rot.add(s.g);s.f(0);return{...s,tur:q.tur,v:q.v,x:q.x,y:q.y||0,z:q.z,t:0,ska:Infinity}}).sort((a,b)=>a.x-b.x),stopp=[];
  l.filter(q=>!q.tur).forEach((q,k,a)=>q.ska=.3+k*Math.min(.15,1.2/a.length));
  // Träd och små växter får var sitt stopp, annars drunknar det lilla
  for(const q of l.filter(q=>q.tur)){const s=stopp.at(-1);if(s&&(s[0].v==='traning')===(q.v==='traning')&&q.x-s[0].x<(!smal?4.5:q.z>0||s.some(k=>k.z>0)?1:2.4))s.push(q);else stopp.push([q])}
  // Många stopp går lite raskare, och nästa börjar innan det förra är helt klart
  let fart=Math.min(1.5,Math.max(1,.8+stopp.length*.12));let i=-1,nu=0,nasta=0,bild=0,paus=false;const mitt=(s,k)=>s.reduce((a,q)=>a+q[k],0)/s.length;
  return{
    // Vyn stannar. Det som inte hunnit börja väntar på vidare(). Ger falskt om inget väntar.
    vila(){const s=stopp[i];if(s&&s.every(q=>!q.t)){for(const q of s)q.ska=Infinity;i--}return paus=i<stopp.length-1},vidare(){paus=false;nasta=nu},
    avbryt(){fart=2;i=stopp.length;for(const q of l)q.ska=Math.min(q.ska,nu)},
    // Ger falskt när allt har vuxit klart
    steg(dt){nu+=dt*fart;if(!paus&&nu>=nasta&&i<stopp.length-1){const s=stopp[++i];till(mitt(s,'x'),mitt(s,'z'),mitt(s,'y'),s);s.forEach((q,k)=>q.ska=nu+.6+k*.25);nasta=nu+.6+Math.max(...s.map((q,k)=>k*.25+q.tid*(q.lang||.85)))}
      let kvar=0,ror=0;for(const q of l){if(q.t>=1)continue;kvar=1;if(nu<q.ska)continue;ror=1;q.t=Math.min(1,(nu-q.ska)/q.tid);q.f(q.t)}
      if(!kvar||ror&&bild++%4===0)skugga();return!!kvar}}}

// Årstiden blåser förbi. Vanliga element med färdiga banor, så att de rör sig även medan trädgården byggs.
const LOV='M2 10C6 3 15 1 22 9 15 17 7 17 2 10Z',LONN='M12 1l2.4 5 4.8-2-1.4 5.2L23 11l-5 2.4 1.6 4.6-5-1.2L12.4 23l-1.6-6.2-5.4 1.4L7 13.4 1 11l5.4-1.8L5 4l4.8 2z',BLAD='M12 3C18 5 20 13 12 21 4 13 6 5 12 3Z',SNO='M12 5a7 7 0 1 0 .01 0Z';
const SORT=[[SNO,22,.45,'#fff'],[SNO,22,.45,'#fff'],[LOV,8,.7,'#8d7a52','#a08c60'],[BLAD,24,.7,'#fbdfe8','#f6c9d8','#fff3f6'],[BLAD,15,.6,'#fff','#f3f7e4','#b9d58a'],[LOV,10,.75,'#6f9a45','#86ae55'],[LOV,10,.75,'#5f8d3c','#7da34c'],[LOV,11,.8,'#6b8f3e','#93a548'],[LOV,16,.85,'#7f9a3d','#d9a93a','#c8642c'],[LONN,24,1,'#c23a20','#e0702a','#e6a22c','#a82a1c'],[LOV,16,.9,'#8a5a34','#a8703a','#6f4a2e'],[SNO,18,.42,'#fff']];
export function blasForbi(man,hall){const y=document.getElementById('virvel');if(!y||y.childElementCount>40)return;const[form,antal,st,...farg]=SORT[man-1],W=innerWidth,H=innerHeight,sno=form===SNO;
  for(let i=0;i<antal;i++){const R=Math.random,s=(16+R()*16)*st,e=document.createElement('i');e.innerHTML=`<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${form}" fill="${farg[i%farg.length]}"/></svg>`;
    // Alla startar genast, men olika långt utanför kanten
    const fran=-30-R()*W*.75,till=W+60+R()*120,y0=R()*H*.85-H*.05,fall=H*(.08+R()*.24),b=18+R()*46,v=R()*360,k=[];for(let j=0;j<=6;j++){const t=j/6,x=fran+(till-fran)*t;k.push({transform:`translate3d(${(hall>0?W-x:x).toFixed(1)}px,${(y0+fall*t+Math.sin(t*7+i)*b).toFixed(1)}px,0) rotate(${(v+(sno?0:hall*-1)*t*(260+R()*300)).toFixed(0)}deg)`})}
    y.append(e);const a=e.animate(k,{duration:2300+R()*1700,easing:'linear',fill:'both'});a.onfinish=a.oncancel=()=>e.remove();
    if(!sno)e.firstChild.animate([{transform:'rotateY(0) rotateX(20deg)'},{transform:`rotateY(${360+R()*360}deg) rotateX(-20deg)`}],{duration:1500+R()*900,iterations:3})}}
