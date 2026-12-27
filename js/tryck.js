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
// Är fältet redan markerat utan att tangentbordet syns hjälper inte ett nytt tryck, så då släpps det och markeras om. Ett vanligt tryck lämnas i fred.
export function raddaFalt(){const F='textarea,input:not([type=checkbox],[type=file],[readonly])',missat=new WeakSet();let nu=null,sen=0;
  addEventListener('focusin',()=>sen=Date.now(),true);
  addEventListener('touchstart',e=>{const t=e.changedTouches[0];nu={f:t.target.closest?.(F),id:t.identifier,x:t.clientX,y:t.clientY,tid:Date.now(),spok:e.touches.length>1}},{capture:true,passive:true});
  addEventListener('touchcancel',()=>nu=null,{capture:true,passive:true});
  addEventListener('touchend',e=>{const q=nu,t=[...e.changedTouches].find(t=>t.identifier===q?.id);if(!t)return;nu=null;const f=q.f;if(!f||f.disabled||Date.now()-q.tid>700||Math.hypot(t.clientX-q.x,t.clientY-q.y)>12)return;
    const pa=document.activeElement===f,vv=globalThis.visualViewport,utan=pa&&Date.now()-sen>450&&(!vv||innerHeight-vv.height*vv.scale<100);
    if(utan||!pa&&(q.spok||missat.has(f))){const a=f.selectionStart,b=f.selectionEnd;if(pa)f.blur();f.focus({preventScroll:!q.spok&&pa});if(pa)try{f.setSelectionRange(a,b)}catch{}}
    setTimeout(()=>document.activeElement===f?missat.delete(f):missat.add(f),400)},{capture:true,passive:true})}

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
