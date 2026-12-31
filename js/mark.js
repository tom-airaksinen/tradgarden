/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import * as T from 'three';
import {Water} from '../vendor/Water.js';
import {DROPPAR,pavatten} from './vader.js';
import {fbm,brus,steg,mix,slump} from './bas.js';
// Ryōan-ji mäter cirka 25 × 10 meter. Här är den i skala 0,584 med samma proportioner.
const SK=.584;export const GRUS={x0:2.6,x1:17.2,z0:.8-10*SK,z1:.8};
export const DX=5; // mossträdgården ligger så här mycket längre åt höger än dess egna mått
export const strandX=z=>-8.3+Math.sin(z*.7)*.45+Math.sin(z*.23+1)*.5;
export const BRYGGA={x:-8,z:-2.6,dx:-.86,dz:-.51,l:7.4,y:.24};
// Dammen i mossan: mjukt sammansmälta cirklar. Negativt värde = vatten.
export const DAMM=[[17,-1.5,2.1],[19.8,-2.4,1.9],[15.9,-3.9,1.1],[18.3,-5.7,1.4]].map(q=>[q[0]+DX,q[1],q[2]]);
export const BRO={x:18.6+DX,z:-4.35,l:3.4};
export function damm(x,z){let d=9;for(const q of DAMM){const e=Math.hypot(x-q[0],(z-q[1])*1.15)-q[2],k=Math.max(0,.9-Math.abs(d-e))/.9;d=Math.min(d,e)-k*k*.225}return d+(fbm((x-DX)*1.3+60,z*1.3)-.5)*.5}
// Bron står med ändarna på land: en udde i väster, och öppet vatten under valvet. Skilt från damm() så att nätternas mossa behåller sina platser.
const kapsel=(x,z,a,b,c,d)=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,z-b-v*t)};
export function strandkant(x,z){let d=damm(x,z);if(Math.abs(x-BRO.x)>5||Math.abs(z-BRO.z)>3)return d;const n=(fbm(x*1.7+31,z*1.7)-.5)*.5;
  d=Math.min(d,kapsel(x,z,BRO.x-.05,BRO.z+1.1,BRO.x-.1,BRO.z-1.1)-.8+n);return Math.max(d,.95-kapsel(x,z,BRO.x-2.05,BRO.z+.2,BRO.x-3.1,BRO.z-1)+n,.8-kapsel(x,z,BRO.x+2.1,BRO.z-.2,BRO.x+2.9,BRO.z-.4)+n)}
const FASTE=[-1,1].map(q=>[BRO.x+q*2*Math.cos(.12),BRO.z-q*2*Math.sin(.12)]);
export function hojd(x,z){
  const s=strandX(z),land=steg(s-1.5,s+.7,x);
  let y=(fbm(x*.32,z*.32)-.35)*.55*steg(-7.6,-5.5,x);
  const kant=Math.max(GRUS.x0-x,x-GRUS.x1,GRUS.z0-z,z-GRUS.z1);
  y*=steg(0,1.8,kant);
  y+=steg(12.6+DX,15+DX,x)*fbm(x*.6+4,z*.6)*.5;
  if(x>12.6+DX){const k=steg(12.6+DX,13.6+DX,x);y=mix(y,Math.max(y,.1),k)*mix(1,steg(3.1,.8,z)*.9+.1,k);y=mix(y,mix(-.7,y,steg(-.55,.6,strandkant(x,z))),k);for(const[a,b]of FASTE)y=mix(y,.2,steg(.95,.3,Math.hypot(x-a,z-b)))}
  else y*=steg(2.6,.6,z);
  return mix(-1,y,land);
}
// Stengången, från en större trampsten vid verandan till bryggan, med jämna steg.
export const STIG=[[-2.25,2.93]];
{const P=[[-2.25,2.93],[-2.42,2.2],[-2.75,1.65]];for(let i=2;i<=24;i++){const t=i/24;P.push([mix(-2.6,-7.7,t)+Math.sin(t*6)*.35,mix(1.7,-2.3,t)+Math.sin(t*4.2)*.55])}
  let kvar=.66;for(let i=1;i<P.length;i++){let[a,b]=P[i-1];const[c,d]=P[i];for(;;){const l=Math.hypot(c-a,d-b);if(l<kvar){kvar-=l;break}a+=(c-a)*kvar/l;b+=(d-b)*kvar/l;STIG.push([a,b]);kvar=.57}}}
// Fem grupper, femton stenar: 5-2-3-2-3 från vänster. Lägena är avlästa ur planen i Van Tonder, Lyons och Ejima,
// "Visual structure of a Japanese Zen garden" (Nature 2002), formerna ur foton. Meter i verkligheten: från vänster, från muren, längd, djup, höjd, form, färg, vridning.
const RY=[
 [[2.8,4.8,1.85,1.35,1.6,'topp',0x7d6a58,.1],[1.75,4.95,1.25,.8,.7,'block',0x4f504c,-.35],[3.75,4.45,.6,.5,.32,'rund',0x6b6a62,.4],[1.4,5.95,1,.62,.11,'hall',0x7c7f80,.3],[4.9,5.03,.75,.5,.1,'hall',0x85827a,-.2]],
 [[8.8,.95,1.95,.72,.62,'as',0x84705a,-.06],[7.7,1.4,.5,.42,.42,'rund',0x74746c,.5]],
 [[14.7,3.6,.85,.6,1.05,'topp',0x59605c,.2],[15.5,3.15,1.05,.5,.36,'rund',0x5c5c55,.1],[15.3,4.05,.6,.42,.3,'rund',0x90989c,-.3]],
 [[17.9,2.85,1.6,.8,.52,'as',0x5b5b57,.05],[19.15,2.93,.68,.52,.72,'kub',0x4a4d4b,.12]],
 [[19.3,7.1,2.1,1.25,1,'as',0x7b685c,.08],[18.2,7.65,.85,.5,.16,'hall',0x85898a,-.1],[20.4,6.75,.7,.45,.17,'hall',0x797d7d,.3]]];
