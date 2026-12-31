/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Vädret i Årsta just nu, från Open-Meteo (CC BY 4.0). Avstängt tills man slår på det, och ihågkommet på enheten.
import * as T from 'three';
import {slump,steg} from './bas.js';
const K='tradgarden.vader',URLEN='https://api.open-meteo.com/v1/forecast?latitude=59.30&longitude=18.05&current=temperature_2m,snow_depth,weather_code,cloud_cover,wind_speed_10m&wind_speed_unit=ms&timezone=Europe%2FStockholm';
// Kod från WMO: [ord, regn, snö, dis], styrka 0–1
const KOD={0:['Klart'],1:['Mest klart'],2:['Halvklart'],3:['Mulet'],45:['Dimma',0,0,1],48:['Dimma',0,0,1],51:['Lätt duggregn',.2],53:['Duggregn',.3],55:['Tätt duggregn',.45],56:['Underkylt duggregn',.25],57:['Underkylt duggregn',.4],61:['Lätt regn',.4],63:['Regn',.65],65:['Kraftigt regn',1],66:['Underkylt regn',.4],67:['Underkylt regn',.8],71:['Lätt snöfall',0,.35],73:['Snöfall',0,.65],75:['Kraftigt snöfall',0,1],77:['Kornsnö',0,.4],80:['Lätta regnskurar',.4],81:['Regnskurar',.65],82:['Kraftiga regnskurar',1],85:['Snöbyar',0,.5],86:['Kraftiga snöbyar',0,1],95:['Åska',.9],96:['Åska med hagel',1],99:['Åska med hagel',1]};
const KLART={moln:0,regn:0,sno:0,dis:0,vind:null,tacke:0};
let pa=false,data=null,hamtat=0,lage='',andrad=()=>{};try{pa=localStorage.getItem(K)==='1'}catch{}
export const vader={get pa(){return pa},get text(){return lage},
  // Månader som inte är nu visas i klart väder.
  nu:akt=>pa&&akt&&data||KLART,
  satt(v){pa=v;try{v?localStorage.setItem(K,'1'):localStorage.removeItem(K)}catch{}hamtat=0;if(v)return hamta();lage='';andrad()},
  starta(cb){andrad=cb;hamta();setInterval(hamta,6e4)},farsk:()=>hamta()};
async function hamta(){if(!pa||document.hidden||Date.now()-hamtat<9e5)return;hamtat=Date.now();if(!data){lage='Hämtar vädret...';andrad()}
  try{const r=await fetch(URLEN,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;const c=(await r.json()).current,k=KOD[c.weather_code]||KOD[3],[ord,regn=0,sno=0,dis=0]=k;
    if(!Number.isFinite(c.temperature_2m)||!Number.isFinite(c.cloud_cover))throw 0;
    data={moln:Math.max(c.cloud_cover/100,regn||sno||dis?.8:0),regn,sno,dis,vind:Number.isFinite(c.wind_speed_10m)?c.wind_speed_10m:3,tacke:Math.max(steg(0,.08,c.snow_depth||0)*.95,sno*.25)};
    lage=`${ord}, ${Math.round(c.temperature_2m).toString().replace('-','−').replace(/^−0$/,'0')}° i Årsta`}
  catch{hamtat=Date.now()-84e4;data=null;lage='Kunde inte hämta vädret. Försöker igen om en stund.'}andrad()}
// Snötäcke och väta på allt som vetter uppåt
const U={sno:{value:0},vat:{value:0}};
export function vadra(rot){rot.traverse(o=>{for(const m of[o.material].flat())if(m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial)&&!m.userData.tork&&!m.userData.vader){m.userData.vader=1;const f=m.onBeforeCompile,k=f.toString()+'vader';
  m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.uSno=U.sno;s.uniforms.uVat=U.vat;s.fragmentShader='uniform float uSno;uniform float uVat;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float upp=dot(normalize(normal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));diffuseColor.rgb*=1.-.3*uVat;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.25,.75,upp)*uSno);}`)};m.customProgramCacheKey=()=>k}})}
// Nederbörden faller i en låda kring det man tittar på och börjar om uppifrån.
const NR=1500,NS=2200,H=11,uni={t:{value:0},mitt:{value:new T.Vector3()},bred:{value:new T.Vector2(26,14)},lut:{value:0},farg:{value:new T.Color()},skala:{value:600}};
const FALL=`uniform float t,lut;uniform vec3 mitt;uniform vec2 bred;vec3 fall(vec3 p,float v){float y=mod(p.y-t*v,1.)*${H}.;return vec3(mitt.x+(p.x-.5)*bred.x+lut*(y-5.),y-.1,mitt.z+(p.z-.5)*bred.y);}`;
const s=slump('nederbord'),lada=(n,k)=>{const p=[];for(let i=0;i<n;i++){const q=[s(),s(),s()];for(let j=0;j<k;j++)p.push(...q)}return p};
const regn=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lada(NR,2),3));g.setAttribute('ande',new T.Float32BufferAttribute(Array.from({length:NR*2},(_,i)=>i%2),1));
  return new T.LineSegments(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,vertexShader:FALL+'attribute float ande;varying float a;void main(){vec3 q=fall(position,.72+.2*position.x);q+=vec3(lut*.32,.32,0.)*ande;a=1.-ande;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'uniform vec3 farg;varying float a;void main(){gl_FragColor=vec4(farg,.12+.34*a);\n#include <colorspace_fragment>\n}'}))})();
const flingor=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lada(NS,1),3));
  return new T.Points(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,vertexShader:FALL+'uniform float skala;void main(){vec3 q=fall(position,.075+.04*position.z);q.x+=.35*sin(t*.9+position.x*40.);q.z+=.3*sin(t*.7+position.z*50.);vec4 m=viewMatrix*vec4(q,1.);gl_PointSize=clamp(skala*(.045+.05*fract(position.x*91.))/-m.z,2.,20.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 farg;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(farg*1.25,smoothstep(.5,.15,d)*.9);\n#include <colorspace_fragment>\n}'}))})();
