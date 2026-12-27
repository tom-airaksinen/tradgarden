/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Djuren: fjärilar bland blommorna, en fågel i taget, flyttfågelsträck och harspår. Bara fjärilarna beror på dagarna, resten kommer och går som de vill.
import * as T from 'three';
import {slump,steg,mix} from './bas.js';
import * as M from './mark.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random,mellan=(a,b)=>a+(b-a)*R(),val=l=>l[Math.floor(R()*l.length)],MAT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const riktning=(o,x,z)=>Math.atan2(-z,x);
const mal=(g,f)=>{const p=g.attributes.position,n=g.attributes.normal,c=[],k=new T.Color();for(let i=0;i<p.count;i++){k.set(typeof f==='function'?f(n.getX(i),n.getY(i),n.getZ(i)):f);c.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g};

// Fjärilar. Vingen ligger i planet, x framåt och z utåt, med mörkare kant.
const FRAM=[[.12,.02],[.5,.3],[.62,.72],[.5,.95],[.22,.86],[-.02,.5]],BAK=[[.04,.02],[.02,.5],[-.12,.78],[-.42,.74],[-.58,.42],[-.4,.08]];
const ARTER={citron:{bas:0xf2e04a,kant:0xe9d23c,st:.105},kal:{bas:0xf7f6ec,kant:0xd9d8cc,spets:0x3a3a3a,st:.1},nassel:{bas:0xe8752a,kant:0x33241c,st:.095},bla:{bas:0x7fa0ee,kant:0xdfe6f6,st:.075},pafagel:{bas:0xb23a22,kant:0x54382c,oga:0x5b86d8,st:.11}};
// Tunna vingar lyser lika på båda sidor
const TUNN=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}});
const vingar={};
function vinge(a){const q=ARTER[a],p=[],c=[],f=new T.Color(),tri=(farg,...l)=>{f.set(farg);for(const[x,z]of l){p.push(x,0,z);c.push(f.r,f.g,f.b)}};
  for(const[k,ut]of[FRAM,BAK].entries()){const m=[0,1].map(i=>ut.reduce((s,v)=>s+v[i],0)/ut.length),inn=ut.map(v=>[mix(m[0],v[0],.8),mix(m[1],v[1],.8)]);
    ut.forEach((v,i)=>{const j=(i+1)%ut.length,rot=i===ut.length-1,kant=rot?q.bas:!k&&q.spets&&(i===1||i===2)?q.spets:q.kant;tri(q.bas,m,inn[i],inn[j]);tri(kant,inn[i],v,ut[j]);tri(kant,inn[i],ut[j],inn[j])});
    if(q.oga){const o=k?[-.36,.56]:[.42,.72];for(let i=0;i<8;i++){const a=i/8*6.283,b=a+.7854;tri(q.oga,o,[o[0]+Math.cos(a)*.1,o[1]+Math.sin(a)*.1],[o[0]+Math.cos(b)*.1,o[1]+Math.sin(b)*.1])}for(let i=p.length-72;i<p.length;i+=3)p[i+1]=.004}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>+(i%3===1)),3));return g}
const kroppen=mal(new T.CapsuleGeometry(.045,.5,3,6).rotateZ(Math.PI/2),0x2e2620);
function fjaril(art){const G=new T.Group(),g=vingar[art]??=vinge(art),h=new T.Mesh(g,TUNN),v=new T.Mesh(g,TUNN);v.scale.z=-1;G.add(h,v,new T.Mesh(kroppen,MAT));G.userData.st=ARTER[art].st;return{G,v:a=>{h.rotation.x=-a;v.rotation.x=a}}}

// Fåglar: huvud, kropp, stjärt och vingar var för sig. Längden är 1 och skalas efter art. x är framåt, fötterna i origo.
const FAGLAR={
  koltrast:{st:.3,slag:8,nabb:0xef9a22,ring:0xef9a22,kropp:()=>0x1b1a1d,huvud:()=>0x1b1a1d,vinge:0x141316,stjart:0x111013},
  talgoxe:{st:.2,slag:12,nabb:0x26262a,kropp:(x,y,z)=>y>.3?0x71824a:Math.abs(z)<.26&&x>-.6?0x17181c:0xecd048,huvud:(x,y,z)=>Math.abs(z)>.5&&y<.42&&y>-.55&&x<.62?0xf6f5ee:0x15161a,vinge:0x6f8496,band:0xe8ecea,stjart:0x556a7c},
  domherre:{st:.22,slag:10,nabb:0x1a1a1c,kropp:(x,y,z)=>y>.35?0x858d95:x<-.72?0xf2f1ec:0xc65f4c,huvud:(x,y,z)=>y>.3||x>.6?0x141417:0xc65f4c,vinge:0x1a1b20,band:0xd9dcdc,stjart:0x131317}};