const px=u=>GRUS.x0+u*SK,pz=v=>GRUS.z0+v*SK;
export const STENAR=RY.map(g=>g.map(q=>({x:px(q[0]),z:pz(q[1]),l:q[2]*SK,d:q[3]*SK,h:q[4]*SK,form:q[5],farg:q[6],rot:q[7]})));
// Mossöarna: mitt och halvaxlar. Den första gruppens två hällar ligger direkt i gruset.
export const MOSSA=[[2.75,4.9,1.75,1.15],[8.25,1.12,1.85,.72],[15.1,3.6,1.25,.85],[18.4,2.95,1.45,.72],[19.3,7.15,2,1.2]].map(q=>({x:px(q[0]),z:pz(q[1]),a:q[2]*SK,b:q[3]*SK}));
const BAR=[STENAR[0][3],STENAR[0][4]].map(q=>({x:q.x,z:q.z,a:q.l*.56,b:q.d*.56}));
const oval=(q,x,z)=>{const X=(x-q.x)/q.a,Z=(z-q.z)/q.b,k=Math.hypot(X,Z);return k<.01?-q.b:k*(k-1)/Math.hypot(X/q.a,Z/q.b)};
// Ett utsnitt ur en form: toppen smalnar av, åsen är låg och lång, kuben har plan ovansida, hällen ligger nästan i marken.
const fyll=(v,k)=>Math.sign(v)*Math.abs(v)**k,PROFIL={topp:(X,Y,Z)=>{const y=fyll(Y,.7);return[fyll(X,.8)*(1-.34*steg(.1,1,y))+.06*y,y*(1-.16*Math.abs(X+.2)),fyll(Z,.8)*(1-.35*steg(.1,1,y))]},as:(X,Y,Z)=>{const y=fyll(Y,.55);return[fyll(X,.85),y*(1-.3*Math.abs(X-.2)+.09*Math.sin(X*7)),fyll(Z,.8)*(1-.35*Math.max(0,y))]},kub:(X,Y,Z)=>{const k=v=>Math.sign(v)*Math.abs(v)**.42;return[k(X)*.84,Math.min(k(Y),.9)+.05*X,k(Z)*.84]},block:(X,Y,Z)=>[X*(1-.3*Math.max(0,Y)),Y*(1+.35*X),Z],hall:(X,Y,Z)=>[X,Math.min(Y,.62),Z],rund:(X,Y,Z)=>[X,Y,Z]};
function ryosten(q,fro){
  const g=new T.IcosahedronGeometry(1,q.l>.6?22:12),p=g.attributes.position,c=[],k=new T.Color(q.farg),lj=new T.Color(q.farg).lerp(new T.Color(0xb9ada0),.45),m=new T.Color(0x59703a),f=new T.Color(),a=slump(fro)()*50,H=new Map();
  for(let i=0;i<p.count;i++){const ux=p.getX(i),uy=p.getY(i),uz=p.getZ(i),n1=fbm(ux*2+uy*.7+a+9,uz*2+uy*2.6+a),n2=fbm(ux*4.5+uy*2+a+20,uy*8+uz*4+20),n3=fbm(ux*13+a+30,uy*15+uz*13+30);
    // Bruten yta: djupa sprickor där bruset ligger nära mitten
    const spr=q.form==='hall'?0:.09*steg(.07,0,Math.abs(n2-.5)),b=.72+.4*n1+.18*n2+.05*n3-spr,[X,Y,Z]=PROFIL[q.form](ux,uy,uz);
    p.setXYZ(i,X*b*q.l/2*1.02,Math.max(-.12,Y*b*q.h*1.02),Z*b*q.d/2*1.02);
    f.copy(k).lerp(lj,steg(.45,.75,n1)*.8).multiplyScalar(.62+.65*n2+.2*n3-spr*3.5).lerp(m,steg(.1,-.06,uy-.12*n2)*.7);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  const nm=g.attributes.normal,ny=i=>p.getX(i).toFixed(4)+p.getY(i).toFixed(4)+p.getZ(i).toFixed(4);
  for(let i=0;i<p.count;i++){const n=ny(i),v=H.get(n)||[0,0,0];v[0]+=nm.getX(i);v[1]+=nm.getY(i);v[2]+=nm.getZ(i);H.set(n,v)}
  for(let i=0;i<p.count;i++){const v=H.get(ny(i)),l=Math.hypot(...v)||1;nm.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));o.position.set(q.x,.03,q.z);o.rotation.y=q.rot;o.castShadow=o.receiveShadow=true;return o}
