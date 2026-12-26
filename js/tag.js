/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Tågen över Årstabron: ett pendeltåg (X60) och ett X2000. De byggs först när någon trycker på bron, och ritas bara mellan brons ändar.
import * as T from 'three';
const H=.84,B=.56,SPAR=.34;
const SORT={pendel:{vagnar:6,l:2.95,nos:.62,fart:5.6,tak:0xc3c8cd},x2000:{vagnar:7,l:3.85,nos:1.15,fart:8.5,tak:0x54585b}};
// Sidan målas på en bild: bredden är vagnens längd, höjden hela vagnen. Den andra bilden är fönstren som lyser när det är mörkt.
function sida(sort,l,nos){const W=512,N=112,rita=()=>{const c=document.createElement('canvas');c.width=W;c.height=N;return c},a=rita(),b=rita(),c=a.getContext('2d'),e=b.getContext('2d'),X=u=>u/l*W,p=sort==='pendel';
  c.fillStyle=p?'#d3d8dd':'#8b8e8c';c.fillRect(0,0,W,N);c.fillStyle=p?'#4a5058':'#3f4244';c.fillRect(0,N-16,W,16);e.fillStyle='#000';e.fillRect(0,0,W,N);
  if(!p){c.fillStyle='#777a79';for(let y=60;y<94;y+=6)c.fillRect(0,y,W,2)}
  const slut=nos?l-nos-.15:l-.12;
  if(p){c.fillStyle='#2f7fc4';for(const u of[.24,.68]){c.fillRect(X(l*u)-22,22,44,N-38)}c.fillRect(0,12,W,5);if(nos){c.beginPath();c.moveTo(X(l-nos-.25),12);c.lineTo(X(l-.35),12);c.lineTo(X(l),70);c.lineTo(X(l),90);c.lineTo(X(l-.25),74);c.fill()}}
  const steg=p?.27:.33;for(let u=.14;u+steg*.7<slut;u+=steg){if(p&&[.24,.68].some(q=>Math.abs(u+steg*.35-l*q)<.22))continue;c.fillStyle='#1b2126';c.fillRect(X(u),32,X(steg*.7),28);e.fillStyle='#ffd9a0';e.fillRect(X(u),32,X(steg*.7),28)}
  if(p)for(const u of[.24,.68]){e.fillStyle='#d8b888';e.fillRect(X(l*u)-15,32,30,30)}
  if(nos){c.fillStyle='#14181c';c.beginPath();c.moveTo(X(l-nos*.72),24);c.lineTo(X(l-nos*.45),30);c.lineTo(X(l-nos*.3),56);c.lineTo(X(l-nos*.72),56);c.fill()}
  return[a,b].map(k=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.repeat.set(1/l,1/H);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.anisotropy=8;return t})}
function bygg(sort,mellan,fran,till){const q=SORT[sort],G=new T.Group(),lys=[];
  // Bara det som är ute på bron syns
  const kapa=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying float vLangs;\n'+s.vertexShader.replace('#include <fog_vertex>','vFogDepth=-mvPosition.z*.66;vLangs=(modelMatrix*vec4(position,1.)).z;');
      s.fragmentShader='varying float vLangs;\n'+s.fragmentShader.replace('void main() {',`void main() {if(vLangs<${fran.toFixed(2)}||vLangs>${till.toFixed(2)})discard;`)};return m},
    tak=kapa(new T.MeshLambertMaterial({color:q.tak})),form=nos=>{const s=new T.Shape(),n=nos?q.nos:0;s.moveTo(.04,0);s.lineTo(q.l-.04-n*.12,0);if(n){s.lineTo(q.l-.04,H*.2);s.bezierCurveTo(q.l-.04,H*.5,q.l-n*.5,H*.98,q.l-n,H)}else s.lineTo(q.l-.04,H);s.lineTo(.04,H);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:B,bevelEnabled:false,curveSegments:10});g.translate(-q.l/2,0,-B/2);return g},
    slag=nos=>{const[map,emissiveMap]=sida(sort,q.l,nos),m=kapa(new T.MeshLambertMaterial({map,emissiveMap,emissive:0xffffff,emissiveIntensity:0}));lys.push(m);return[form(nos),[m,tak]]},A=slag(q.nos),M=slag(0),L=q.vagnar*q.l;
  for(let i=0;i<q.vagnar;i++){const sist=i===q.vagnar-1,o=new T.Mesh(...(i&&!sist?M:A));o.position.x=(i+.5)*q.l-L;if(!i)o.rotation.y=Math.PI;G.add(o)}
  // Strålkastare fram, rött bak
  for(const[x,farg]of[[-.06,0xfff3d0],[-L+.06,0xd8261c]]){const o=new T.Mesh(new T.BoxGeometry(.1,.09,B*.82),kapa(new T.MeshBasicMaterial({color:farg})));o.position.set(x,H*.27,0);G.add(o)}
  G.traverse(o=>{o.frustumCulled=false});G.visible=false;mellan.add(G);return{G,L,...q,sort,ljus:k=>lys.forEach(m=>{m.emissiveIntensity=k*1.25})}}
// norr och soder är brons ändar längs banan, fran och till samma ändar ute i världen
export function tagen(mellan,{bana,norr,soder,in_soder,fran,till}){const alla={};let ljus=0;
  return{ljus(k){ljus=k;for(const t of Object.values(alla))t.ljus(k)},
    kor(vid){const ute=Object.values(alla).filter(t=>t.pa),lediga=Object.keys(SORT).filter(s=>!alla[s]?.pa);if(!lediga.length)return null;
      const s=lediga[Math.floor(Math.random()*lediga.length)],t=alla[s]||=bygg(s,mellan,fran,till);t.ljus(ljus);t.r=ute.length?-ute[0].r:Math.random()<.5?1:-1;
      // Vänstertrafik: norrgående på västra spåret. Tåget börjar precis utanför bild, så att det syns direkt.
      t.x=vid?.(t.r)??(t.r>0?norr:in_soder);t.G.rotation.y=t.r>0?0:Math.PI;t.G.position.set(t.x,bana,-t.r*SPAR);t.pa=t.G.visible=true;return{sort:s,at:t.r>0?'söder':'norr'}},
    steg(dt){for(const t of Object.values(alla))if(t.pa){t.x+=t.r*t.fart*dt;t.G.position.x=t.x;if(t.r>0?t.x-t.L>soder:t.x+t.L<norr)t.pa=t.G.visible=false}},
    ute:()=>Object.values(alla).filter(t=>t.pa).map(t=>({sort:t.sort,at:t.r>0?'söder':'norr',x:t.x}))}}
