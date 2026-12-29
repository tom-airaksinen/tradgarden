/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// iPhone tror ibland att ett finger ligger kvar, till exempel när man byter app mitt i ett svep. Då räknas varje tryck som det andra fingret och knapparna får inget klick.
// Här räddas trycket: kom det inget klick strax efter att fingret lyftes, så klickar vi själva.
const ner=new Map(),klick=new WeakMap(),K='tradgarden.raddade';let raddad=null;
export const forstorad=()=>(globalThis.visualViewport?.scale||1)>1.02;
export const raddade=()=>{try{return+localStorage.getItem(K)||0}catch{return 0}};
export function radda(){
  addEventListener('touchstart',e=>{for(const t of e.changedTouches)ner.set(t.identifier,{b:t.target.closest?.('button,summary'),x:t.clientX,y:t.clientY,tid:Date.now(),spok:e.touches.length>1})},{capture:true,passive:true});
  addEventListener('touchcancel',e=>{for(const t of e.changedTouches)ner.delete(t.identifier)},{capture:true,passive:true});
  addEventListener('touchend',e=>{for(const t of e.changedTouches){const q=ner.get(t.identifier);ner.delete(t.identifier);const b=q?.b;if(!b||Date.now()-q.tid>700||Math.hypot(t.clientX-q.x,t.clientY-q.y)>12)continue;
    if(b.closest('dialog')&&!q.spok)continue; // i en ruta kan ett tryck vara till för att stanna en rullning
    const fran=q.tid;setTimeout(()=>{if(klick.get(b)>=fran||!b.isConnected||b.disabled||!b.getClientRects().length||document.querySelector('dialog:modal')&&!b.closest('dialog'))return;raddad={b,tid:Date.now()};try{localStorage.setItem(K,raddade()+1)}catch{}b.click()},380)}},{capture:true,passive:true});
  // Kommer det riktiga klicket ändå, fast sent, ska det inte räknas två gånger
  addEventListener('click',e=>{const b=e.target.closest?.('button,summary');if(e.isTrusted&&raddad&&raddad.b===b&&Date.now()-raddad.tid<1000){e.stopImmediatePropagation();e.preventDefault();return}if(b)klick.set(b,Date.now())},true)}

// Samma sak för fälten man skriver i, men där måste det ske medan fingret lyfts: iPhone visar bara tangentbordet om markeringen kommer direkt ur ett tryck.
// Därför markeras fältet här vid varje tryck, utan att vänta på telefonens egen tolkning. Är det redan markerat men tangentbordet inte syns släpps det och markeras om.
// Hur det gick skrivs upp, bara på enheten, och visas under Fler val: det går inte att återskapa felet på en dator.
const FL='tradgarden.falt';export const faltlogg=()=>{try{const l=JSON.parse(localStorage.getItem(FL));return{rader:[],kort:null,...l}}catch{return{rader:[],kort:null}}};
export function raddaFalt(){const F='textarea,input:not([type=checkbox],[type=file],[readonly])',iphone=/iPhone/.test(navigator.userAgent),vv=globalThis.visualViewport,fingrar=new Map();let sen=0,rullat=0,koll=0,slack=0,sistTouch=0;
  // Tangentbordet är uppe när ytan har krympt sedan fältet markerades, eller när man skriver. Höjden kan ha fastnat sedan förra gången, så det är ändringen som räknas.
  const hojden=()=>vv?vv.height*vv.scale:innerHeight,bredd=()=>Math.round(vv?vv.width*vv.scale:innerWidth);let upp=false,bas=hojden(),lag=bas,br=bredd();
  const mat=()=>{const h=hojden(),b=bredd();if(Math.abs(b-br)>50){br=b;bas=lag=h;upp=false}else if(upp){if(h>lag+100){upp=false;bas=h}else lag=Math.min(lag,h)}else if(h<bas-100&&document.activeElement?.matches(F)){upp=true;lag=h}else bas=Math.max(bas,h)};
  vv?.addEventListener('resize',mat);addEventListener('input',e=>{if(e.isTrusted&&e.target.matches?.(F)){upp=true;lag=hojden()}},true);
  addEventListener('focusin',e=>{sen=Date.now();clearTimeout(slack);if(!upp&&e.target.matches?.(F))bas=hojden()},true);
  addEventListener('focusout',()=>{clearTimeout(slack);slack=setTimeout(()=>{upp=false;bas=hojden()},500)},true);
  // Bara rullning i det som fältet ligger i räknas, inte när telefonen skjuter på hela sidan
  addEventListener('scroll',e=>{if(e.target.matches?.('dialog'))rullat=e.timeStamp},{capture:true,passive:true});
  // Loggen: vad som hände med de senaste trycken, och hur många tryck som alls kom fram sedan rutan öppnades. Ligger bara på telefonen.
  const kl=()=>new Date().toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'}),andra=f=>{if(!iphone)return;const l=faltlogg();f(l);try{localStorage.setItem(FL,JSON.stringify({rader:l.rader,kort:l.kort}))}catch{}},skriv=(vad,q)=>andra(l=>{l.rader=[...l.rader,`${kl()} ${vad}${q?.spok?', extra finger':''} (${Math.round(hojden())}/${innerHeight})`].slice(-8)});
  const rakna=(k,d)=>d&&andra(l=>{if(l.kort?.id!==d.dataset.oppnad)l.kort={id:d.dataset.oppnad,kl:kl(),finger:0,pek:0,falt:0};l.kort[k]++});
  const faltet=(m,x,y)=>m.closest?.(F)||(m.closest?.('button,summary,a')?null:document.elementFromPoint(x,y)?.closest(F))||null;
  function markera(f,q){const pa=document.activeElement===f;
    if(!pa)f.focus();else if(Date.now()-sen>450&&!upp){const a=f.selectionStart,b=f.selectionEnd;f.blur();f.focus({preventScroll:true});try{f.setSelectionRange(a,b)}catch{}}
    clearTimeout(koll);koll=setTimeout(()=>{mat();skriv(document.activeElement!==f?'fältet släpptes':upp?'tangentbord':'inget tangentbord',q)},1100)}
  addEventListener('touchstart',e=>{sistTouch=e.timeStamp;for(const t of e.changedTouches){const f=faltet(t.target,t.clientX,t.clientY),d=t.target.closest?.('#logg');rakna('finger',d);if(f)rakna('falt',d);fingrar.set(t.identifier,{f,x:t.clientX,y:t.clientY,tid:e.timeStamp,spok:e.touches.length>1,rull:rullat&&e.timeStamp-rullat<150})}},{capture:true,passive:true});
  addEventListener('touchcancel',e=>{for(const t of e.changedTouches){if(fingrar.get(t.identifier)?.f)skriv('avbrutet av telefonen',fingrar.get(t.identifier));fingrar.delete(t.identifier)}},{capture:true,passive:true});
  addEventListener('touchend',e=>{sistTouch=e.timeStamp;for(const t of e.changedTouches){const q=fingrar.get(t.identifier),f=q?.f;fingrar.delete(t.identifier);if(!f||f.disabled||!f.isConnected)continue;
    const langt=Math.hypot(t.clientX-q.x,t.clientY-q.y)>16,nej=q.rull?'rullningen stannades':langt?'fingret drogs':e.timeStamp-q.tid>700?'långt tryck':rullat>q.tid?'rutan rullade':'';
    if(nej){skriv(nej,q);continue}markera(f,q)}},{capture:true,passive:true});
  // Kommer det bara pekhändelser och inga fingertryck får de duga
  let pek=null;addEventListener('pointerdown',e=>{rakna('pek',e.target.closest?.('#logg'));pek=e.pointerType==='touch'?{id:e.pointerId,f:faltet(e.target,e.clientX,e.clientY),x:e.clientX,y:e.clientY,tid:e.timeStamp}:null},{capture:true,passive:true});
  addEventListener('pointerup',e=>{const q=pek;pek=null;if(!q?.f||q.id!==e.pointerId||sistTouch>=q.tid-60||e.timeStamp-q.tid>700||Math.hypot(e.clientX-q.x,e.clientY-q.y)>16||document.activeElement===q.f)return;
    skriv('bara pekare');markera(q.f)},{capture:true,passive:true})}

