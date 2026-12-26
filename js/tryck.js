/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// iPhone tror ibland att ett finger ligger kvar, till exempel när man byter app mitt i ett svep. Då räknas varje tryck som det andra fingret och knapparna får inget klick.
// Här räddas trycket: kom det inget klick strax efter att fingret lyftes, så klickar vi själva.
const ner=new Map(),klick=new WeakMap(),K='tradgarden.raddade';let raddad=null;
export const raddade=()=>{try{return+localStorage.getItem(K)||0}catch{return 0}};
export function radda(){
  addEventListener('touchstart',e=>{for(const t of e.changedTouches)ner.set(t.identifier,{b:t.target.closest?.('button,summary'),x:t.clientX,y:t.clientY,tid:Date.now(),spok:e.touches.length>1})},{capture:true,passive:true});
  addEventListener('touchcancel',e=>{for(const t of e.changedTouches)ner.delete(t.identifier)},{capture:true,passive:true});
  addEventListener('touchend',e=>{for(const t of e.changedTouches){const q=ner.get(t.identifier);ner.delete(t.identifier);const b=q?.b;if(!b||Date.now()-q.tid>700||Math.hypot(t.clientX-q.x,t.clientY-q.y)>12)continue;
    if(b.closest('dialog')&&!q.spok)continue; // i en ruta kan ett tryck vara till för att stanna en rullning
    const fran=q.tid;setTimeout(()=>{if(klick.get(b)>=fran||!b.isConnected||b.disabled||!b.getClientRects().length||document.querySelector('dialog:modal')&&!b.closest('dialog'))return;raddad={b,tid:Date.now()};try{localStorage.setItem(K,raddade()+1)}catch{}b.click()},380)}},{capture:true,passive:true});
  // Kommer det riktiga klicket ändå, fast sent, ska det inte räknas två gånger
  addEventListener('click',e=>{const b=e.target.closest?.('button,summary');if(e.isTrusted&&raddad&&raddad.b===b&&Date.now()-raddad.tid<1000){e.stopImmediatePropagation();e.preventDefault();return}if(b)klick.set(b,Date.now())},true)}

// Två tryck tätt efter varandra: iPhone rullar då upp hela sidan, fast den inte går att rulla. Därför stoppas det andra trycket och klicket görs här i stället.
export function dubbeltryck(){let forra=null,nu=null;
  addEventListener('touchstart',e=>{const t=e.changedTouches[0];nu=e.changedTouches.length===1?{x:t.clientX,y:t.clientY,tid:Date.now(),id:t.identifier}:null},{capture:true,passive:true});
  addEventListener('touchend',e=>{const t=e.changedTouches[0],mal=t.target,trad=mal.id==='scen',q=nu;nu=null;if(trad&&e.cancelable)e.preventDefault(); // trädgården lyssnar på fingret själv och behöver inget klick
    if(!q||t.identifier!==q.id||Date.now()-q.tid>350||Math.hypot(t.clientX-q.x,t.clientY-q.y)>12){forra=null;return}
    const andra=forra&&q.tid-forra.tid<400&&Math.hypot(q.x-forra.x,q.y-forra.y)<60;forra={x:q.x,y:q.y,tid:Date.now()};
    if(!andra||trad||!e.cancelable||mal.closest?.('input,textarea,select,label,a'))return;e.preventDefault();
    if(mal.isConnected&&!mal.closest?.('button:disabled'))mal.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:t.clientX,clientY:t.clientY}))},{capture:true,passive:false});
  // Skulle sidan ändå ha glidit iväg åker den tillbaka. Tangentbordet får flytta den medan man skriver.
  const hem=()=>{if(!document.activeElement?.matches?.('input,textarea')&&(scrollY||scrollX||document.body.scrollTop||visualViewport?.offsetTop>1&&visualViewport.scale<1.01)){scrollTo(0,0);document.body.scrollTop=0}};
  addEventListener('scroll',hem,{passive:true});globalThis.visualViewport?.addEventListener('scroll',hem,{passive:true});addEventListener('focusout',()=>setTimeout(hem,300))}
