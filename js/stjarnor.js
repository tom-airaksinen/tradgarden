/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Stjärnhimlen över Årsta. De ljusa stjärnorna står där de står på riktigt den timmen, de svaga är påhittade men följer med runt.
import * as T from 'three';
import {slump,steg} from './bas.js';
const LAT=59.30,LON=18.05,r=Math.PI/180;
// Rektascension i timmar, deklination i grader, ljusstyrka (lägre är ljusare)
const LJUSA=[
 [11.062,61.75,1.8],[11.031,56.38,2.4],[11.897,53.69,2.4],[12.257,57.03,3.3],[12.900,55.96,1.8],[13.399,54.93,2.2],[13.792,49.31,1.9], // Karlavagnen
 [2.530,89.26,2],[17.537,86.59,4.3],[16.766,82.04,4.2],[15.734,77.79,4.3],[14.845,74.16,2.1],[15.345,71.83,3],[16.292,75.76,4.9], // Lilla björnen med Polstjärnan
 [.153,59.15,2.3],[.675,56.54,2.2],[.945,60.72,2.2],[1.430,60.24,2.7],[1.907,63.67,3.4], // Cassiopeja
 [5.919,7.41,.5],[5.242,-8.20,.2],[5.419,6.35,1.6],[5.796,-9.67,2.1],[5.533,-.30,2.2],[5.604,-1.20,1.7],[5.679,-1.94,1.8], // Orion
 [18.616,38.78,0],[18.835,33.36,3.5],[18.982,32.69,3.2],[20.690,45.28,1.3],[20.371,40.26,2.2],[19.512,27.96,3.1],[20.770,33.97,2.5],[19.750,45.13,2.9], // Lyran och Svanen
 [19.846,8.87,.8],[5.278,46,.1],[5.992,44.95,1.9],[5.995,37.21,2.6],[4.950,33.17,2.7],[5.438,28.61,1.7], // Altair och Kusken
 [4.599,16.51,.9],[3.791,24.11,2.9],[3.753,24.11,3.7],[3.772,24.37,3.9],[3.819,24.05,3.6],[3.782,23.95,4.2], // Aldebaran och Plejaderna
 [7.577,31.89,1.6],[7.755,28.03,1.1],[7.655,5.22,.4],[6.752,-16.72,-1.5],[6.629,16.40,1.9], // Tvillingarna, Procyon, Sirius
 [3.405,49.86,1.8],[3.136,40.96,2.1],[3.080,53.51,2.9],[3.715,47.79,3],[3.964,40.01,2.9], // Perseus
 [.140,29.09,2.1],[1.162,35.62,2.1],[2.065,42.33,2.1],[23.063,28.08,2.4],[23.079,15.21,2.5],[.221,15.18,2.8],[21.736,9.88,2.4], // Andromeda och Pegasus
 [14.261,19.18,0],[14.750,27.07,2.4],[15.578,26.71,2.2],[10.140,11.97,1.4],[11.818,14.57,2.1],[10.333,19.84,2],[13.420,-11.16,1], // Arcturus, Norra kronan, Lejonet, Spica
 [21.310,62.59,2.5],[21.478,70.56,3.2],[23.656,77.63,3.2],[17.943,51.49,2.2],[17.507,52.30,2.8],[2.120,23.46,2],[22.961,-29.62,1.2]];
const s=slump('stjarnor'),p=[],m=[],f=[],c=new T.Color();const lagg=(ra,dek,mag)=>{p.push(Math.cos(dek)*Math.cos(ra)*190,Math.cos(dek)*Math.sin(ra)*190,Math.sin(dek)*190);m.push(mag);c.setHSL(s()<.25?.08:.6,.55,.86+s()*.1);f.push(c.r,c.g,c.b)};
for(const[a,d,g]of LJUSA)lagg(a*15*r,d*r,g);for(let i=0;i<3000;i++)lagg(s()*Math.PI*2,Math.asin(s()*2-1),3.7+2.4*Math.sqrt(s()));
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('mag',new T.Float32BufferAttribute(m,1));g.setAttribute('farg',new T.Float32BufferAttribute(f,3));
const uni={t:{value:0},styrka:{value:0},px:{value:2}};
export const stjarnor=new T.Points(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,fog:false,
  vertexShader:`uniform float t,styrka,px;attribute float mag;attribute vec3 farg;varying vec4 v;void main(){vec4 w=modelMatrix*vec4(position,1.);float h=(w.y-modelMatrix[3].y)/190.,l=clamp((6.3-mag)/6.3,0.,1.15);
  float fas=position.x*3.7+position.y*1.3,bl=1.-(.12+.3*(1.-smoothstep(0.,.5,h)))*(.5+.5*sin(t*(2.2+fract(fas)*2.6)+fas)); // låga stjärnor blinkar mest
  v=vec4(farg,styrka*bl*min(1.,.42+1.1*l)*smoothstep(.01,.11,h));gl_PointSize=px*(1.7+1.5*l+2.6*l*l);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'varying vec4 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.12,d));\n#include <colorspace_fragment>\n}'}));
stjarnor.frustumCulled=false;stjarnor.matrixAutoUpdate=false;stjarnor.renderOrder=-1;
// Riktningen mot en punkt på himlen: x öster, y uppåt, z söder
export function vrid(d){const L=(280.46062+360.98564737*(d/864e5-10957.5)+LON)*r,a=Math.cos(L),b=Math.sin(L),k=Math.cos(LAT*r),q=Math.sin(LAT*r);return new T.Matrix4().set(-b,a,0,0,k*a,k*b,q,0,q*a,q*b,-k,0,0,0,0,1)}
// Syns när solen är en bra bit under horisonten och molnen släpper igenom
export function tandStjarnor(d,hojd,w){uni.styrka.value=steg(-5,-13,hojd)*(1-Math.min(1,w.moln*1.1))*(1-Math.min(1,w.dis*1.5));stjarnor.visible=uni.styrka.value>.02;if(stjarnor.visible)stjarnor.matrix.copy(vrid(d));return uni.styrka.value}
export function blinka(tid,K,px){if(!stjarnor.visible)return;uni.t.value=tid;uni.px.value=px;stjarnor.matrix.setPosition(K.position);stjarnor.matrixWorldNeedsUpdate=true}