for(const o of[regn,flingor]){o.frustumCulled=false;o.visible=false;o.renderOrder=3}
// Regnet på vattnet: ringar som vidgar sig och tonar bort. De böjer speglingen, och syns mörka mot himlen och ljusa mot träden.
export const pavatten={regn:{value:0},regnTid:uni.t};
export const DROPPAR=`uniform float regn,regnTid;
vec3 slumpa(vec2 p,float k){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+k*.137);q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
// xy: lutningen, z: hur mycket kam det är här
vec3 droppar(vec2 p){vec3 u=vec3(0.);vec2 f=fwidth(p);float px=max(f.x,f.y),syns=1.-smoothstep(.07,.2,px);if(syns<=0.)return u;
  for(int i=0;i<4;i++){float k=float(i),c=.8+.27*k;vec2 g=p/c+k*vec2(3.7,8.1),id=floor(g);float ti=regnTid/(1.25+.2*k)+slumpa(id,k).x,n=mod(floor(ti),97.),t=fract(ti);vec3 b=slumpa(id+n*vec2(17.,31.),k+5.);if(b.z>.15+.8*regn)continue;
    vec2 d=(fract(g)-.32-.36*b.xy)*c;float l=length(d),v=max(.014+.014*t,px*.6),r=t*.3*c,a=(1.-t)*sqrt(1.-t)*smoothstep(0.,.05,t)*min(1.,.02/v+.35);
    float e=(l-r)/v,e2=(l-r*.5)/v,h=exp(-e*e),h2=.55*exp(-e2*e2)*step(.12,t);u+=vec3(d/max(l,.001)*(e*h+e2*h2),h+h2)*a*syns;}
  return u;}
`;
export const nederbord=new T.Group();nederbord.add(regn,flingor);
export function visaVader(w,ljus){U.sno.value=w.tacke;pavatten.regn.value=w.regn;U.vat.value=w.regn?Math.min(1,.4+w.regn):0;regn.visible=w.regn>0;flingor.visible=w.sno>0;regn.geometry.setDrawRange(0,2*Math.round(NR*w.regn));flingor.geometry.setDrawRange(0,Math.round(NS*w.sno));uni.lut.value=Math.min(.6,(w.vind||0)*.035);uni.farg.value.setScalar(.12+.62*ljus)}
export function fall(tid,x,z,vid,djup,skala){uni.t.value=tid;uni.mitt.value.set(x,0,z);uni.bred.value.set(vid,djup);uni.skala.value=skala}
