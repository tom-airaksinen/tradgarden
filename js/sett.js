/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Vad man redan har sett växa på den här enheten, så att det som kommit från Hälsa, Flippa eller en annan enhet också får växa upp.
import {VANOR,niva} from './dagar.js';
import {lager} from './lager.js';
const K='tradgarden.sett',las=()=>{try{const q=JSON.parse(localStorage.getItem(K));return q&&typeof q==='object'?q:null}catch{return null}},skriv=q=>{try{localStorage.setItem(K,JSON.stringify(q))}catch{}};
// En dag blir {vana: nivå, tack: 1 + antal bilder}. Inga texter och inga tal.
const kort=q=>{const h={};for(const v in VANOR){const n=niva(v,q.habits[v]);if(n)h[v]=n}if(q.tack||q.foton.length)h.tack=1+q.foton.length;return h};
// Dag+vana för allt nytt bland dagarna. Första gången räknas allt som redan sett.
export function osedda(dagar){const ut=new Set();if(!lager.inlast)return ut;const S=las();if(!S){skriv(Object.fromEntries(lager.alla().map(q=>[q.date,kort(q)])));return ut}
  for(const q of dagar){const h=kort(q);for(const v in h)if(h[v]>(S[q.date]?.[v]||0))ut.add(q.date+v)}return ut}
// Ger en funktion som minns månaden så som den såg ut när den byggdes
export function minnare(manad,dagar){if(!lager.inlast)return()=>{};const nu=dagar.map(q=>[q.date,kort(q)]);
  return()=>{const S=las()||{};for(const d in S)if(d.startsWith(manad+'-'))delete S[d];for(const[d,h]of nu)S[d]=h;skriv(S)}}