export function sten(x,y,z,r,h,fro,farg=0x77756c){
  const g=new T.IcosahedronGeometry(1,r>.4&&h>.2?14:7),p=g.attributes.position,c=[],k=new T.Color(farg),m=new T.Color(0x59703a),f=new T.Color();
  const s=slump(fro),a=s()*50,rot=s()*3;
  for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
    const b=.72+.42*fbm(X*1.3+a+9,Z*1.3+Y*1.7+a)+.13*fbm(X*5+a+20,Z*5+Y*6+20)+.05*fbm(X*14+a+30,Z*14+Y*16+30);
    p.setXYZ(i,X*b*r*1.15,Math.max(-.3,Y*b)*h*1.2,Z*b*r*.9);
    f.copy(k).multiplyScalar(.7+.6*fbm(X*5+a+20,Y*5+Z*4+20)).lerp(m,steg(.12,-.12,Y-.1*brus(X*5+9,Z*5+9))*.8);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  // Ikosaedern delar inte hörn mellan ytorna: slå ihop normalerna så att stenen blir slät.
  const nm=g.attributes.normal,H=new Map(),ny=i=>p.getX(i).toFixed(3)+p.getY(i).toFixed(3)+p.getZ(i).toFixed(3);
  for(let i=0;i<p.count;i++){const k=ny(i),v=H.get(k)||[0,0,0];v[0]+=nm.getX(i);v[1]+=nm.getY(i);v[2]+=nm.getZ(i);H.set(k,v)}
  for(let i=0;i<p.count;i++){const v=H.get(ny(i)),l=Math.hypot(...v)||1;nm.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=o.receiveShadow=true;return o}
// Nya nätter (med ny: numret i vaxt) breder ut sig från mitten. Varje punkt minns färg och höjd utan dem, och skuggaren blandar.
const VAXT=32,mossvax=vaxt=>s=>{s.uniforms.vaxt=vaxt;s.vertexShader=`attribute vec4 fore;attribute vec2 nar;uniform float vaxt[${VAXT}];float hur(){return nar.x<0.?1.:smoothstep(nar.y*.75,nar.y*.75+.4,vaxt[int(nar.x+.5)]*1.15);}\n`+s.vertexShader
  .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=mix(fore.rgb,vColor.rgb,hur());').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(vec3(0.,1.,0.),objectNormal,hur()));').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y=mix(fore.a,transformed.y,hur());')};
export function mark(sas,natter){const nya=natter.filter(q=>q.ny!=null),fore=nya.length?[]:null,nar=[],vaxt={value:new Array(VAXT).fill(1)};
  const g=new T.PlaneGeometry(74,32,520,300);g.rotateX(-Math.PI/2);g.translate(10,0,-10.5);
  const p=g.attributes.position,c=[],gr=new T.Color(sas.gras),jord=new T.Color(0x584a36),mo=new T.Color(0x4a6628),mo2=new T.Color(0x75893a),dy=new T.Color(0x3f4030),f=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=hojd(x,z);
    const n=fbm(x*1.7+30,z*1.7+30),fin=brus(x*9,z*9);
    f.copy(gr).multiplyScalar(.62+.6*n+.16*fin);
    const iM=steg(12.3+DX,13.4+DX,x+n*.6);
    let innan=null,vilken=-1,langt=1;if(iM>0){let t=.18,t0=.18;for(const q of natter){const d=Math.hypot(x-q.x,z-q.z),a=steg(q.r,q.r*.25,d)*1.1;t+=a;if(q.ny==null)t0+=a;else if(d/q.r<langt){langt=d/q.r;vilken=q.ny}}
      const tathet=t=>steg(.42,.62,t*.75+n*.45-.05),m=tathet(t);const bas=jord.clone().lerp(mo,steg(.3,.6,n)*.62).multiplyScalar(.72+.4*n+.22*fin);
      const mm=mo.clone().lerp(mo2,steg(.35,.7,fbm(x*.9,z*.9+50))).multiplyScalar(.72+.35*fin+.25*n);
      const hog=iM*(.07+.1*brus(x*2.6,z*2.6)+.025*fin);if(vilken>=0){const m0=tathet(t0);innan={f:f.clone().lerp(bas.clone().lerp(mm,m0),iM),y:y+m0*hog}}
      f.lerp(bas.lerp(mm,m),iM);y+=m*hog}
    if(x<strandX(z)+1||iM>0){f.lerp(dy,steg(.03,-.12,y));innan?.f.lerp(dy,steg(.03,-.12,innan.y))}
    if(fore){const q=innan?.f||f;fore.push(q.r,q.g,q.b,innan?innan.y:y);nar.push(vilken,langt)}
    p.setY(i,y);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  // Finkornig struktur som upprepas, annars ser marken suddig ut på nära håll.
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const k=cv.getContext('2d');k.fillStyle='#d6d6d6';k.fillRect(0,0,N,N);const s=slump('strå');
  for(let i=0;i<15000;i++){const X=s()*N,Y=s()*N,l=150+s()*105|0,a=s()*6.3,q=2+s()*5;k.strokeStyle=`rgba(${l},${l},${l},.55)`;k.lineWidth=1+s();for(const dx of[0,N,-N])for(const dy of[0,N,-N]){if(X+dx<-9||X+dx>N+9||Y+dy<-9||Y+dy>N+9)continue;k.beginPath();k.moveTo(X+dx,Y+dy);k.lineTo(X+dx+Math.cos(a)*q,Y+dy+Math.sin(a)*q);k.stroke()}}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(74/1.7,32/1.7);t.anisotropy=8;
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,map:t,color:new T.Color(1.25,1.25,1.25)}));o.receiveShadow=true;if(fore){g.setAttribute('fore',new T.Float32BufferAttribute(fore,4));g.setAttribute('nar',new T.Float32BufferAttribute(nar,2));o.material.onBeforeCompile=mossvax(vaxt)}
  o.userData.vaxt=vaxt.value;return o}
