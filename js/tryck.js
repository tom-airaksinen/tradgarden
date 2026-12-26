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
