/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Asken med gamla lappar, på verandans kant. Ett tryck öppnar locket, och sedan kommer minnena fram.
import * as T from 'three';
import {slump} from './bas.js';
const X=-3.72,Y=.535,Z=3.49,B=.44,H=.17,D=.28,t=.016;
export function byggAsk(){const G=new T.Group(),s=slump('asken'),cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,256,64);for(let i=0;i<46;i++){c.strokeStyle=`rgba(60,25,10,${.04+s()*.09})`;c.lineWidth=.5+s()*1.6;const y=s()*64,v=(s()-.5)*7;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(80,y+v,170,y-v,256,y+v*.4);c.stroke()}
  const karta=new T.CanvasTexture(cv);karta.colorSpace=T.SRGBColorSpace;karta.anisotropy=8;
  const mat=(color,q={})=>new T.MeshStandardMaterial({color,roughness:.5,...q}),tra=mat(0x6e4d36,{map:karta}),mork=mat(0x452f22,{map:karta}),ljus=mat(0x80593d,{map:karta}),lapp=[0xf3ead0,0xe6c988,0xecd8a9].map(f=>mat(f,{roughness:.95,side:T.DoubleSide}));
  const lada=(w,h,d,m,x,y,z,till=G)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;till.add(o);return o};
  // Lådan på två låga fötter, med lapparna på högkant
  for(const x of[-1,1])lada(.05,.022,D*.94,mork,x*B*.33,.011,0);const y=.022;
  lada(B,t,D,mork,0,y+t/2,0);for(const z of[-1,1])lada(B,H,t,tra,0,y+H/2,z*(D-t)/2);for(const x of[-1,1])lada(t,H,D-2*t,tra,x*(B-t)/2,y+H/2,0);
  for(let i=0;i<15;i++){const o=lada(.3+s()*.06,.1+s()*.035,.003,lapp[i%3],(s()-.5)*.05,y+.075,-D/2+.035+i*.0145);o.rotation.set(-.12+(s()-.5)*.1,(s()-.5)*.09,(s()-.5)*.08)}
  // Locket vrids kring bakkanten. Ett rött snöre ligger runt det, och en lapp sticker ut i framkant.
  const L=new T.Group();L.position.set(0,y+H,-D/2);lada(B+.03,.024,D+.03,tra,0,.012,D/2,L);lada(B-.02,.008,D-.02,ljus,0,.027,D/2,L);const sno=mat(0x9c3a2c,{roughness:.9});lada(.016,.007,D+.034,sno,B*.2,.0335,D/2,L);lada(.016,.026,.004,sno,B*.2,.012,D+.017,L);G.add(L);
  const ut=lada(.05,.075,.002,lapp[1],-B*.2,y+H-.034,D/2+.006);ut.rotation.set(-.1,0,.07);
  G.position.set(X,Y,Z);G.rotation.y=.13;let mal=0,nu=0,fart=0;
  const p=new T.Vector3();return Object.assign(G,{
    // Träffytan är minst så stor som en fingertopp
    traff(K,x,y){p.set(X,Y+.12,Z).project(K);if(p.z>1)return false;const px=(p.x+1)/2*innerWidth,py=(1-p.y)/2*innerHeight;p.set(X+B/2,Y+.12,Z).project(K);const b=Math.max(30,Math.abs((p.x+1)/2*innerWidth-px)+6);return Math.abs(x-px)<b&&Math.abs(y-py)<Math.max(26,b*.72)},
    lock(oppet,genast){mal=oppet?1:0;if(genast){nu=mal;fart=0;L.rotation.x=-nu*1.75}},oppen:()=>mal===1,vinkel:()=>nu,
    steg(dt){if(nu===mal&&!fart)return false;fart+=((mal-nu)*60-fart*13)*dt;nu+=fart*dt;if(mal===0&&nu<0){nu=0;fart=0}if(Math.abs(mal-nu)<.002&&Math.abs(fart)<.02){nu=mal;fart=0}L.rotation.x=-nu*1.75;return true}})}