export function grus(ringar){ // ringar[g] = antal krattade ringar runt grupp g
  const G=new T.Group(),B=GRUS.x1-GRUS.x0,D=GRUS.z1-GRUS.z0,W=innerWidth<800?2048:3072,H=Math.round(W*D/B),cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const bv=document.createElement('canvas');bv.width=W;bv.height=H;
  const c=cv.getContext('2d'),b=bv.getContext('2d'),ci=c.createImageData(W,H),bi=b.createImageData(W,H),v=.088,s=slump('grus');
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=GRUS.x0+i/W*B,z=GRUS.z0+j/H*D;let a=Math.cos(z/v*Math.PI*2);
    let dm=9,gm=0;for(let g=0;g<5;g++){const d=oval(MOSSA[g],x,z);if(d<dm){dm=d;gm=g}}const db=Math.min(oval(BAR[0],x,z),oval(BAR[1],x,z));
    const o=dm,R=ringar[gm]*v;if(o<R)a=-Math.cos(o/v*Math.PI*2);else if(o<R+.02&&R)a=-1;else if(db<v)a=-Math.cos(db/v*Math.PI*2);
    const kant=Math.min(x-GRUS.x0,GRUS.x1-x,z-GRUS.z0,GRUS.z1-z);if(kant<.22)a=.2;
    const korn=s(),h=a*.5+.5,k=(j*W+i)*4,l=(196+h*17+(korn-.5)*46);
    ci.data[k]=l;ci.data[k+1]=l*.985;ci.data[k+2]=l*.94;ci.data[k+3]=255;const kn=dm+.1*(fbm(x*5,z*5)-.5);if(kn<0){const g=.62+.5*fbm(x*9,z*9)+(korn-.5)*.35;ci.data[k]=84*g;ci.data[k+1]=98*g;ci.data[k+2]=42*g}
    bi.data[k]=bi.data[k+1]=bi.data[k+2]=h*200+korn*50;bi.data[k+3]=255;if(kn<0)bi.data[k]=bi.data[k+1]=bi.data[k+2]=170+korn*85}
  c.putImageData(ci,0,0);b.putImageData(bi,0,0);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const u=new T.CanvasTexture(bv);u.anisotropy=16;
  const m=new T.Mesh(new T.PlaneGeometry(B,D),new T.MeshStandardMaterial({map:t,bumpMap:u,bumpScale:3.5,roughness:1}));
  m.rotation.x=-Math.PI/2;m.position.set((GRUS.x0+GRUS.x1)/2,.045,(GRUS.z0+GRUS.z1)/2);m.receiveShadow=true;G.add(m);
  const km=new T.MeshStandardMaterial({color:0x9a978d,roughness:1});
  for(const[x,z,w,d]of[[GRUS.x0,(GRUS.z0+GRUS.z1)/2,.16,D],[(GRUS.x0+GRUS.x1)/2,GRUS.z0-.16,B+.7,.34],[GRUS.x1+.2,GRUS.z0+1.7,.26,4.4],[GRUS.x1,(GRUS.z0+GRUS.z1)/2,.16,D]]){const k=new T.Mesh(new T.BoxGeometry(w,.14,d),km);k.position.set(x,.03,z);k.receiveShadow=true;G.add(k)}
  // Kantstenen mot verandan ligger i block, inget riktigt likt det andra
  for(const z of[GRUS.z1,GRUS.z1+.72])for(let x=GRUS.x0-.15;x<GRUS.x1+.1;){const w=Math.min(1.15+s()*.8,GRUS.x1+.15-x),k=new T.Mesh(new T.BoxGeometry(w-.014,.14,.2),new T.MeshStandardMaterial({color:new T.Color(0x9a978d).offsetHSL((s()-.5)*.03,(s()-.5)*.03,(s()-.5)*.11),roughness:1}));k.position.set(x+w/2,.03+(s()-.5)*.012,z+(s()-.5)*.008);k.receiveShadow=true;G.add(k);x+=w}
  STENAR.forEach((g,i)=>g.forEach((q,j)=>G.add(ryosten(q,`s${i}${j}`))));
  // Leran i muren har mörknat ojämnt, som i Ryōan-ji.
  const lc=document.createElement('canvas');lc.width=1024;lc.height=160;const l=lc.getContext('2d'),li=l.createImageData(1024,160);
  for(let j=0;j<160;j++)for(let i=0;i<1024;i++){const n=fbm(i*.012,j*.03)*.7+fbm(i*.05,j*.012+9)*.3,k=(j*1024+i)*4,fl=steg(.5,.72,fbm(i*.006+5,j*.006+1)*.75+fbm(i*.06,j*.004+3)*.25),d=(.62+.5*n)*(1-.6*fl)*(j<14?.6:1)*(1-.25*steg(110,160,j));li.data[k]=164*d;li.data[k+1]=138*d;li.data[k+2]=104*d;li.data[k+3]=255}
  l.putImageData(li,0,0);const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;
  const lm=new T.MeshStandardMaterial({map:lt,roughness:1}),tak=new T.MeshStandardMaterial({color:0x4d443d,roughness:1}),stolpe=new T.MeshStandardMaterial({color:0x6f6452,roughness:1});
  const mur=(x,z,w,ry)=>{const q=new T.Group(),v=new T.Mesh(new T.BoxGeometry(w,1.52,.3),[km,km,km,km,lm,lm]);v.position.y=.76;q.add(v);
    // Muren går ända upp under taket: gaveltrekant, hammarband och små sparrar
    const gs=new T.Shape([new T.Vector2(-.36,1.4),new T.Vector2(.36,1.4),new T.Vector2(.36,1.425),new T.Vector2(0,1.63),new T.Vector2(-.36,1.425)]),gg=new T.ExtrudeGeometry(gs,{depth:w+.3,bevelEnabled:false});gg.translate(0,0,-(w+.3)/2);gg.rotateY(Math.PI/2);q.add(new T.Mesh(gg,stolpe));
    {const n=Math.round(w/.3),o=new T.InstancedMesh(new T.BoxGeometry(.05,.06,.98),tak,n+1),m=new T.Matrix4();for(let i=0;i<=n;i++)o.setMatrixAt(i,m.setPosition((i/n-.5)*(w+.2),1.375,0));q.add(o)}
    for(const s of[-1,1]){const t=new T.Mesh(new T.BoxGeometry(w+.5,.09,.78),tak);t.position.set(0,1.5,s*.3);t.rotation.x=s*.5;q.add(t)}
    const n=new T.Mesh(new T.CylinderGeometry(.08,.08,w+.34,8),tak);n.rotation.z=Math.PI/2;n.position.y=1.7;q.add(n);
    for(const s of[-1,1])for(let i=0;i<4;i++){const t=new T.Mesh(new T.BoxGeometry(w+.5,.012,.012),new T.MeshStandardMaterial({color:0x37322d}));t.position.set(0,1.641-i*.077,s*(.14+i*.14));q.add(t)}
    for(let i=0,n=Math.round(w/1.75);i<=n;i++){const t=new T.Mesh(new T.BoxGeometry(.075,1.42,.34),stolpe);t.position.set((i/n-.5)*(w-.05),.71,0);q.add(t)}
    q.traverse(o=>{o.castShadow=o.receiveShadow=true});q.position.set(x,0,z);q.rotation.y=ry;return q};
  G.add(mur((GRUS.x0+GRUS.x1)/2,GRUS.z0-.45,B+.9,0),mur(GRUS.x1+.45,GRUS.z0+1.7,4.6,Math.PI/2));
  {const n=700,o=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.8}),n),d=new T.Object3D(),f=new T.Color();
  for(let i=0;i<n;i++){const r=.035+s()*.035;d.position.set(mix(GRUS.x0,GRUS.x1,s()),.02+s()*.03,GRUS.z1+.13+s()*.46);d.scale.set(r*1.3,r*.7,r);d.rotation.set(s(),s()*6,s());d.updateMatrix();o.setMatrixAt(i,d.matrix);f.setHSL(.58,.05,.07+s()*.17);o.setColorAt(i,f)}o.receiveShadow=o.castShadow=true;G.add(o)}
  return G}
