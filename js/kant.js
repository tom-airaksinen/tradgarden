/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Kanten mellan verandan och gruset: ett stenkar efter Ryōan-jis tsukubai, ormbunkar, mossa och några stenar.
import * as T from 'three';
import {slump,fbm} from './bas.js';
import {sten} from './mark.js';
export const KAR={x:9.42,z:2.02,r:.34,h:.3};
// Tuvor av mossa: [x, z, bredd, djup]
const MOSS=[[9.35,2.05,.95,.42],[4.75,1.98,.6,.3],[13.75,2.02,.8,.34],[11.9,2.2,.34,.17],[6.55,2.22,.3,.15],[16.2,2.1,.45,.24]];
export const iKanten=(x,z)=>MOSS.some(q=>Math.hypot((x-q[0])/q[2],(z-q[1])/q[3])<1);
const V=(x,y,z)=>new T.Vector3(x,y,z);
function ormbunke(X,x,y,z,h,s,vinter){const f=new T.Color(),n=8+Math.floor(s()*4),a0=s()*6;
  for(let i=0;i<n;i++){const a=a0+i/n*6.283+s()*.4,l=h*(.8+s()*.45),c=Math.cos(a),q=Math.sin(a),p=t=>V(x+c*l*.95*t,y+l*(1.25*t-.85*t*t),z+q*l*.95*t);
    f.setHSL(vinter?.2+s()*.05:.27+s()*.04,vinter?.34:.45,.17+s()*.12);X.ved.dra([0,.35,.7,1].map(p),t=>.004*(1-.7*t),0x59602f,3);
    for(let k=2;k<13;k++){const t=k/13,m=p(t),b=l*.3*Math.sin(Math.PI*Math.min(1,t*1.05+.1))+.008,fr=f.clone().offsetHSL(0,0,(s()-.5)*.05);
      for(const w of[-1,1]){const e=V(m.x-q*b*w+c*b*.35,m.y-b*.22,m.z+c*b*w+q*b*.35),g=p(Math.min(1,t+.06));X.tri(fr,m,e,g)}}}}