function fagel(art){const q=FAGLAR[art],G=new T.Group(),K=new T.Group(),H=new T.Group(),m=(g,f,x=0,y=0,z=0,till=K)=>{const o=new T.Mesh(mal(g,f),MAT);o.position.set(x,y,z);till.add(o);return o},klot=(a,b,c)=>{const g=new T.SphereGeometry(1,22,16),n=g.attributes.position.clone();g.scale(a,b,c);g.setAttribute('normal',n);return g};
  G.add(K);K.position.y=.27;K.rotation.z=.42;m(klot(.27,.165,.155),q.kropp);H.position.set(.235,.115,0);K.add(H);m(klot(.125,.118,.112),q.huvud,0,0,0,H);
  m(new T.ConeGeometry(.03,.12,7).rotateZ(-Math.PI/2),q.nabb,.165,-.012,0,H);for(const z of[-1,1]){if(q.ring)m(new T.SphereGeometry(.026,8,6),q.ring,.062,.03,z*.086,H);m(new T.SphereGeometry(.021,8,6),0x050506,.07,.032,z*(q.ring?.093:.088),H)}
  const stj=new T.Group();stj.position.set(-.22,.02,0);K.add(stj);m(new T.BoxGeometry(.36,.018,.085),q.stjart,-.17,0,0,stj);
  const falld=[-1,1].map(z=>{const w=m(klot(.24,.105,.03),q.vinge,-.06,.035,z*.148);w.rotation.z=.1;const l=[w];if(q.band){const b=m(new T.BoxGeometry(.03,.13,.012),q.band,.04,.02,z*.176);b.rotation.z=.35;l.push(b)}return l}).flat();
  // Utfälld vinge: fjädrarna som en solfjäder
  const sh=new T.Shape([[.12,0],[.16,.22],[.05,.5],[-.06,.56],[-.14,.42],[-.2,.2],[-.16,0]].map(p=>new T.Vector2(...p))),flyg=[-1,1].map(z=>{const g=new T.ShapeGeometry(sh);g.rotateX(Math.PI/2);if(z<0)g.scale(1,1,-1);const w=new T.Group();w.position.set(.02,.08,z*.1);m(g,q.vinge,0,0,0,w);K.add(w);return w});
  const ben=[-1,1].map(z=>m(new T.CylinderGeometry(.009,.009,.17,5),0x4a3b32,0,.075,z*.05,G));G.scale.setScalar(q.st);
  return{G,K,H,stj,q,vinge(a){for(const w of falld)w.visible=a==null;for(const w of ben)w.visible=a==null;flyg.forEach((w,i)=>{w.visible=a!=null;w.rotation.x=(i?-1:1)*(a||0)})}}}

// Sträcket: en plog av tranor eller gäss långt bort över vattnet, som en enda form som räknas om varje bild
const MAX=19;
function byggStrack(){const p=new Float32Array(MAX*30*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x333333,side:T.DoubleSide,fog:false,transparent:true}));m.frustumCulled=false;m.visible=false;m.renderOrder=1;return{m,p,g}}