// En enda vattenyta med tre delar: viken, dammen och vattnet bakom skogen. Då räcker en spegling.
function yta(){const a=new T.PlaneGeometry(130,140);a.translate(0,-15,0);const b=new T.PlaneGeometry(10.5,11);b.translate(69+18.2+DX,-50+3.2,0);const e=new T.PlaneGeometry(66,78);e.translate(69+29,16,0);const g=new T.BufferGeometry(),n={position:3,normal:3,uv:2};
  for(const k in n)g.setAttribute(k,new T.Float32BufferAttribute([...a.attributes[k].array,...b.attributes[k].array,...e.attributes[k].array],n[k]));g.setIndex([...a.index.array,...[...b.index.array].map(i=>i+4),...[...e.index.array].map(i=>i+8)]);return g}
// Den öppna vattenytan görs en gång och återanvänds: speglingen håller en stor bild i grafikminnet
let oppet=null;
export function vatten(sas,mobil){if(!sas.is&&oppet)return oppet;
  if(sas.is){const cv=document.createElement('canvas');cv.width=cv.height=512;const c=cv.getContext('2d'),im=c.createImageData(512,512);
    for(let j=0;j<512;j++)for(let i=0;i<512;i++){const n=fbm(i*.02,j*.02),k=(j*512+i)*4;im.data[k]=150+70*n;im.data[k+1]=165+65*n;im.data[k+2]=175+60*n;im.data[k+3]=255}
    c.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(9,9);
    const m=new T.Mesh(yta(),new T.MeshStandardMaterial({map:t,roughness:.45}));m.rotation.x=-Math.PI/2;m.position.set(-69,-.12,-50);m.receiveShadow=true;return m}
  const N=256,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d'),im=c.createImageData(N,N),s=slump('vag'),w=[];
  for(let i=0;i<46;i++){const f=1+Math.floor(s()*13);w.push([Math.round((s()-.5)*2*f),Math.round((s()-.5)*2*f),s()*6.3,1/(1+f*.35)])}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,b=0;for(const q of w){const t=Math.cos((q[0]*i+q[1]*j)/N*Math.PI*2+q[2])*q[3];a+=q[0]*t;b+=q[1]*t}
    const k=(j*N+i)*4;im.data[k]=128+a*2.6;im.data[k+1]=128+b*2.6;im.data[k+2]=235;im.data[k+3]=255}
  c.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;
  const o=new Water(yta(),{textureWidth:mobil?576:768,textureHeight:mobil?576:768,waterNormals:t,sunColor:0xffffff,waterColor:0x1c3a3a,distortionScale:1.3,fog:true});
  o.material.uniforms.size.value=2.2;
  // Speglingen har en fast ljusgrå grundton i three.js; på natten måste den dämpas.
  o.material.uniforms.natt={value:1};const fs=o.material.fragmentShader;
  // Två av vågorna är längre än hela trädgården. De krusar inget utan skjuter hela spegelbilden i sidled, bort från stegen och stolparna.
  // Kortare vågor i stället, och mest rörelse på höjden, som i riktigt vatten.
  o.material.fragmentShader=[['vec3 outgoingLight = albedo;','vec3 outgoingLight = albedo*natt;if(regn>0.){float kam=clamp(dr.z,0.,1.),ljus=smoothstep(.05,.15,dot(outgoingLight,vec3(.333)));outgoingLight=mix(outgoingLight,outgoingLight*.3,kam*ljus*.75)+fogColor*.5*kam*(1.-ljus);}'],['vec3 diffuseLight = vec3(0.0);','vec3 dr=regn>0.?droppar(worldPosition.xz):vec3(0.);surfaceNormal=normalize(surfaceNormal+vec3(dr.x,0.,dr.y)*.6);vec3 diffuseLight = vec3(0.0);'],['uv / vec2( 8907.0, 9803.0 )','uv / vec2( 47.0, 53.0 )'],['uv / vec2( 1091.0, 1027.0 )','uv / vec2( 61.0, 67.0 )'],['* distortionScale;','* distortionScale * vec2(.22,.42);']]
    .reduce((f,[a,b])=>{if(!f.includes(a))throw Error('Water.js har ändrats');return f.replace(a,b)},'uniform float natt;\n'+DROPPAR+fs);Object.assign(o.material.uniforms,pavatten);
  // Mjuka kanter, och fler bildpunkter när man zoomar in
  o.renderTarget.samples=4;const bas=mobil?576:768;let skarp=false;o.userData.zoom=z=>{const v=skarp?z>1.3:z>1.7;if(v!==skarp){skarp=v;const n=v?bas*2:bas;o.renderTarget.setSize(n,n)}};o.rotation.x=-Math.PI/2;o.position.set(-69,-.12,-50);o.userData.behall=1;return oppet=o}