// Två tryck tätt efter varandra: iPhone rullar eller förstorar då hela sidan, i vissa webbläsare även fast sidan säger nej. Därför stoppas telefonens egen tolkning och klicket görs här i stället.
// Utanför rutorna gäller det varje tryck, i rutorna bara det andra. Tiden tas från händelsen själv, för sidan kan vara upptagen när den kommer fram.
export function dubbeltryck(){let forra=null,nu=null;
  addEventListener('touchstart',e=>{const t=e.changedTouches[0];nu=e.touches.length===1?{x:t.clientX,y:t.clientY,tid:e.timeStamp,id:t.identifier}:null},{capture:true,passive:true});
  addEventListener('touchend',e=>{const t=e.changedTouches[0],mal=t.target,trad=mal.id==='scen',q=nu;nu=null;if(forstorad())return;if(trad&&e.cancelable)e.preventDefault(); // trädgården lyssnar på fingret själv och behöver inget klick
    if(!q||t.identifier!==q.id||e.timeStamp-q.tid>350||Math.hypot(t.clientX-q.x,t.clientY-q.y)>12){forra=null;return}
    const andra=forra&&q.tid-forra.tid<450&&Math.hypot(q.x-forra.x,q.y-forra.y)<60;forra={x:q.x,y:q.y,tid:e.timeStamp};
    if(trad||!e.cancelable||mal.closest?.('dialog')&&!andra||mal.closest?.('input,textarea,select,label,a'))return;e.preventDefault();
    if(mal.isConnected&&!mal.closest?.('button:disabled'))mal.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1,clientX:t.clientX,clientY:t.clientY}))},{capture:true,passive:false});
  // Har webbläsaren ändå förstorat sidan: be den gå tillbaka, och släpp fram dess eget nyp så att det alltid går att ta sig ut
  const vv=globalThis.visualViewport,meta=document.querySelector('meta[name=viewport]'),text=meta?.content;let bad=0;
  vv?.addEventListener('resize',()=>{const f=forstorad();document.documentElement.classList.toggle('forstorad',f);if(!f||bad||!meta)return;bad=1;setTimeout(()=>{meta.content=text.replace('initial-scale=1','initial-scale=1.0001');setTimeout(()=>{meta.content=text;setTimeout(()=>bad=0,600)},60)},120)});
  // Skulle sidan ändå ha glidit iväg åker den tillbaka. Tangentbordet får flytta den medan man skriver.
  const hem=()=>{if(!document.activeElement?.matches?.('input,textarea')&&(scrollY||scrollX||document.body.scrollTop||visualViewport?.offsetTop>1&&visualViewport.scale<1.01)){scrollTo(0,0);document.body.scrollTop=0}};
  addEventListener('scroll',hem,{passive:true});globalThis.visualViewport?.addEventListener('scroll',hem,{passive:true});addEventListener('focusout',()=>setTimeout(hem,300))}
