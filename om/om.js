/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
(()=>{
const lugnt=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Filmerna spelas bara när de syns. Knappen pausar, och då förblir de pausade.
const oga=new IntersectionObserver(l=>{for(const{target:v,isIntersecting:syns}of l){if(!syns)v.pause();else if(!v.dataset.stopp&&!v.ended)v.play().catch(()=>{})}},{threshold:.25});
for(const v of document.querySelectorAll('video[data-auto]')){const b=document.createElement('button');b.type='button';b.className='spela';
  const visa=()=>{const star=v.paused;b.classList.toggle('pa',star);b.setAttribute('aria-label',star?'Spela filmen':'Pausa filmen')};
  b.onclick=()=>{if(v.paused){delete v.dataset.stopp;v.play().catch(()=>{})}else{v.dataset.stopp=1;v.pause()}};v.addEventListener('play',visa);v.addEventListener('pause',visa);v.addEventListener('ended',visa);
  if(lugnt)v.dataset.stopp=1;v.after(b);visa();if(getComputedStyle(v).display==='none')b.hidden=true;oga.observe(v)}
// Öppningen har en film på bredden och en på höjden. Bara den som syns har en knapp.
addEventListener('resize',()=>{for(const v of document.querySelectorAll('.start video'))v.nextElementSibling.hidden=getComputedStyle(v).display==='none'});

// Dra genom året och dagen: två bilder tonas över varandra efter var reglaget står
for(const S of document.querySelectorAll('[data-skjut]')){const L=JSON.parse(S.querySelector('script').textContent),B=S.querySelector('.bild'),r=S.querySelector('input'),o=S.querySelector('output'),t=S.querySelector('.vad');r.style.setProperty('--n',L.length-1);
  const bilder=L.map(([fil],i)=>{const m=new Image();m.alt='';m.decoding='async';m.dataset.fil=fil+'.webp';B.append(m);return m}),hamta=i=>{const m=bilder[i];if(m&&!m.src)m.src=m.dataset.fil};
  const rita=()=>{const x=+r.value,i=Math.floor(x),f=x-i,n=Math.round(x);hamta(i);if(f)hamta(i+1);bilder.forEach((m,k)=>m.style.opacity=k===i?1:k===i+1?f:0);if(o.value!==L[n][1]){o.value=L[n][1];t.textContent=L[n][2]}r.setAttribute('aria-valuetext',L[n][1]+'. '+L[n][2])};
  let rort=false,kor=0;const glid=(till,tid,klar)=>{cancelAnimationFrame(kor);const a=+r.value,t0=performance.now();(function f(nu){const q=Math.min(1,Math.max(0,(nu-t0)/tid));r.value=a+(till-a)*(q*q*(3-2*q));rita();if(q<1)kor=requestAnimationFrame(f);else klar?.()})(t0)};
  const ta=()=>{rort=true;cancelAnimationFrame(kor)};r.addEventListener('pointerdown',ta);r.addEventListener('input',()=>{ta();rita()});
  // Släpper man mellan två bilder glider reglaget till den närmaste
  r.addEventListener('change',()=>lugnt?(r.value=Math.round(r.value),rita()):glid(Math.round(r.value),220));
  r.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!s)return;e.preventDefault();ta();r.value=Math.round(+r.value)+s;rita()});
  rita();
  new IntersectionObserver((l,q)=>{if(l.some(e=>e.isIntersecting)){q.disconnect();bilder.forEach((_,i)=>hamta(i))}},{rootMargin:'120% 0%'}).observe(S);
  // Första gången bilden syns går den igenom allt av sig själv, tills man tar i reglaget
  if(!lugnt)new IntersectionObserver((l,q)=>{if(!l.some(e=>e.isIntersecting))return;q.disconnect();Promise.all(bilder.map(m=>m.decode().catch(()=>{}))).then(()=>{if(!rort)glid(L.length-1,(L.length-1-r.value)*1300)})},{threshold:.6}).observe(B)}

const k=document.getElementById('kopiera');k.onclick=async()=>{const p=document.getElementById('prompt');try{await navigator.clipboard.writeText(p.textContent);k.textContent='Texten är kopierad'}catch{const s=getSelection(),r=document.createRange();r.selectNodeContents(p);s.removeAllRanges();s.addRange(r);k.textContent='Texten är markerad, kopiera den nu'}setTimeout(()=>k.textContent='Kopiera texten',3000)};
})();