export function brygga(){
  const G=new T.Group(),s=slump('brygga'),b=BRYGGA,tr=new T.Color(0x857868),P0=b.l-3.2; // sista tre metrarna är en bredare plattform
  const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);G.add(o);return o},st=new T.MeshStandardMaterial({color:0x5d5245,roughness:1}),jarn=new T.MeshStandardMaterial({color:0x2b2f31,metalness:.4,roughness:.5}),rf=new T.MeshStandardMaterial({color:0xb4babd,metalness:.55,roughness:.4});
  for(let i=0;i<b.l/.135;i++){const x=i*.135,br=x>P0?2.5:1.4;add(new T.BoxGeometry(.122,.045,br),new T.MeshStandardMaterial({color:tr.clone().multiplyScalar(.75+.4*s()),roughness:.95}),x,b.y+(s()-.5)*.006,0)}
  for(let i=0;i<4;i++)for(const q of[-1,1])add(new T.CylinderGeometry(.075,.085,1.7,10),st,.9+i*2,-.62,q*(i>1?1.05:.55));
  for(const q of[-.6,.6])add(new T.BoxGeometry(b.l,.14,.07),st,b.l/2,b.y-.09,q);
  const racke=p=>{for(let i=0;i<p.length-1;i++){const A=new T.Vector3(p[i][0],b.y+.95,p[i][1]),B=new T.Vector3(p[i+1][0],b.y+.95,p[i+1][1]),L=A.distanceTo(B),n=Math.max(1,Math.round(L/1.15));
      const r=add(new T.CylinderGeometry(.026,.026,L,8),jarn,0,0,0);r.position.copy(A).lerp(B,.5);r.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());
      for(let k=0;k<=n;k++){const c=A.clone().lerp(B,k/n);add(new T.CylinderGeometry(.02,.02,.95,8),jarn,c.x,b.y+.475,c.z)}}};
  const S0=P0+.75,S1=S0+.85; // öppningen vid badstegen
  racke([[.7,-.68],[P0,-.68],[P0,-1.22],[b.l-.1,-1.22],[b.l-.1,1.22],[S1,1.22]]);racke([[.7,.68],[P0,.68],[P0,1.22],[S0,1.22]]);
  for(const q of[S0+.17,S1-.17]){const k=new T.CatmullRomCurve3([[.02,.85],[.55,.88],[.74,1.02],[.7,1.2],[.45,1.3],[0,1.33],[-1,1.38]].map(a=>new T.Vector3(q,b.y+a[0],a[1])));add(new T.TubeGeometry(k,44,.026,8),rf,0,0,0)}
  for(let i=0;i<4;i++)add(new T.BoxGeometry(S1-S0-.34,.036,.115),new T.MeshStandardMaterial({color:new T.Color(0x857868).multiplyScalar(.85+.2*s()),roughness:.95}),(S0+S1)/2,b.y-.12-i*.24,1.33+i*.012);
  // Bänken: ett tätt block klätt med ribbor på alla sidor
  const bx=b.l-1.5,bz=-.87,karna=new T.MeshStandardMaterial({color:0x2e2822,roughness:1});add(new T.BoxGeometry(2.02,.43,.42),karna,bx,b.y+.235,bz);
  for(let i=0;i<4;i++)add(new T.BoxGeometry(2.12,.035,.112),st,bx,b.y+.467,bz-.18+i*.12);
  for(let i=0;i<4;i++){const y=b.y+.075+i*.108;for(const q of[-1,1]){add(new T.BoxGeometry(2.08,.09,.025),st,bx,y,bz+q*.22);add(new T.BoxGeometry(.025,.09,.44),st,bx+q*1.022,y,bz)}}
  G.traverse(o=>{o.castShadow=o.receiveShadow=true});G.position.set(b.x,0,b.z);G.rotation.y=Math.atan2(-b.dz,b.dx);G.scale.z=-1; // spegelvänd: stegen till vänster och bänken till höger när man går ut
  return G}
