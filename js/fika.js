/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Mellan sex och nio på morgonen: en orange termos och en blå vikkåsa med rykande svart kaffe, på bänkens yttre hörn.
import * as T from 'three';
import {BRYGGA} from './mark.js';
export const fikadags=d=>d.getHours()>=6&&d.getHours()<9;
export function fika(){const b=BRYGGA,G=new T.Group(),v=(...p)=>p.map(q=>new T.Vector2(...q)),mat=(color,roughness,q={})=>new T.MeshStandardMaterial({color,roughness,userData:{tork:1},...q}),
    add=(g,m,x,y,z,till=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;till.add(o);return o};
  // Termosen: 26 cm hög, med rundad mugg som lock och en svart ring under
  const or=mat(0xea8232,.55,{emissive:0xea8232,emissiveIntensity:.07}),te=new T.Group();add(new T.LatheGeometry(v([0,0],[.035,0],[.038,.004],[.038,.176]),36),or,0,0,0,te);add(new T.CylinderGeometry(.0385,.0385,.004,36),mat(0x15171a,.7),0,.178,0,te);
  add(new T.LatheGeometry(v([.0375,.18],[.0365,.237],[.034,.249],[.028,.257],[.018,.26],[0,.261]),36),or,0,0,0,te);G.add(te);
  // Kåsan: knäckt vägg som går att vika ihop, och en tunga att hålla i
  const ka=new T.Group(),bl=mat(0x2a60e2,.5,{emissive:0x2a60e2,emissiveIntensity:.08,side:T.DoubleSide});add(new T.LatheGeometry(v([0,.002],[.036,.002],[.042,.008],[.046,.026],[.047,.03],[.0475,.034],[.045,.056],[.043,.063],[.041,.063],[.043,.055],[.0445,.034]),40),bl,0,0,0,ka);
  add(new T.BoxGeometry(.026,.004,.034),bl,.047,.061,0,ka);add(new T.CylinderGeometry(.0422,.0422,.001,36),mat(0x0b0605,.12),0,.0605,0,ka).castShadow=false;ka.position.set(-.105,0,.012);ka.rotation.y=2.4;G.add(ka);
  // Ångan: slingor som stiger, vrids av vinden och tunnas ut
  const u={tid:{value:0},ljus:{value:1}},an=new T.Mesh(new T.PlaneGeometry(.17,.4),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float tid,ljus;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float y=v.y,x=(v.x-.5)*2.;x+=(n(vec2(y*2.6-tid*.55,3.))-.5)*1.3*y;float b=mix(.36,.85,y),k=exp(-x*x/(b*b)*2.6)*smoothstep(1.,.7,abs(v.x-.5)*2.);
float s=n(vec2(x*3.2+n(vec2(y*4.-tid*.9,7.))*1.8,y*4.2-tid*1.25))*.65+n(vec2(x*6.5+9.,y*8.-tid*1.9))*.35;float a=k*smoothstep(.3,.72,s)*smoothstep(0.,.07,y)*pow(1.-y,1.3);gl_FragColor=vec4(vec3(ljus),min(1.,a*1.1));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));an.position.set(-.105,.25,.012);an.renderOrder=3;G.add(an);
  // Samma läge och spegling som bryggan
  const V=new T.Group();G.position.set(b.l-1.5+.93,b.y+.4845,-.87-.15);V.add(G);V.position.set(b.x,0,b.z);V.rotation.y=Math.atan2(-b.dz,b.dx);V.scale.z=-1;V.visible=false;
  const W=new T.Vector3();V.userData.rok=(tid,ljus,kam)=>{u.tid.value=tid;u.ljus.value=ljus;V.updateWorldMatrix(true,true);an.parent.worldToLocal(W.copy(kam));an.rotation.y=Math.atan2(W.x-an.position.x,W.z-an.position.z)};return V}
