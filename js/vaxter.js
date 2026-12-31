/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
import * as T from 'three';
import {slump,fbm,mix} from './bas.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),UPP=V(0,1,0);
export const vind={t:{value:0},styrka:{value:1}};
// Rör: all ved och alla stjälkar samlas i en enda geometri.
class Ror{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
  dra(pt,rad,farg,sid=6){const bas=this.p.length/3,k=new T.Color(farg),A=V(0,0,0),B=V(0,0,0),d=V(0,0,0);
    pt.forEach((q,i)=>{d.copy(pt[Math.min(i+1,pt.length-1)]).sub(pt[Math.max(i-1,0)]).normalize();
      A.crossVectors(d,Math.abs(d.y)>.9?V(1,0,0):UPP).normalize();B.crossVectors(d,A);const r=rad(i/(pt.length-1));
      for(let s=0;s<=sid;s++){const a=s/sid*Math.PI*2,x=A.x*Math.cos(a)+B.x*Math.sin(a),y=A.y*Math.cos(a)+B.y*Math.sin(a),z=A.z*Math.cos(a)+B.z*Math.sin(a);
        this.p.push(q.x+x*r,q.y+y*r,q.z+z*r);this.n.push(x,y,z);const l=.8+.35*fbm(a*2+q.x*9,q.y*7+q.z*5);this.c.push(k.r*l,k.g*l,k.b*l)}});
    for(let i=0;i<pt.length-1;i++)for(let s=0;s<sid;s++){const a=bas+i*(sid+1)+s,b=a+sid+1;this.i.push(a,b,a+1,b,b+1,a+1)}}
  mesh(){const g=new T.BufferGeometry();for(const[n,a]of[['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(n,new T.Float32BufferAttribute(a,3));g.setIndex(this.i);
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}}
const RITA={
  blom(c,s){for(let i=0;i<8;i++){const x=22+s()*84,y=22+s()*84,r=12+s()*5,a0=s()*6;for(let k=0;k<5;k++){const a=a0+k*1.257;c.fillStyle=`hsl(340,${45+s()*25}%,${88+s()*9}%)`;c.beginPath();c.ellipse(x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.58,r*.43,a,0,7);c.fill()}c.fillStyle='#c8506e';c.beginPath();c.arc(x,y,2.3,0,7);c.fill()}},
  lov(c,s){for(let i=0;i<11;i++){c.save();c.translate(18+s()*92,18+s()*92);c.rotate(s()*7);const l=70+s()*28;c.fillStyle=`hsl(0,0%,${l}%)`;c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(0,-11,16,0);c.quadraticCurveTo(0,11,-15,0);c.fill();c.restore()}},
  lonn(c,s){for(let i=0;i<7;i++){c.save();c.translate(24+s()*80,24+s()*80);c.rotate(s()*7);c.fillStyle=`hsl(0,0%,${72+s()*28}%)`;const r=17+s()*6;c.beginPath();for(let k=0;k<7;k++){const a=(k-3)*.72,L=r*(1-Math.abs(k-3)*.13);c.lineTo(Math.cos(a-.33)*r*.3,Math.sin(a-.33)*r*.3);c.lineTo(Math.cos(a-.1)*L*.7,Math.sin(a-.1)*L*.7);c.lineTo(Math.cos(a)*L,Math.sin(a)*L);c.lineTo(Math.cos(a+.1)*L*.7,Math.sin(a+.1)*L*.7)}c.closePath();c.fill();c.restore()}},
  barr(c,s){c.lineWidth=1.7;for(let i=0;i<7;i++){const x=20+s()*88,y=36+s()*82;for(let k=0;k<17;k++){const a=-Math.PI/2+(k/16-.5)*3.3+(s()-.5)*.2,l=20+s()*16;c.strokeStyle=`hsl(0,0%,${62+s()*38}%)`;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}},
  bambu(c,s){for(let i=0;i<7;i++){c.save();c.translate(64,20+s()*30);c.rotate(.5+s()*2.2);c.fillStyle=`hsl(0,0%,${70+s()*30}%)`;const l=48+s()*28;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.35,-8,l,0);c.quadraticCurveTo(l*.35,8,0,0);c.fill();c.restore()}},
};
function textur(n){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');RITA[n](c,slump(n));
  // Kanternas genomskinliga pixlar får bladfärg, annars mörka bårder i mipmapparna.
  const im=c.getImageData(0,0,128,128),d=im.data,b=n==='blom'?[246,222,230]:[205,205,205];for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=b[0];d[i+1]=b[1];d[i+2]=b[2];d[i+3]=1}
  const t=new T.DataTexture(new Uint8Array(d.buffer),128,128,T.RGBAFormat);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
const tex={};
function svaj(m,kraft){m.onBeforeCompile=s=>{
  // Tunna blad lyser lika på båda sidor.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');s.uniforms.uT=vind.t;s.uniforms.uS=vind.styrka;
  s.vertexShader='uniform float uT;uniform float uS;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  mvPosition=instanceMatrix*mvPosition;
  #endif
  float vv=sin(uT*.9+mvPosition.x*.7+mvPosition.z*.5)+.5*sin(uT*2.1+mvPosition.x*2.3+mvPosition.y*1.7);
  mvPosition.x+=vv*uS*${kraft}*max(mvPosition.y,0.);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`)}}
// Sensommar: hösten kommer gren för gren, tidigast i lönnarnas toppar. Ger 'h' eller 'l' för ett enskilt löv.
const tidig=(q,s,grans,topp=0)=>fbm(q.x*.8+q.z*.6+7,q.y*.8+q.z*.3+3)+topp+(s()-.5)*.22>grans?'h':'l';
// November: de flesta träd är kala, men en del har kvar löv på några grenar. Ger hur mycket just det trädet har kvar.
const kvar=fro=>{const v=slump('kvar '+fro)();return v<.4?0:fro==='bakom muren'?.36:.31+v*.19};
const sitter=(q,s,del)=>del>0&&fbm(q.x*1.1+q.z*.7+3,q.y*1.2+q.z*.4+11)+(s()-.5)*.16<del;
const novlov=(f,s)=>{const v=s();return v<.45?f.setHSL(.025+s()*.03,.82,.5+s()*.12):v<.85?f.setHSL(.065+s()*.045,.85,.48+s()*.1):f.setHSL(.13+s()*.04,.5,.42+s()*.1)};
export class Vaxter{
  constructor(){this.ved=new Ror();this.lov={};this.blad=[]}
  // Kort med normal utåt från kronan: ger volym i ljuset.
  l(typ,p,n,st,farg,plan=0){(this.lov[typ]??=[]).push([p.clone(),n.clone(),st,new T.Color(farg),plan])}
  bygg(){const G=new T.Group();if(this.ved.p.length)G.add(this.ved.mesh());const s=slump('lov'),q=new T.Quaternion(),q2=new T.Quaternion(),M=new T.Matrix4(),Z=V(0,0,1);
    for(const k in this.lov){const L=this.lov[k],m=new T.MeshLambertMaterial({map:tex[k]??=textur(k),alphaTest:.42,side:T.DoubleSide});svaj(m,'.006');
      const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),m,L.length);
      L.forEach(([p,n,st,f,plan],i)=>{const v=n.clone();if(!plan)v.add(V(s()-.5,s()-.5,s()-.2).multiplyScalar(1.1));q.setFromUnitVectors(Z,v.normalize());q2.setFromAxisAngle(Z,k==='barr'&&!plan?(s()-.5)*1:s()*6.3);q.multiply(q2);M.compose(p,q,V(st,st,st));o.setMatrixAt(i,M);o.setColorAt(i,f)});
      o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.42});G.add(o)}
    if(this.frukt?.length){const o=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.35}),this.frukt.length);this.frukt.forEach(([p,r,f],i)=>{o.setMatrixAt(i,M.compose(p,q.identity(),V(r,r*.93,r)));o.setColorAt(i,f)});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}
    // Långa blad och kronblad: enkla trianglar med egen färg.
    const p=[],c=[];for(const[a,b]of this.blad){p.push(...a);for(let i=0;i<a.length/3;i++)c.push(b.r,b.g,b.b)}
    if(p.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const n=[];for(let i=0;i<p.length/3;i++)n.push(0,.9,.43);g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
      const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});svaj(m,'.02');const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;G.add(o)}
    return G}
  tri(farg,...v){this.blad.push([v.flatMap(a=>[a.x,a.y,a.z]),new T.Color(farg)])}
  gren(p,d,l,r,djup,o,s,spets){const n=6,pt=[p.clone()],dd=d.clone();for(let i=0;i<n;i++){dd.add(V((s()-.5)*o.krok,(s()-.5)*o.krok+o.lyft*(djup?1:.4),(s()-.5)*o.krok)).normalize();pt.push(pt[i].clone().addScaledVector(dd,l/n))}
    this.ved.dra(pt,t=>r*(1-.42*t),o.bark,djup>2?9:djup?6:4);
    if(djup===0){spets.push(...pt.slice(1));return}
    if(djup===1)spets.push(...pt.slice(3));
    const k=o.delar+(s()<.4?1:0),a0=s()*6.3;
    for(let i=0;i<k;i++){const a=a0+i/k*6.3+s()*.5,v=dd.clone().multiplyScalar(o.fram).add(V(Math.cos(a),0,Math.sin(a)).multiplyScalar(o.bred*(.7+s()*.5)));v.y+=o.upp;this.gren(pt[i===0?n:Math.max(3,n-1-(i%3))],v.normalize(),l*(.62+s()*.2),r*.6,djup-1,o,s,spets)}}
  trad(x,y,z,h,art,lage,antal,fro){const s=slump(fro),spets=[],stor=h>2.6;
    const o=art==='korsbar'||art==='plommon'?{bark:0x8a7268,krok:.34,lyft:.03,delar:3,fram:.75,bred:.8,upp:.18}:art==='lonn'?{bark:0x948573,krok:.5,lyft:0,delar:3,fram:.55,bred:1,upp:.02}:{bark:0xd8d4cb,krok:.18,lyft:.05,delar:3,fram:1,bred:.55,upp:.25};
    // Lönnen får flera krökta stammar från roten.
    if(art==='lonn'){const a0=s()*6;for(let i=0;i<(stor?3:2);i++){const a=a0+i*2.1;this.gren(V(x+Math.cos(a)*h*.02,y-.08,z+Math.sin(a)*h*.02),V(Math.cos(a)*.62,1,Math.sin(a)*.5).normalize(),h*.4,h*(stor?.024:.016),stor?3:2,o,s,spets)}}
    else this.gren(V(x,y-.08,z),V((s()-.5)*.5,1,(s()-.5)*.3).normalize(),h*.36,h*(stor?.034:.02),stor?4:3,o,s,spets);
    const del=lage==='n'?kvar(fro):0;if(lage==='k'||lage==='n'&&!del)return spets;
    const mitt=V(0,0,0);spets.forEach(p=>mitt.add(p));mitt.multiplyScalar(1/spets.length);
    const typ=lage==='b'?'blom':art==='lonn'?'lonn':'lov',f=new T.Color(),st=stor?.3:.2,spr=h*.075;
    const n=lage==='u'?antal*.35:antal,topp=Math.max(...spets.map(p=>p.y)),bot=Math.min(...spets.map(p=>p.y));
    for(let i=0;i<n;i++){const q=spets[Math.floor(s()*spets.length)].clone().add(V((s()-.5)*spr*2,(s()-.5)*spr*(art==='lonn'?.55:1),(s()-.5)*spr*2));
      const N=q.clone().sub(mitt).normalize().multiplyScalar(.8).add(V(0,.55,.25));
      if(lage==='n'&&!sitter(q,s,del))continue;
      const u=lage==='s'?tidig(q,s,art==='lonn'?.72:.68,art==='lonn'?.2*(q.y-bot)/(topp-bot):0):lage;
      if(lage==='n')novlov(f,s);
      else if(lage==='b')art==='plommon'?f.setHSL(.94,.75,.58+s()*.14):f.setHSL(.95,.55,.88+s()*.09);
      else if(lage==='u')art==='lonn'?f.setHSL(.2+s()*.045,.58,.46+s()*.14):f.setHSL(.22,.5,.42+s()*.12);
      else if(u==='h')art==='lonn'?f.setHSL(mix(.068,.005,Math.min(1,Math.max(0,(q.y-bot)/(topp-bot)+(s()-.5)*.5)))+s()*.015,.88,.38+s()*.15):art==='korsbar'?f.setHSL(.05+s()*.06,.8,.42+s()*.14):f.setHSL(.12+s()*.03,.8,.45+s()*.12);
      else f.setHSL(art==='lonn'?.26+s()*.03:.27+s()*.04,.45,.3+s()*.16);
      this.l(typ,q,N,st*(.75+s()*.55)*(lage==='u'?.7:1),f)}
    if(lage==='b'||lage==='h')for(let i=0;i<antal*(art==='lonn'&&stor?.42:.1);i++){const a=s()*6.3,r=Math.sqrt(s())*h*.62,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(this.hojd){const Y=this.hojd(X,Z);if(Y>-.1){lage==='b'?f.setHSL(.95,.6,.9):art==='lonn'?f.setHSL(.985+s()*.045,.7,.2+s()*.18):f.setHSL(.05+s()*.06,.65,.38);this.l(typ,V(X,Y+.025,Z),V(0,1,0),.15,f,1)}}}
    return spets}
  // Prydnadsapeln, efter ett träd i Årsta: vita blommor ur rosa knoppar i maj, röda äpplen från september som hänger kvar in på nyåret
  apel(x,z,h,hojd,man){const s=slump('apeln'),y=hojd(x,z),spets=[],f=new T.Color(),bark=0x8d8172,o={bark,krok:.42,lyft:-.05,delar:3,fram:.8,bred:.85,upp:.06},topp=V(x+.06,y+h*.36,z);
    this.ved.dra([V(x,y-.08,z),V(x-.03,y+h*.18,z),topp],t=>h*.024*(1-.2*t),bark,9);
    for(let i=0;i<6;i++){const a=i*1.05+s()*.4,up=i%2?.75:.42;this.gren(V(x+.05,y+h*(.33+.05*(i%3)),z),V(Math.cos(a),up,Math.sin(a)).normalize(),h*(.2+s()*.04),h*.014,3,o,s,spets)}
    this.gren(topp,V(.05,1,0).normalize(),h*.27,h*.017,3,o,s,spets);
    for(let i=0;i<42;i++){const p=spets[Math.floor(s()*spets.length)],q=p.clone().add(V((s()-.5)*.3,h*(.05+s()*.1),(s()-.5)*.3));if(p.y>y+h*.55)this.ved.dra([p,p.clone().lerp(q,.5).add(V((s()-.5)*.05,0,0)),q],t=>.005*(1-.6*t),bark,3)} // raka årsskott
    const L={4:700,5:950,6:1900,7:1900,8:1900,9:1700,10:900,11:110}[man]||0,intill=r=>spets[Math.floor(s()*spets.length)].clone().add(V((s()-.5)*r,(s()-.5)*r,(s()-.5)*r)),mitt=V(x,y+h*.6,z),N=q=>q.clone().sub(mitt).normalize().add(V(0,.5,.25));
    for(let i=0;i<L;i++){const q=intill(.32);man===4?f.setHSL(.24,.5,.36+s()*.12):man===5?f.setHSL(.26,.45,.32+s()*.14):man>9?f.setHSL(.08+s()*.09,.75,.4+s()*.14):f.setHSL(man===9&&s()<.2?.15:.27+s()*.04,.42,.23+s()*.14);this.l('lov',q,N(q),(man<6?.1:.15)*(.75+s()*.5),f)}
    if(man===5)for(let i=0;i<2300;i++){const q=intill(.3);s()<.2?f.setHSL(.95,.75,.7+s()*.1):f.setHSL(.96,.4,.9+s()*.08);this.l('blom',q,N(q),.16*(.75+s()*.5),f)}
    // Äpplena sitter i klasar på skaft, orange nederst på trädet och mörkare röda uppåt
    const antal={8:420,9:1100,10:1400,11:1500,12:1450,1:800,2:220}[man]||0,F=this.frukt=[];
    while(F.length<antal){const p=spets[Math.floor(s()*spets.length)],k=2+Math.floor(s()*5),t=(p.y-y)/h;for(let j=0;j<k&&F.length<antal;j++){const a=s()*6.3,q=p.clone().add(V(Math.cos(a)*(.02+s()*.045),-.05-s()*.06,Math.sin(a)*(.02+s()*.045)));
        this.ved.dra([p,q],()=>.0022,0x7a4a35,3);man===8?f.setHSL(.12+s()*.06,.6,.42):man===2?f.setHSL(.02,.6,.14+s()*.08):f.setHSL((1.005-.03*t+(s()<.35-.35*t?.045:.012)*s())%1,.8,(man===1?.2:.27)+s()*.1-.07*t);
        F.push([q,.023+s()*.012,f.clone()])}}
    if(man>9||man<2)for(let i=0;i<60;i++){const a=s()*6.3,r=Math.sqrt(s())*h*.42,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;f.setHSL(.01+s()*.03,.7,.1+s()*.12);F.push([V(X,hojd(X,Z)+.015,Z),.024,f.clone()])}
    return spets}
  furu(x,y,z,h,fro){const s=slump(fro),pt=[],f=new T.Color(),lx=(s()-.5)*1.1;for(let i=0;i<=8;i++){const t=i/8;pt.push(V(x+lx*t*t+Math.sin(i*1.3+lx*9)*.07,y+h*t,z))}
    this.ved.dra(pt.slice(0,5),t=>h*.021*(1-.25*t),0x6f5b4c,7);this.ved.dra(pt.slice(4),t=>h*.016*(1-.8*t),0xb5744a,7);
    for(let i=0;i<9;i++){const t=.56+.44*i/8,j=Math.min(7,Math.floor(t*8)),p=pt[j].clone().lerp(pt[j+1],t*8-j),a=i*2.4+s(),L=h*.2*(1.35-t)*(.7+s()*.6),e=p.clone().add(V(Math.cos(a)*L,L*.3,Math.sin(a)*L));this.ved.dra([p,e],q=>.028*(1-.6*q),0x9a6646,4);
      for(let k=0;k<72;k++){const b=s()*6.3,r=Math.sqrt(s())*h*.12,w=V(Math.cos(b)*r,(s()-.25)*h*.075,Math.sin(b)*r);f.setHSL(.27+s()*.06,.3,.1+s()*.12);this.l('barr',e.clone().lerp(p,s()*.35).add(w),V(w.x,h*.09,w.z+h*.05),.25+s()*.13,f)}}}
  stam(x,y,z,h,fro){const s=slump(fro),pt=[];for(let i=0;i<=11;i++)pt.push(V(x+Math.sin(i*.8+s()*.7+x)*.13*(i/4),y-.12+h*i/11,z+Math.cos(i*.7+x)*.08*(i/4)));
    this.ved.dra(pt,t=>.19*(1+.9*Math.exp(-t*30))*(1-.35*t)*(1+.1*Math.sin(t*37+x)),0xb3a792,12);
    for(let i=0;i<5;i++){const a=i*1.26+s()*.6,L=.4+s()*.45;this.ved.dra([V(x,y+.2,z),V(x+Math.cos(a)*L*.5,y+.07,z+Math.sin(a)*L*.5),V(x+Math.cos(a)*L,y-.05,z+Math.sin(a)*L)],t=>.075*(1-.7*t),0x7d7460,6)}
    for(let i=0;i<3;i++){const j=5+i*2,a=s()*6.3,L=.8+s();this.ved.dra([pt[j],pt[j].clone().add(V(Math.cos(a)*L*.5,.3,Math.sin(a)*L*.4)),pt[j].clone().add(V(Math.cos(a)*L,.9,Math.sin(a)*L*.7))],t=>.05*(1-.7*t),0x8f8474,5)}}
  bjork(x,y,z,h,lage,fro){const s=slump(fro),del=lage==='n'?kvar(fro):0,pt=[],f=new T.Color(),lx=(s()-.5)*.8;for(let i=0;i<=8;i++)pt.push(V(x+lx*(i/8)**2+Math.sin(i+lx)*.05,y+h*i/8,z));this.ved.dra(pt,t=>.085*(1-.85*t)+.008,0xd6d2c8,7);
    for(let i=0;i<20;i++){const t=.3+.68*i/20,p=pt[Math.floor(t*8)].clone().lerp(pt[Math.floor(t*8)+1]||pt[8],t*8%1),a=i*2.4+s(),L=h*.24*(1.15-t),e=p.clone().add(V(Math.cos(a)*L,L*.75,Math.sin(a)*L)),u=e.clone().add(V(Math.cos(a)*L*.45,-L*.1,Math.sin(a)*L*.45));this.ved.dra([p,e,u],q=>.022*(1-.8*q),0x8b8078,4);
      if(lage!=='k'&&(lage!=='n'||del))for(let k=0;k<(lage==='u'?14:32);k++){const q=p.clone().lerp(k%2?e:u,.35+s()*.7).add(V((s()-.5)*.6,(s()-.6)*.6,(s()-.5)*.6));if(lage==='n'){if(!sitter(q,s,del))continue;f.setHSL(.105+s()*.03,.7,.42+s()*.12)}else (lage==='s'?tidig(q,s,.66):lage)==='h'?f.setHSL(.115+s()*.03,.75,.42+s()*.12):f.setHSL(lage==='u'?.22:.26+s()*.03,.45,(lage==='u'?.42:.27)+s()*.13);this.l('lov',q,V(q.x-x,.5,q.z-z+.5),lage==='u'?.2:.36,f)}}}
  tall(x,y,z,h,fro){const s=slump(fro),pt=[];let q=V(x,y-.08,z),a=s()*6;for(let i=0;i<=9;i++){pt.push(q.clone());q=q.clone().add(V(Math.cos(a+i*.75)*h*.055,h/10,Math.sin(a+i*.75)*h*.04))}
    this.ved.dra(pt,t=>h*.036*(1-.72*t),0x8f6a52,8);const f=new T.Color();
    const dyna=(c,r)=>{const n=Math.round(260*r*r/(h*h)*7)+40;for(let i=0;i<n;i++){const b=s()*6.3,k=Math.sqrt(s()),v=V(Math.cos(b)*k*r,Math.sqrt(1-k*k)*r*.34*(.6+s()*.5),Math.sin(b)*k*r*.8);f.setHSL(.25+s()*.05,.42,.15+s()*.14);this.l('barr',c.clone().add(v),V(v.x*.7,r*.7,v.z*.7+r*.4),h*.066*(.8+s()*.5)+.05,f)}};
    for(let i=3;i<9;i++){const b=i*2.4+s(),L=h*(.36-.028*i)*(.8+s()*.4),e=pt[i].clone().add(V(Math.cos(b)*L,h*.02,Math.sin(b)*L*.75)),m=pt[i].clone().lerp(e,.5).add(V(0,-h*.02,0));this.ved.dra([pt[i],m,e],t=>h*.014*(1-.6*t),0x8f6a52,5);dyna(e,h*(.2-.009*i))}
    dyna(pt[9],h*.15)}
  buske(x,y,z,r,sas,m,fro){const s=slump(fro),f=new T.Color(),h=m===10;for(let i=0;i<Math.round(520*r);i++){const a=s()*6.3,u=s(),k=Math.sqrt(1-u*u),b=1+.12*Math.sin(a*3+fro.length);const v=V(Math.cos(a)*k*r*b,u*r*.72,Math.sin(a)*k*r*b);
      if(sas.azalea&&s()<.42){f.set(sas.azalea).offsetHSL((s()-.5)*.03,0,(s()-.4)*.16);this.l('blom',V(x,y,z).add(v),v.clone().normalize().add(V(0,.3,0)),.13,f)}
      else{h||m===9&&s()<.1||m===11&&s()<.2?f.setHSL(.99+s()*.06,.7,.32+s()*.12):f.setHSL(m<4||m>10?.24:.28,m<4||m>10?.28:.4,.2+s()*.15);this.l('lov',V(x,y,z).add(v),v.clone().normalize().add(V(0,.35,0)),.14,f)}}}
  // Hängande grenar från ett träd bakom muren, in över gruset, som körsbärsträdet i Ryōan-ji
  hang(x,y,z,lage,fro){const s=slump(fro),f=new T.Color(),bark=0x7d675d;
    for(const[dx,dz,upp,l]of[[-1.8,3.25,.8,1],[-.45,3.7,1,1.1],[.75,3.35,.85,.9],[1.9,3.45,.75,1]]){const pt=[];for(let i=0;i<=12;i++){const t=i/12;pt.push(V(x+dx*t+Math.sin(t*7+dx)*.09,y+upp*Math.sin(t*2.35)*1.15-t*t*.35+Math.sin(t*11+dx*3)*.035,z+dz*t))}
      this.ved.dra(pt,t=>.042*(1-.8*t)+.006,bark,7);
      for(let i=4;i<=12;i++)for(let k=0;k<(i>9?7:i>7?5:2);k++){const p=pt[i],a=s()*6.3,ut=.12+s()*.4,n=.45+s()*.75*l*(i/12),q=[];for(let j=0;j<=6;j++){const t=j/6;q.push(V(p.x+Math.cos(a)*ut*Math.sqrt(t),p.y+.1*Math.sin(t*3)-n*t*t,p.z+Math.sin(a)*ut*Math.sqrt(t)))}
        // Inget kvistverk genom murens tak
        if(q.some(v=>v.z<-4.75&&v.y<1.86))continue;this.ved.dra(q,t=>.0075*(1-.7*t)+.002,bark,4);if(lage==='k')continue;
        const m=lage==='u'?6:lage==='b'?15:10;for(let j=0;j<m;j++){const t=.12+s()*.9,v=q[Math.min(6,Math.floor(t*6))].clone().add(V((s()-.5)*.13,(s()-.5)*.12,(s()-.5)*.13));if(lage==='n'&&!sitter(v,s,.33))continue;
          lage==='n'?novlov(f,s):lage==='b'?f.setHSL(.94,.6,.85+s()*.1):lage==='u'?f.setHSL(.22,.5,.42+s()*.12):(lage==='s'?tidig(v,s,.64):lage)==='h'?f.setHSL(.05+s()*.06,.8,.42+s()*.14):f.setHSL(.27+s()*.04,.45,.3+s()*.16);
          this.l(lage==='b'?'blom':'lov',v,V((s()-.5),.4,.6),(lage==='b'?.17:.15)*(.8+s()*.5),f)}}}}
  bambu(x,y,z,fro){const s=slump(fro),h=2.1+s()*1.3,l=V((s()-.5)*.35,0,(s()-.5)*.25),pt=[],f=new T.Color();for(let i=0;i<=12;i++){const t=i/12;pt.push(V(x+l.x*t*t,y+h*t,z+l.z*t*t))}
    this.ved.dra(pt,t=>.026*(1-.55*t),0x7f9440,7);for(let i=1;i<12;i++)this.ved.dra([pt[i].clone().add(V(0,-.012,0)),pt[i].clone().add(V(0,.012,0))],()=>.031*(1-.55*i/12),0xa9b070,7);
    for(let i=0;i<52;i++){const t=.38+s()*.62,a=s()*6.3,r=.08+s()*.32,p=pt[Math.floor(t*12)].clone().add(V(Math.cos(a)*r,(s()-.6)*.18,Math.sin(a)*r));f.setHSL(.23+s()*.05,.5,.32+s()*.17);this.l('bambu',p,V(Math.cos(a),.45,Math.sin(a)+.5),.27,f)}}
  langblad(x,y,z,h,b,ut,a,farg){const c=Math.cos(a),q=Math.sin(a),w=V(-q*b,0,c*b),A=V(x,y,z),B=V(x+c*ut*.35,y+h*.62,z+q*ut*.35),C=V(x+c*ut,y+h,z+q*ut);
    this.tri(farg,A.clone().sub(w),A.clone().add(w),B.clone().add(w));this.tri(farg,A.clone().sub(w),B.clone().add(w),B.clone().sub(w));this.tri(farg,B.clone().sub(w),B.clone().add(w),C)}
  kronblad(p,a,l,b,lyft,farg){const c=Math.cos(a),s=Math.sin(a),m=V(p.x+c*l*.6,p.y+lyft*.7,p.z+s*l*.6),e=V(p.x+c*l,p.y+lyft,p.z+s*l),w=V(-s*b,0,c*b);this.tri(farg,p,m.clone().add(w),m.clone().sub(w));this.tri(farg,m.clone().add(w),e,m.clone().sub(w))}
  strand(x,y,z,sort,stor,fro,vinter){const s=slump(fro),f=new T.Color(),[,t,farg]=sort,n=stor?3:1;
    if(t==='lag'){for(let k=0;k<n*3;k++){const X=x+(s()-.5)*.45,Z=z+(s()-.5)*.4;for(let i=0;i<5;i++){f.setHSL(.29,.5,.24+s()*.1);const a=s()*6.3;this.kronblad(V(X,y+.05,Z),a,.13,.06,.05,f)}
        const p=V(X,y+.17+s()*.06,Z);this.ved.dra([V(X,y,Z),p],()=>.006,0x5c7a35,4);for(let i=0;i<5;i++)this.kronblad(p,i*1.257,.065,.028,.025,farg)}return}
    for(let i=0;i<9*n+5;i++){t==='kaveldun'&&vinter?f.setHSL(.11,.35,.42+s()*.14):f.setHSL(.26+s()*.04,.42,.28+s()*.13);this.langblad(x+(s()-.5)*.16*n,y-.03,z+(s()-.5)*.14*n,(t==='kaveldun'?.95:.62)*(.65+s()*.5),.013,.1+s()*.28,s()*6.3,f)}
    for(let i=0;i<n+1;i++){const X=x+(s()-.5)*.16*n,Z=z+(s()-.5)*.16*n,h=(t==='kaveldun'?1.15:.72)*(.85+s()*.3),p=V(X+(s()-.5)*.1,y+h,Z);this.ved.dra([V(X,y,Z),p],()=>.007,vinter?0x9c8a5c:0x5c7a35,4);
      if(t==='kaveldun')this.ved.dra([p.clone().add(V(0,-.2,0)),p.clone().add(V(0,-.19,0)),p.clone().add(V(0,-.02,0)),p],u=>u<.01||u>.99?.004:.024,0x5a3620,7);
      else if(t==='iris'){const a0=s()*6;f.set(farg);for(let k=0;k<3;k++){this.kronblad(p,a0+k*2.094,.13,.045,-.05,f);this.kronblad(p,a0+1.047+k*2.094,.055,.022,.1,f.clone().offsetHSL(0,0,.1));this.kronblad(p.clone().add(V(0,.004,0)),a0+k*2.094,.05,.012,-.005,0xf0c840)}}
      else for(let k=0;k<26;k++){f.set(farg).offsetHSL(0,0,(s()-.5)*.14);this.kronblad(V(X,y+h*(.55+k/26*.47),Z),k*2.4,.05*(1.2-k/32),.017,.02,f)}}}
  smatt(x,y,z,[,n,farg,mitt,h,st],stor,fro){const s=slump(fro),f=new T.Color(),k=stor?9:4;
    for(let i=0;i<k;i++){const X=x+(s()-.5)*(stor?.46:.28),Z=z+(s()-.5)*(stor?.42:.24),H=h*(.75+s()*.5),p=V(X+(s()-.5)*.03,y+H,Z);this.ved.dra([V(X,y,Z),p],()=>.004,0x5d7038,3);
      for(let j=0;j<4;j++){f.setHSL(.28,.4,.2+s()*.12);this.kronblad(V(X,y+.02+(n<1?H*j/5:0),Z),s()*6.3,.06,.02,.03,f)}
      if(n>0){const a0=s()*6;for(let j=0;j<n;j++){f.set(farg).offsetHSL(0,0,(s()-.6)*.06);this.kronblad(p,a0+j/n*6.283,st,st*1.7/n+.004,st*.28,f)}for(let j=0;j<5;j++)this.kronblad(p.clone().add(V(0,.005,0)),j*1.257,st*.26,st*.13,st*.1,mitt)}
      else for(let j=0;j<(n<0?14:4);j++){f.set(farg).offsetHSL(0,0,(s()-.5)*.12);const q=n<0?p.clone().add(V((s()-.5)*st*.9,(s()-.5)*st*1.8,(s()-.5)*st*.9)):V(X+(s()-.5)*.09,y+H*(.5+s()*.5),Z+(s()-.5)*.09);for(let a=0;a<4;a++)this.kronblad(q,a*1.571+s(),st*(n<0?.45:.6),st*.33,st*.3*(a%2?1:-1),f)}}}
  nackros(x,y,z,fro){const s=slump(fro);for(let i=0;i<4;i++){const X=x+(s()-.5)*.9,Z=z+(s()-.5)*.7,r=.15+s()*.1,a0=s()*6;for(let k=0;k<13;k++){const a=a0+k*.45,b=a+.45;this.tri(new T.Color().setHSL(.3,.38,.25+s()*.03),V(X,y,Z),V(X+Math.cos(b)*r,y,Z+Math.sin(b)*r),V(X+Math.cos(a)*r,y,Z+Math.sin(a)*r))}
      if(i===0){const p=V(X,y+.02,Z);for(let k=0;k<20;k++)this.kronblad(p,k*2.4,.12-.003*k,.028,.02+k*.005,0xfffafa);for(let k=0;k<6;k++)this.kronblad(p.clone().add(V(0,.05,0)),k*1.05,.03,.012,.03,0xf2c030)}}}
}