export function bro(){const G=new T.Group(),s=slump('bro'),tr=new T.MeshStandardMaterial({color:0x5a4a38,roughness:1}),b=BRO,y=t=>.16+.34*Math.sin(t*Math.PI);
  for(let i=0;i<22;i++){const t=(i+.5)/22,o=new T.Mesh(new T.CylinderGeometry(.075,.075,1.15,8),tr);o.rotation.x=Math.PI/2;o.position.set((t-.5)*b.l,y(t),0);G.add(o)}
  for(const q of[-.4,.4]){const k=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>new T.Vector3((i/8-.5)*b.l,y(i/8)-.12,q)));G.add(new T.Mesh(new T.TubeGeometry(k,24,.07,7),tr))}
  const g=new T.PlaneGeometry(b.l+.5,1.12,90,28),p=g.attributes.position,c=[],f=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=-p.getY(i),t=Math.min(1,Math.max(0,x/b.l+.5)),k=steg(.56,.42,Math.abs(z)),n=fbm(x*3+9,z*3+5);p.setXYZ(i,x,y(t)+.03+k*(.07+.09*n),z*(1+.04*n));f.setHSL(.2+.05*n,.48,.05+.09*brus(x*11+40,z*11+9)+.05*n);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();G.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
  G.traverse(o=>{o.castShadow=o.receiveShadow=true});G.position.set(b.x,0,b.z);G.rotation.y=.12;return G}
// Andra sidan av viken: hus med fönster som tänds när det skymmer.
// Några av lamporna vid vattnet slocknar till ibland, som när någon går förbi, eller glimmar till två gånger. blink: period (0 = lyser stadigt), förskjutning, sort.
export const blink={value:0};
const blinkar=m=>{m.onBeforeCompile=q=>{q.uniforms.blinkT=blink;
  q.vertexShader='attribute vec3 blink;uniform float blinkT;varying float vBlink;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vBlink=1.;if(blink.x>0.){float a=mod(blinkT+blink.y,blink.x);vBlink=blink.z>.5?1.-.85*smoothstep(0.,.35,a)*(1.-smoothstep(2.2,2.7,a)):1.-.6*(smoothstep(0.,.12,a)*(1.-smoothstep(.16,.34,a))+smoothstep(.5,.62,a)*(1.-smoothstep(.68,.95,a)));}`);
  q.fragmentShader='varying float vBlink;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n  diffuseColor.a*=vBlink;')};return m};
export function stad(){const G=new T.Group(),s=slump('stad'),mat=[];
  for(let v=0;v<3;v++){const c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=128;c.height=e.height=64;const a=c.getContext('2d'),b=e.getContext('2d');a.fillStyle=['#b9b2a6','#c9c0ae','#a89c90'][v];a.fillRect(0,0,128,64);b.fillRect(0,0,128,64);
    for(let j=0;j<8;j++)for(let i=0;i<20;i++){a.fillStyle='#5d6870';a.fillRect(3+i*6.2,3+j*7.7,3.4,4);if(s()<.5){b.fillStyle=`hsl(${32+s()*18},${50+s()*40}%,${50+s()*35}%)`;b.fillRect(3+i*6.2,3+j*7.7,3.4,4)}}
    const t=new T.CanvasTexture(c),u=new T.CanvasTexture(e);t.colorSpace=u.colorSpace=T.SRGBColorSpace;mat.push(new T.MeshLambertMaterial({map:t,emissiveMap:u,emissive:0xffffff,emissiveIntensity:0}))}
  for(let i=0;i<34;i++){const w=3+s()*5,h=1.8+s()*2.6+(s()<.12?2.2:0),o=new T.Mesh(new T.BoxGeometry(w,h,2),mat[i%3]);o.position.set(-88+i*2.2+s()*1.5,4.2+h/2+1.2*Math.sin(i*.35),-73.5-s()*2);G.add(o)}
  const p=[],n=90;for(let i=0;i<n;i++)p.push(-95+s()*85,.25+s()*(i%4?.5:4),-71.5);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const bl=[];for(let i=0;i<n;i++){const P=s()<.4?14+s()*24:0;bl.push(P,s()*40,s()<.5?1:0)}g.setAttribute('blink',new T.Float32BufferAttribute(bl,3));
  const pm=blinkar(new T.PointsMaterial({color:0xffcf8a,size:.8,transparent:true,opacity:0,depthWrite:false}));G.add(new T.Points(g,pm));G.userData.tand=k=>{mat.forEach(m=>m.emissiveIntensity=k*1.5);pm.opacity=k};return G}