export function byggDjur({S,still,snabbt=false}){
  let man=6,ut={hojd:-20,w:{moln:0,regn:0,sno:0,dis:0,vind:null,tacke:0},tim:12},blommor=[],flygare=[],spar=null,grenar=[];
  const vanta=(a,b)=>snabbt?1:mellan(a,b),dag=()=>ut.hojd>3&&ut.w.regn<.15&&ut.w.sno<.1&&ut.w.dis<.6&&(ut.w.vind??2)<9;
  // --- Fjärilar
  const F=new T.Group();S.add(F);
  const pa=(b,i)=>V(b.x+Math.sin(i*2.4)*.07,b.y,b.z+Math.cos(i*2.4)*.07);
  function nyaFjarilar(){F.clear();flygare=[];const vikt=blommor.reduce((a,b)=>a+b.n,0),n=!vikt?0:man===4?Math.min(2,Math.ceil(vikt/8)):man>4&&man<9?Math.min(4,Math.ceil(vikt/8)):0,s=slump('fjaril'+man),sort=man===4?['citron']:man===5?['citron','kal','nassel','pafagel']:['bla','kal','nassel','pafagel','citron'];
    for(let i=0;i<n;i++){const f=fjaril(sort[i%sort.length]),b=blommor[Math.floor(s()*blommor.length)];f.p=pa(b,i);f.i=i;f.t=still?1e9:s()*5;f.stor=0;f.fas=s()*6;f.G.position.copy(f.p);f.G.rotation.y=s()*6;f.v(.6);F.add(f.G);flygare.push(f)}}
  function fladdra(dt,tid){const ute=dag();F.visible=ute||flygare.some(f=>f.stor>.02);if(!F.visible)return;
    for(const f of flygare){f.stor=still?+ute:f.stor+((ute?1:0)-f.stor)*(1-Math.exp(-dt*2.5));f.G.scale.setScalar(Math.max(.001,f.stor*f.G.userData.st));if(still)continue;f.t-=dt;
      if(!f.till){f.v(.75+.62*Math.sin(tid*1.3+f.fas));if(f.t>0)continue; // sitter och öppnar vingarna sakta
        const nara=blommor.filter(b=>{const d=Math.hypot(b.x-f.p.x,b.z-f.p.z);return d>.4&&d<4.5}),b=val(nara.length?nara:blommor);f.fran=f.p.clone();f.till=pa(b,f.i);f.lang=Math.max(1.6,f.fran.distanceTo(f.till)/.75);f.u=0;f.hog=mellan(.35,.95);f.sid=mellan(.15,.5)*(R()<.5?-1:1)}
      const G=f.G,fore=G.position.clone();f.u=Math.min(1,f.u+dt/f.lang);const u=f.u,e=u*u*(3-2*u),k=Math.sin(u*Math.PI),dx=f.till.x-f.fran.x,dz=f.till.z-f.fran.z,l=Math.hypot(dx,dz)||1,s=(Math.sin(u*f.lang*2.6+f.fas)*.22+f.sid)*k;
      G.position.set(mix(f.fran.x,f.till.x,e)-dz/l*s,mix(f.fran.y,f.till.y,e)+k*f.hog+k*(Math.sin(tid*7.3+f.fas)*.045+Math.sin(tid*4.1+f.fas*2)*.06),mix(f.fran.z,f.till.z,e)+dx/l*s);
      const X=G.position.x-fore.x,Z=G.position.z-fore.z;if(Math.hypot(X,Z)>1e-4){let v=riktning(0,X,Z)-G.rotation.y;v-=Math.PI*2*Math.round(v/Math.PI/2);G.rotation.y+=v*Math.min(1,dt*6)}G.rotation.z=.25*k;
      f.v(.45+.95*Math.sin(tid*(46+f.i%3*5)+f.fas)*(Math.sin(tid*2.3+f.fas)>.82?.15:1)); // korta glid mellan slagen
      if(u>=1){f.p=f.till;f.till=null;f.t=mellan(3,10);G.rotation.z=0}}}
  // --- Fågeln
  const b=M.BRYGGA,racke=(a,c)=>V(b.x+b.dx*a+b.dz*c,b.y+.976,b.z+b.dz*a-b.dx*c),nock=x=>V(x,1.775,M.GRUS.z0-.45),hang=(dx,dz,u,t)=>V(8+dx*t+Math.sin(t*7+dx)*.09,2.05+u*Math.sin(t*2.35)*1.15-t*t*.35+Math.sin(t*11+dx*3)*.035+.042*(1-.8*t),-7.55+dz*t);
  const FASTA=[...[3.6,4.9,11.4,12.8,14.2,16.4].map(nock),racke(4.7,1.22),racke(6.9,1.22),racke(5.4,-1.22),racke(2.6,.68),V(-1.9,1.6,.9),V(1.9,1.6,.9),hang(-.45,3.7,1,.55),hang(1.9,3.45,.75,.6)];
  let X=null,lage='borta',tills=vanta(5,14),plats=null,bana=null,blickar={y:0,till:0,t:0},vrid=0,sitt=0;
  const farFagel=()=>ut.hojd>-3&&ut.w.regn<.5&&ut.w.sno<.7&&ut.w.dis<.9,sorter=()=>man>10||man<3?['domherre','talgoxe','domherre']:man>2&&man<9?['koltrast','koltrast','talgoxe']:['koltrast','talgoxe'];
  const platser=()=>[...FASTA,...grenar],valjPlats=x=>{const l=platser().filter(p=>p!==plats),n=l.filter(p=>Math.abs(p.x-x)<6);return n.length&&R()<.8?val(n):val(l)};
  function flyg(A,B,hem){const d=B.clone().sub(A),l=d.length(),upp=V(0,1,0);bana={k:new T.CubicBezierCurve3(A,A.clone().addScaledVector(d,.3).addScaledVector(upp,hem?-.05*l:.12*l+.3),B.clone().addScaledVector(d,-.22).addScaledVector(upp,hem?.05*l:-.35),B),u:0,lang:Math.max(.7,l/6.5)};X.vinge(0)}
  const utanfor=(p,ner)=>{const s=R()<.5?-1:1;return V(p.x+s*mellan(22,27),p.y+mellan(4,7),p.z-mellan(2,8))};
  function satt(p){plats=p;lage='sitter';bana=null;sitt=vanta(25,70);X.G.position.copy(p);X.G.rotation.set(0,vrid,0);X.K.rotation.z=.42;X.vinge(null)}
  const slang=()=>{S.remove(X.G);X.G.traverse(o=>o.geometry?.dispose())};
  function in_(x,p){if(X)slang();const art=val(sorter());X=fagel(art);X.art=art;S.add(X.G);plats=null;const B=p||valjPlats(x);plats=B;lage='in';flyg(utanfor(B),B);X.G.position.copy(bana.k.v0)}
  function vidare(x,skramd){if(lage!=='sitter')return;const A=plats;if(!skramd&&farFagel()&&R()<.5){const B=valjPlats(x);plats=B;lage='in';flyg(A.clone(),B);return}lage='ut';flyg(A.clone(),utanfor(A),true)}
  function fagla(dt,tid,x){if(still){const ja=farFagel();if(ja&&!X){in_(x);satt(plats)}if(X)X.G.visible=ja;return}
    if(lage==='borta'){tills-=dt;if(tills<=0&&farFagel())in_(x);return}
    const G=X.G;if(bana){bana.u=Math.min(1,bana.u+dt/bana.lang);const u=lage==='in'?1-(1-bana.u)**1.35:bana.u**1.25,p=bana.k.getPoint(u),t=bana.k.getTangent(Math.min(.999,u));G.position.copy(p);vrid=riktning(0,t.x,t.z);const br=lage==='in'?steg(.86,1,bana.u):0;G.rotation.y=vrid;X.K.rotation.z=mix(Math.asin(Math.max(-1,Math.min(1,t.y)))*.7,.75,br);
      // Småfåglar slår några slag och glider sedan, så att banan går i vågor
      const glid=lage==='in'&&bana.u<.8&&Math.sin(tid*5)>.45;X.vinge(glid?-.1:.2+.95*Math.sin(tid*X.q.slag*6.283));if(bana.u>=1){if(lage==='in'){vrid=(vrid+mellan(-.5,.5));satt(plats)}else{slang();X=null;lage='borta';plats=null;tills=vanta(12,45)}}return}
    sitt-=dt;blickar.t-=dt;if(blickar.t<=0){blickar.t=mellan(.4,2.2);blickar.till=mellan(-1.1,1.1);blickar.ner=R()<.25?-.5:0;if(R()<.12)blickar.hopp=.22;if(R()<.3)blickar.stj=.5}
    blickar.y+=(blickar.till-blickar.y)*Math.min(1,dt*16);X.H.rotation.y=blickar.y;X.H.rotation.z=-.42+(blickar.ner||0);X.K.position.y=.27+Math.sin(tid*2.4)*.006;
    if(blickar.stj>0){blickar.stj-=dt;X.stj.rotation.z=-.5*Math.sin(blickar.stj/.5*Math.PI)}else X.stj.rotation.z=0;
    if(blickar.hopp>0){blickar.hopp-=dt;const q=Math.max(0,blickar.hopp)/.22;G.position.y=plats.y+.05*Math.sin(q*Math.PI);G.rotation.y=vrid+=dt*3}else G.position.y=plats.y;
    if(sitt<=0||!farFagel())vidare(x,!farFagel())}
  // --- Flyttfåglarna: åt nordost på våren, åt sydväst på hösten
  const L=byggStrack();S.add(L.m);let nasta=vanta(14,45),st=null;
  const flyttar=()=>[3,4,9,10].includes(man)&&ut.hojd>-3&&ut.w.regn<.4&&ut.w.sno<.4&&ut.w.dis<.3;
  function stracket(K){const trana=man===4||man===9||R()<.5,n=Math.round(mellan(9,MAX)),rad=[0,0],l=[[0,0]];for(let i=1;i<n;i++){const s=R()<.58?0:1;rad[s]++;l.push([-rad[s]*2.7+mellan(-.3,.3),(s?-1:1)*rad[s]*2.3+mellan(-.3,.3)])}
    const w=Math.tan(K.fov*Math.PI/360)*K.aspect*135+38,var_=man<6,s=var_?1:-1,x=K.position.x,z=K.position.z;st={trana,l:l.map(q=>[...q,R()*.9,R()*6]),x:x-s*w,z:z-(var_?112:142),y:K.position.y+mellan(27,33),dx:s*.94,dz:-s*.34,kvar:2*w/.94+60,fart:8.5};L.g.setDrawRange(0,n*30);L.m.visible=true}
  function strack(dt,tid,K){if(still)return;if(!st){nasta-=dt;if(nasta<=0&&flyttar())stracket(K);return}
    st.x+=st.dx*st.fart*dt;st.z+=st.dz*st.fart*dt;st.kvar-=st.fart*dt;if(st.kvar<=0||!flyttar()&&!st.sista){L.m.visible=false;st=null;nasta=vanta(150,360);return}
    let i=0;const{p}=L,{dx,dz,trana}=st,h=trana?1.35:1,N=trana?.95:.7,S0=trana?-.95:-.5;
    for(const[a,c,f,o]of st.l){const ox=st.x+dx*a-dz*c,oz=st.z+dz*a+dx*c,oy=st.y+Math.sin(tid*.6+o)*.35,fl=trana?3.1:5.2,v=tid*fl*2+f*1.6+a*.22,glid=trana&&Math.sin(tid*.5+o)>.5?.25:1,y1=Math.sin(v)*.3*h*glid,y2=Math.sin(v-.75)*.72*h*glid+.08;
      const P=(x,y,z)=>{p[i++]=ox+dx*x-dz*z;p[i++]=oy+y;p[i++]=oz+dz*x+dx*z};
      P(N,.06,0);P(0,.02,.13);P(S0,0,0);P(N,.06,0);P(0,.02,-.13);P(S0,0,0);P(N,.06,0);P(.1,.16,0);P(S0,0,0);P(N,.06,0);P(.1,-.15,0);P(S0,0,0);
      for(const s of[-1,1]){const z1=s*.5*h,z2=s*1.12*h;P(.24,.05,s*.08);P(-.22,.04,s*.08);P(.2,y1,z1);P(-.22,.04,s*.08);P(.2,y1,z1);P(-.2,y1,z1);P(.2,y1,z1);P(-.2,y1,z1);P(-.12,y2,z2)}}
    L.g.attributes.position.needsUpdate=true}
  // --- Harspår: två små tassar i rad och två stora bredvid varandra framför, språng efter språng
  const VAGAR=[[[-7,-5.8],[-4.4,-3.3],[-1.2,-1.7],[1.6,-.9],[4.3,-.55],[7.2,-1.5],[9.4,-1.6],[11.6,-.9],[13.9,.3],[16.6,.2],[18.8,-.9],[19,-4],[18.6,-7]],[[-7.2,-6.8],[-4.2,-5.9],[-2.3,-4.3],[.2,-4.4],[1.7,-6.2],[2,-9]],[[-6.8,-.6],[-4.2,-1.3],[-1.4,-.8],[.7,-2.2],[.4,-4.6],[-2.2,-5],[-3.2,-8.2]]],PAIS=[[-25,-3.2],[-19,-1.6],[-14.5,-.5],[-11.4,-1],[-9.6,-.2],[-8.4,.1]];
  function harspar(vag,is,s){const k=new T.CatmullRomCurve3(vag.map(q=>V(q[0],0,q[1]))),l=k.getLength(),t=[],O=new T.Object3D();if(s()<.5)k.points.reverse();
    for(let a=.2;a<l;a+=.72+s()*.3){const p=k.getPointAt(a/l),q=k.getTangentAt(a/l),r=riktning(0,q.x,q.z);for(const[x,z,L_,B]of[[-.2,.02,.036,.028],[-.06,-.02,.036,.028],[.13,.075,.075,.036],[.15,-.075,.075,.036]]){const X=p.x+q.x*x-q.z*z,Z=p.z+q.z*x+q.x*z,grus=X>M.GRUS.x0-.1&&X<M.GRUS.x1+.1&&Z>M.GRUS.z0&&Z<M.GRUS.z1+.1,y=is?-.112:grus?.056:M.hojd(X,Z)+.022;if(!is&&y<-.05)continue;O.position.set(X,y,Z);O.rotation.set(0,r+(s()-.5)*.2,0);O.scale.set(L_,1,B);O.updateMatrix();t.push(O.matrix.clone())}}
    const m=new T.InstancedMesh(new T.CircleGeometry(1,14).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:is?0x4e626e:0x8296ad,transparent:true,opacity:is?.6:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,userData:{tork:1}}),t.length);t.forEach((q,i)=>m.setMatrixAt(i,q));m.frustumCulled=false;m.visible=false;m.renderOrder=1;return m}
  const visaSpar=()=>{if(!spar)return;const ja=spar.ja&&ut.tim>=5;spar.land.visible=ja&&ut.w.tacke>.35&&ut.w.sno<.6;if(spar.is)spar.is.visible=ja&&ut.w.sno<.6};
  const api={
    // Ny månad: blommorna och grenarna är nya, och haren tar en annan väg varje dag
    manad(q){man=q.man;blommor=q.blommor;grenar=q.grenar;nyaFjarilar();const s=slump('hare'+q.dag);spar=null;if(man>10||man<4){spar={ja:!q.idag||snabbt||s()<.6,land:harspar(VAGAR[Math.floor(s()*3)],false,s),is:q.is?harspar(PAIS,true,s):null};q.rot.add(spar.land);if(spar.is)q.rot.add(spar.is)}
      if(X&&!sorter().includes(X.art)||plats&&!platser().includes(plats)){if(X)slang();X=null;bana=null;plats=null;lage='borta';tills=vanta(5,14)}
      if(st){st=null;L.m.visible=false}nasta=vanta(14,45)},
    ljus(q){ut=q;L.m.material.color.copy(q.himmel).multiplyScalar(.15);visaSpar()},
    steg(dt,tid,K,x){fladdra(dt,tid);fagla(dt,tid,x);strack(dt,tid,K)},
    // Ett tryck på fågeln: den lyfter
    traff(K,x,y){if(!X||lage!=='sitter'||still)return false;const p=X.G.position.clone();p.y+=.27*X.q.st;const d=p.distanceTo(K.position);p.project(K);if(p.z>1||Math.hypot((p.x+1)/2*innerWidth-x,(1-p.y)/2*innerHeight-y)>Math.max(20,X.q.st*.7*innerHeight/(2*d*Math.tan(K.fov*Math.PI/360))))return false;vidare(0,true);return true},
    info:()=>({fjarilar:F.visible?flygare.filter(f=>f.stor>.5).length:0,flyger:flygare.filter(f=>f.till).length,fagel:X&&X.G.visible?{art:X.art,lage,p:X.G.position.toArray()}:null,strack:st?{n:st.l.length,x:st.x,z:st.z,y:st.y,dx:st.dx}:null,spar:!!spar?.land.visible,isspar:!!spar?.is?.visible,platser:platser().map(p=>p.toArray())}),
    prova:{fagel(i,art){if(X)slang();X=fagel(art||val(sorter()));X.art=art||'';S.add(X.G);vrid=-1.1;satt(platser()[i]);sitt=1e6},strack(K){stracket(K);st.sista=1}}};
  api.fj=i=>flygare[i]?.G.position.toArray();return api}
