/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Hällen vid bryggan, efter den på riktigt: slät och mörk nere vid vattnet, sprickor och ljus lav, mossa och torrt gräs uppåt land.
import * as T from 'three';
import {slump,fbm,brus,steg,mix} from './bas.js';
const X0=-9,Z0=-7.6;
// Sprickor: punkt och riktning i hällens egna mått, bredd, djup
const SPR=[[.35,.1,1.25,.085,.2],[-.75,-.2,1.05,.05,.11],[1.2,0,1.5,.06,.12],[-.2,.55,.22,.045,.09]];
const spricka=(x,z)=>{let d=0,inne=0;for(const[a,b,v,br,dj]of SPR){const u=Math.cos(v),w=Math.sin(v),l=(x-a)*u+(z-b)*w,t=(x-a)*w-(z-b)*u+.34*(fbm(l*1.1+a*9,b*7)-.5)+.07*(brus(l*6+a,3)-.5),k=steg(br*2.4,br*.35,Math.abs(t))*steg(2.1,1.2,Math.abs(l));d=Math.max(d,k*dj);inne=Math.max(inne,k)}return[d,inne]};
// Lokala mått: x mot land, z mot verandan. Ger höjd, hur mycket i en spricka och hur nära kanten.
function form(x,z){
  const v=.16,a=x*Math.cos(v)+z*Math.sin(v),b=-x*Math.sin(v)+z*Math.cos(v);
  const kant=Math.hypot(a/2.35,b/1.75)+.34*(fbm(x*.9+31,z*.9+17)-.5)+.07*(brus(x*4+3,z*4)-.5);
  const[sp,inne]=spricka(x,z),kulle=Math.pow(Math.max(0,1-kant*kant/1.1),.62);
  const skikt=(a*.5+b+.5*fbm(x*.8,z*.8+5))*2.6,trapp=skikt-Math.floor(skikt); // avsatser där berget spruckit i skivor
  return[-.34-Math.max(0,kant-1)*1.5+kulle*(.74+.2*steg(-1.2,1.6,a))+.2*(fbm(x*1.3+8,z*1.3+2)-.5)+.03*steg(0,.7,trapp)*(1-steg(.74,1,trapp))*steg(.4,.6,fbm(x*.9+50,z*.9))+.04*(fbm(x*6,z*6)-.5)+.02*(brus(x*19,z*19)-.5)-sp*steg(1.05,.6,kant),inne,kant]}
export function hall(X,vinter){
  const g=new T.PlaneGeometry(5.4,4.3,250,200);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[],f=new T.Color(),q=new T.Color(),s=slump('hallen'),
    berg=new T.Color(0x666a6f),varm=new T.Color(0x6a645d),vat=new T.Color(0x282b2e),lav=new T.Color(0xa9ac9e),mo=new T.Color(vinter?0x7c8a2c:0x71872e),mo2=new T.Color(vinter?0x5c6b28:0x4c6426),lov=new T.Color(0x5a4030);
  const mossa=(x,z,y,inne)=>steg(.5,.57,fbm(x*2+3,z*2+44)*.66+fbm(x*7,z*7)*.24+.3*steg(-1.1,1.7,x)-.16*steg(-.3,1.4,z)+inne*.05)*steg(.1,.24,y);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let[y,inne]=form(x,z);
    const n=fbm(x*2.2+5,z*2.2+9),fin=brus(x*24,z*24),mm=mossa(x,z,y,inne),v=y-.07*(fbm(x*2.5,z*2.5+70)-.5);
    f.copy(berg).lerp(varm,steg(.45,.7,fbm(x*1.6+60,z*1.6))).multiplyScalar(.55+.6*n+.22*fin-.16*brus(x*3,z*15));
    f.lerp(vat,steg(.2,.02,v)*.88);f.lerp(vat,steg(.5,.72,fbm(x*.9+90,z*2.2+4))*.55); // blött och svart nederst, mörka stråk högre upp
    f.lerp(lav,steg(.63,.67,fbm(x*2.4+20,z*2.4+33)*.8+fin*.14+brus(x*9,z*9)*.1)*steg(.08,.2,y)*.8);
    f.multiplyScalar(1-.62*inne);if(inne>.4&&y>.12)f.lerp(lov,.5*brus(x*13,z*13));
    q.copy(mo2).lerp(mo,steg(.3,.75,fbm(x*8+7,z*8)*.8+.2*fin)).multiplyScalar(.62+.3*fin+.3*brus(x*46,z*46));f.lerp(q,mm);y+=mm*(.03+.012*brus(x*9,z*9)+.012*brus(x*26,z*26));
    p.setY(i,y);c.push(f.r,f.g,f.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));o.position.set(X0,0,Z0);o.castShadow=o.receiveShadow=true;
  // Torra grästuvor i sprickorna och upp mot land
  for(let i=0,n=0;i<400&&n<30;i++){const x=mix(-1.6,2.1,s()),z=mix(-1.4,1.4,s()),[y,inne,k]=form(x,z);if(k>.95||y<.2||(inne<.3&&x<.6&&s()<.85))continue;n++;
    const st=.6+s()*.7;for(let j=0;j<26;j++){vinter?f.setHSL(.105+s()*.025,.42,.36+s()*.2):f.setHSL(.17+s()*.08,.38,.27+s()*.17);X.langblad(X0+x+(s()-.5)*.09,y-.01,Z0+z+(s()-.5)*.09,(.07+s()*.1)*st,.0045,(.06+s()*.13)*st,s()*6.3,f)}}
  // Korta strån på mossan, så att den ser mjuk ut på nära håll
  for(let i=0;i<9000;i++){const x=mix(-2.3,2.5,s()),z=mix(-1.7,1.7,s()),[y,inne]=form(x,z);if(mossa(x,z,y,inne)<.55)continue;f.copy(mo2).lerp(mo,s()).multiplyScalar(.8+.6*s());X.langblad(X0+x,y+.025,Z0+z,.016+s()*.022,.0045,.015*s(),s()*6.3,f)}
  return o}