export function stig(){const G=new T.Group();STIG.forEach(([x,z],i)=>G.add(i?sten(x,hojd(x,z)-.01,z,.24+.03*(i%3),.075,'stig'+i,0x85827a):sten(x,hojd(x,z)-.01,z,.4,.13,'trampsten',0x85827a)));return G}
export function lykta(){const G=new T.Group(),m=new T.MeshStandardMaterial({color:0x807d73,roughness:1});
  const d=(g,y)=>{const o=new T.Mesh(g,m);o.position.y=y;o.castShadow=o.receiveShadow=true;G.add(o)};
  d(new T.CylinderGeometry(.27,.31,.14,6),.07);d(new T.CylinderGeometry(.1,.13,.62,12),.44);d(new T.CylinderGeometry(.27,.15,.13,6),.8);
  for(let i=0;i<6;i++){const o=new T.Mesh(new T.BoxGeometry(.05,.24,.05),m),a=i*Math.PI/3;o.position.set(Math.sin(a)*.17,.98,Math.cos(a)*.17);G.add(o)}
  d(new T.CylinderGeometry(.09,.42,.2,6),1.19);d(new T.SphereGeometry(.075,10,8),1.34);
  const l=new T.Mesh(new T.CylinderGeometry(.1,.1,.2,8),new T.MeshBasicMaterial({color:0x33302a}));l.position.y=.98;G.add(l);G.userData.glas=l;return G}
export function veranda(){const G=new T.Group();const s=slump('golv'),cv=document.createElement('canvas');cv.width=1024;cv.height=64;const c=cv.getContext('2d'),im=c.createImageData(1024,64);
  for(let j=0;j<64;j++)for(let i=0;i<1024;i++){const n=fbm(i*.012,j*.35)*.7+fbm(i*.05+30,j*1.1)*.3,l=.68+.5*n,k=(j*1024+i)*4;im.data[k]=176*l;im.data[k+1]=160*l;im.data[k+2]=141*l;im.data[k+3]=255}
  c.putImageData(im,0,0);const mk=()=>{const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.repeat.x=14;t.offset.x=s()*9;t.anisotropy=8;return t};
  for(let i=0;i<11;i++){const m=new T.Mesh(new T.BoxGeometry(70,.07,.235),new T.MeshStandardMaterial({map:mk(),color:new T.Color(0xcfc3b4).multiplyScalar(.8+.25*s()),roughness:.8}));m.position.set(3,.5,3.35+i*.245);m.receiveShadow=true;G.add(m)}
  return G}

// Det som bara syns uppifrån: skogens trädkronor runt om och taket över verandan.
export function omgivning(sas,man){const G=new T.Group(),g=new T.PlaneGeometry(170,125,300,220);g.rotateX(-Math.PI/2);g.translate(60,0,-20);
  const p=g.attributes.position,c=[],f=new T.Color(),gr=new T.Color(sas.gras).multiplyScalar(.8),kal=man>10||man<4;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),ut=Math.max(-18.2-z,x-35,z-17),land=steg(1,3.5,x-strandX(z)),n=brus(x*.16+7,z*.16),q=Math.sqrt(Math.abs(Math.sin(x*.95+3*brus(x*.3,z*.3))*Math.sin(z*.95+3*brus(x*.3+40,z*.3))));
    const inne=x>-27&&x<46&&z>-25.8&&z<4.8,y=ut>0?mix(-1.5,steg(0,3,ut)*(1.8+2.6*n+2.1*q),land):inne?-3:mix(-1.5,-.02,land);p.setY(i,y);
    if(ut>0)f.setHSL(.24+.06*fbm(x*.2,z*.2+9),kal?.16:.34,(kal?.05:.04)+.05*n+.07*q);else f.copy(gr).multiplyScalar(.7+.5*n);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();// Lövverk som fläckar, annars ser kronorna ut som släta kullar
  const lc=document.createElement('canvas');lc.width=lc.height=256;const l=lc.getContext('2d'),s0=slump('kronor');l.fillStyle='#777';l.fillRect(0,0,256,256);for(let i=0;i<5200;i++){const v=60+s0()*195|0,X=s0()*256,Y=s0()*256,r=1.5+s0()*3.5;l.fillStyle=`rgba(${v},${v},${v*.85|0},.6)`;for(const a of[0,256,-256])for(const b of[0,256,-256]){l.beginPath();l.ellipse(X+a,Y+b,r,r*.55,s0()*3,0,7);l.fill()}}
  const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;lt.wrapS=lt.wrapT=T.RepeatWrapping;lt.repeat.set(170/5,25);lt.anisotropy=8;
  G.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:lt,color:new T.Color(1.9,1.9,1.9)})));
  // Taket: mörka tegelrader ner mot takfoten
  const cv=document.createElement('canvas');cv.width=64;cv.height=64;const k=cv.getContext('2d');for(let i=0;i<64;i++){const l=74+20*Math.sin(i/64*Math.PI*2);k.fillStyle=`rgb(${l},${l+2},${l+4})`;k.fillRect(i,0,1,64)}k.fillStyle='#0000004d';k.fillRect(0,0,64,7);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(33/.2,6.2/.26);t.anisotropy=8;const tm=new T.MeshStandardMaterial({map:t,roughness:.85}),x0=9.5;
  for(const s of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(33,.12,6.2),tm);m.position.set(x0,3.75,11.7+s*2.72);m.rotation.x=s*.49;G.add(m)}
  const as=new T.Mesh(new T.BoxGeometry(33.3,.34,.42),new T.MeshStandardMaterial({color:0x44474a,roughness:.9}));as.position.set(x0,5.25,11.7);G.add(as);
  for(const[h,d,z,fg]of[[2.4,9.8,11.7,0xd8cfbb],[.52,1.1,6.4,0x8d7a64]]){const kr=new T.Mesh(new T.BoxGeometry(32.6,h,d),new T.MeshStandardMaterial({color:fg,roughness:1}));kr.position.set(x0,h/2,z);G.add(kr)}return G}