export function kant(X,hojd,sas,vinter){const G=new T.Group(),s=slump('kanten'),f=new T.Color(),{x,z,r,h}=KAR,y=hojd(x,z)+.02;
  for(const[a,b,w,d]of MOSS){ // mjuk kulle med korta strån på
    const g=new T.CircleGeometry(1,40,0),p=g.attributes.position,c=[],R=new T.RingGeometry(.001,1,40,6),P=R.attributes.position;g.dispose();
    for(let i=0;i<P.count;i++){const u=P.getX(i),v=P.getY(i),q=Math.hypot(u,v),k=1+.16*(fbm(u*2+a,v*2+b)-.5)*2,X0=a+u*w*k,Z0=b+v*d*k;P.setXYZ(i,X0,hojd(X0,Z0)+.012+.055*Math.sqrt(Math.max(0,1-q*q))*(.7+.6*fbm(X0*6,Z0*6))-.03*(q>.98),Z0);f.setHSL(.24,.55,.05+.07*fbm(X0*9,Z0*9));c.push(f.r,f.g,f.b)}
    R.setAttribute('color',new T.Float32BufferAttribute(c,3));R.computeVertexNormals();const m=new T.Mesh(R,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));m.receiveShadow=true;G.add(m);
    for(let i=0;i<w*d*2600;i++){const t=s()*6.283,q=Math.sqrt(s())*.96,X0=a+Math.cos(t)*q*w,Z0=b+Math.sin(t)*q*d;f.setHSL(.2+s()*.06,.45,.1+s()*.1);X.langblad(X0,hojd(X0,Z0)+.05*Math.sqrt(1-q*q),Z0,.018+s()*.02,.004,.015*s(),s()*6.3,f)}}
  // Karet: en rund sten med fyrkantigt hål. Hålet är tecknet för mun och gör de fyra tecknen runt om läsbara.
  const form=new T.Shape();for(let i=0;i<=48;i++){const a=i/48*6.2832,k=r*(1+.035*(fbm(Math.cos(a)*1.5+4,Math.sin(a)*1.5+4)-.5)*2);form[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}
  const b=r*.36,hal=new T.Path();hal.moveTo(-b,-b);hal.lineTo(-b,b);hal.lineTo(b,b);hal.lineTo(b,-b);hal.closePath();form.holes.push(hal);
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d'),im=c.createImageData(N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=fbm(i*.018,j*.018),l=(.62+.55*n+(s()-.5)*.16)*150,k=(j*N+i)*4,mo=Math.max(0,fbm(i*.012+30,j*.012)-.56)*3.4;im.data[k]=l*(1-.38*mo);im.data[k+1]=l*(.985-.1*mo);im.data[k+2]=l*(.92-.55*mo);im.data[k+3]=255}
  c.putImageData(im,0,0);const cs=document.createElement('canvas');cs.width=cs.height=N;cs.getContext('2d').drawImage(cv,0,0);const ts=new T.CanvasTexture(cs);ts.colorSpace=T.SRGBColorSpace;ts.wrapS=ts.wrapT=T.MirroredRepeatWrapping;ts.repeat.set(1.3,1.3); // sidan utan tecken
  c.textAlign='center';c.textBaseline='middle';c.font='600 104px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
  for(const[t,u,v]of[['五',0,-1],['隹',1,0],['疋',0,1],['矢',-1,0]]){c.fillStyle='#c9c3b080';c.fillText(t,256+u*172+2,256+v*172+3);c.fillStyle='#24231ee6';c.fillText(t,256+u*172,256+v*172)}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.5/r,.5/r);t.offset.set(.5,.5);t.anisotropy=8;
  const g=new T.ExtrudeGeometry(form,{depth:h-.03,bevelEnabled:true,bevelThickness:.018,bevelSize:.014,bevelSegments:3,curveSegments:1});g.rotateX(-Math.PI/2);
  const st=new T.MeshStandardMaterial({map:t,roughness:.95}),kar=new T.Mesh(g,[st,new T.MeshStandardMaterial({map:ts,roughness:.95})]);kar.position.set(x,y,z);kar.rotation.y=.12;kar.castShadow=kar.receiveShadow=true;G.add(kar);
  const vatten=new T.Mesh(new T.PlaneGeometry(b*2.1,b*2.1),new T.MeshStandardMaterial({color:sas.is?0xc4d2d6:0x34474b,roughness:sas.is?.5:.12,metalness:sas.is?0:.35}));vatten.rotation.x=-Math.PI/2;vatten.rotation.z=.12;vatten.position.set(x,y+h-.035,z);vatten.receiveShadow=true;G.add(vatten);
  // Bambupipan
  const px=x-.62,pz=z-.1,py=hojd(px,pz),B=0xc9bb7c,L=0x857a48;X.ved.dra([V(px,py-.05,pz),V(px,py+.62,pz)],()=>.03,B,9);for(const k of[.2,.42])X.ved.dra([V(px,py+k,pz),V(px,py+k+.014,pz)],()=>.034,L,9);
  X.ved.dra([V(px-.05,py+.55,pz-.008),V(px+.5,py+.475,pz+.075)],()=>.021,B,9);X.ved.dra([V(px+.2,py+.515,pz+.03),V(px+.213,py+.513,pz+.032)],()=>.025,L,9);
  if(!sas.is){const o=new T.Mesh(new T.CylinderGeometry(.0045,.003,py+.47-(y+h-.035),5),new T.MeshStandardMaterial({color:0xdfeaec,transparent:true,opacity:.55,roughness:.1}));o.position.set(px+.505,(py+.47+y+h-.035)/2,pz+.076);G.add(o)}
  for(const[a,b,q,k,n]of[[9.97,2.0,.19,.17,1],[9.79,2.28,.13,.07,2],[8.97,2.3,.15,.08,3],[4.95,2.02,.2,.2,4],[4.6,2.12,.1,.09,5],[13.45,2.02,.24,.17,6],[13.95,2.14,.13,.13,7],[16.3,2.1,.14,.12,8]])G.add(sten(a,hojd(a,b)+.01,b,q,k,'kant'+n,0x6f6d64));
  for(const[a,b,q]of[[10.17,2.14,.27],[8.6,2.12,.2],[4.42,1.98,.27],[5.22,2.12,.17],[14.2,1.98,.3],[13.1,2.16,.19],[16.05,2.05,.2]])ormbunke(X,a,hojd(a,b)+.03,b,q,s,vinter);
  return G}
