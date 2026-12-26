/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Årstabron längst bort i väster: stålbågen närmast den egna stranden, valven över Årsta holmar och den nya röda bron bakom. Efter ett foto från Årstasidan.
import * as T from 'three';
import {fbm,slump,mix,steg} from './bas.js';
import {tagen} from './tag.js';
const X=-82,Z=-38,BAGE=25,BANA=4.2,TOPP=7.5,VALV=8,DELNING=3.95,PELARE=1.6;
// Diset tar bron lite långsammare än annat på samma håll, annars syns den knappt
const dis=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <fog_vertex>','vFogDepth=-mvPosition.z*.66;')};return m};
export function arstabron(man){const G=new T.Group(),mat=(color,q={})=>dis(new T.MeshLambertMaterial({color,...q})),bitar=(farg,lista)=>{const o=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(farg),lista.length),M=new T.Matrix4(),q=new T.Quaternion(),U=new T.Vector3(1,0,0);
    lista.forEach(([a,b,t,d=t],i)=>{const v=b.clone().sub(a),l=v.length();M.compose(a.clone().lerp(b,.5),q.setFromUnitVectors(U,v.divideScalar(l)),new T.Vector3(l,t,d));o.setMatrixAt(i,M)});o.frustumCulled=false;G.add(o);return o},
    V=(x,y,z)=>new T.Vector3(x,y,z),plan=(p,z,farg)=>{const s=new T.Shape(p.map(q=>new T.Vector2(...q))),o=new T.Mesh(new T.ShapeGeometry(s),mat(farg,{side:T.DoubleSide}));o.position.z=z;G.add(o);return o};
  // Bågen: två fackverk med över- och underram som möts nere vid vattnet, och banan som hänger emellan
  const st=[],N=20,o=t=>.35+(TOPP-.35)*4*t*(1-t),n=t=>(TOPP-1.25)*4*t*(1-t),pel=.17;
  for(const z of[-.6,.6]){for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,A=a*BAGE,B=b*BAGE;st.push([V(A,o(a),z),V(B,o(b),z),.27],[V(A,n(a),z),V(B,n(b),z),.27]);
      st.push(i<N/2?[V(A,o(a),z),V(B,n(b),z),.12]:[V(A,n(a),z),V(B,o(b),z),.12]);if(i){st.push([V(A,n(a),z),V(A,o(a),z),.13]);st.push([V(A,Math.min(n(a),BANA),z),V(A,Math.max(n(a),BANA),z),.09])}}}
  for(let i=1;i<N;i++){const a=i/N;if(o(a)>BANA+1.2)st.push([V(a*BAGE,o(a),-.6),V(a*BAGE,o(a),.6),.1])}
  st.push([V(-.2,BANA,0),V(BAGE+16,BANA,0),.34,1.4]);for(let i=0;i<5;i++)st.push([V(BAGE+1.5+i*3,-.3,0),V(BAGE+1.5+i*3,BANA,0),.3,1]);
  // Kontaktledningens stolpar
  for(let s=-VALV*DELNING;s<BAGE+14;s+=2.7)if(s<1||s>BAGE-2)st.push([V(s,BANA,.55),V(s,BANA+1.05,.55),.06],[V(s,BANA+.95,.55),V(s,BANA+.95,-.2),.05]);
  bitar(0xb9bba6,st);
  // Valven i betong
  const L=VALV*DELNING+PELARE,s=new T.Shape([[0,-.4],[0,BANA+.2],[-L,BANA+.2],[-L,-.4]].map(q=>new T.Vector2(...q))),r=(DELNING-.95)/2;
  for(let i=0;i<VALV;i++){const c=-PELARE-(i+.5)*DELNING+.45,h=new T.Path();h.moveTo(c-r,-.35);h.lineTo(c-r,BANA-.75-r);h.absarc(c,BANA-.75-r,r,Math.PI,0,true);h.lineTo(c+r,-.35);h.closePath();s.holes.push(h)}
  const v=new T.Mesh(new T.ExtrudeGeometry(s,{depth:1.4,bevelEnabled:false,curveSegments:14}),mat(0xb5a48c));v.position.z=-.7;G.add(v);bitar(0xc2b299,[[V(.15,BANA+.22,0),V(-L,BANA+.22,0),.16,1.62],[V(-PELARE+.35,-.4,0),V(.25,-.4,0),1.4,2]]);
  // Nya bron, rödbrun och slank, strax bakom
  const ny=[[V(BAGE+18,BANA-.15,3.4),V(-L-2,BANA-.15,3.4),.4,1.5]];for(let k=-4;k<4;k++){const p=6+k*10.6;if(p<-L||p>BAGE+16)continue;ny.push([V(p,-.4,3.4),V(p,BANA-.2,3.4),.5,.6]);for(const q of[-1,1])ny.push([V(p,BANA-.62,3.4),V(p+q*3.4,BANA-.36,3.4),.3,1.2])}bitar(0x7d3b2c,ny);
  // Träden på Årsta holmar, framför och bakom valven, och på den egna stranden vid bågens fäste
  const kal=man>10||man<4,host=man===10,trad=(a,b,h,fro,z,farg)=>{const p=[[a,-.6]],w=b-a;for(let x=a;x<=b;x+=.16){const r=Math.min(3,w*.16),k=.25+.75*Math.sqrt(steg(a,a+r,x)*steg(b,b-r,x)),kr=(l,m)=>Math.abs(Math.sin(x*l+fro+m*fbm(x*.5+fro,m)));p.push([x,-.1+k*h*(.45+.4*fbm(x*.22+fro,3)+.2*Math.sqrt(kr(1.35,2.6))+.07*kr(4.3,3))])}p.push([b,-.6]);plan(p,z,farg)},
    F=kal?[0x4a4a3c,0x3d4034,0x57513f]:host?[0x6b5a2c,0x46502c,0x8a5a2a]:[0x40573a,0x35492f,0x4d6540];
  trad(-23,-6.5,3.3,20,3.1,F[1]);trad(-L-6,-14,4.6,3,-1.5,F[0]);trad(-L-10,-L+4.5,8.2,88,-1.7,F[0]);trad(-L-8,-20,3.5,51,-2.4,F[2]);trad(BAGE-1.5,BAGE+44,5.6,70,-2,F[1]);trad(BAGE+4,BAGE+60,7,31,4,F[0]);
  // Landet bortom bron: låga åsar och några hus
  {const p=[[-60,-1]];for(let x=-60;x<=150;x+=.4)p.push([x,1.6+3.4*fbm(x*.045+12,5)+.8*fbm(x*.6+9,2)]);p.push([150,-1]);plan(p,58,kal?0x3d4238:0x3c5232);const h=slump('sodra'),b=[];for(let i=0;i<24;i++){const x=-40+i*4.4+h()*3,w=2+h()*3,t=3+h()*2.6;b.push([V(x,t/2,57),V(x+w,t/2,57),t,1])}bitar(0xa89f92,b)}
  // Lyktor längs banan när det skymmer
  const g=new T.BufferGeometry(),p=[];for(let a=-L;a<BAGE+14;a+=1.35)p.push(a,BANA+.5,-.8);g.setAttribute('position',new T.Float32BufferAttribute(p,3));const pm=new T.PointsMaterial({color:0xffd79a,size:.62,transparent:true,opacity:0,depthWrite:false});pm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('void main() {','void main() {if(length(gl_PointCoord-.5)>.5)discard;')};const lj=new T.Points(g,pm);lj.frustumCulled=false;G.add(lj);
  G.position.set(X,0,Z);G.rotation.y=-Math.PI/2;const tag=tagen(G,{bana:BANA+.2,norr:-L,soder:BAGE+16,in_soder:BAGE+3,fran:Z-L,till:Z+BAGE+16});
  G.userData.tand=k=>{pm.opacity=k*.95;lj.visible=k>0;tag.ljus(k)};G.userData.tag=tag;
  // Träffar ett tryck på skärmen bron? Banan, bågen och en bit under räknas.
  const p3=new T.Vector3(),pa=(K,a,y)=>{p3.set(a,y,0).applyMatrix4(G.matrixWorld).project(K);return p3.z<1?[(p3.x+1)/2*innerWidth,(1-p3.y)/2*innerHeight]:null};
  // Tåget börjar strax utanför skärmens kant, annars dröjer det innan något händer
  G.userData.kor=K=>{G.updateMatrixWorld();return tag.kor(r=>{const ute=a=>{const q=pa(K,a,BANA);return!q||q[0]<-6||q[0]>innerWidth+6};let a=r>0?-L:BAGE+3;while(ute(a+r*.5)&&(r>0?a<0:a>BAGE))a+=r*.5;return a})};
  G.userData.traff=(K,x,y)=>{G.updateMatrixWorld();for(let a=-L;a<BAGE+8;a+=1.5){const t=a/BAGE,u=pa(K,a,-.3),o1=pa(K,a,Math.max(BANA+1.2,t>0&&t<1?o(t):0));if(u&&o1&&Math.abs(u[0]-x)<20&&y<u[1]+8&&y>o1[1]-12)return true}return false};return G}
