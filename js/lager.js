/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Var dagarna bor. Lägen: demo (påhittade), lokal (bara den här enheten) och moln (inloggad).
// Den som var inloggad sist börjar i hamtar, och ser aldrig påhittade dagar medan de egna är på väg.
import {KONFIG} from './firebase-config.js';
import {VANOR} from './dagar.js';
const SDK='https://www.gstatic.com/firebasejs/10.12.2/',NL='tradgarden.lage',ND='tradgarden.dagar',NS='tradgarden.sett';
const lokalt=['localhost','127.0.0.1'].includes(location.hostname),EMU=lokalt&&new URLSearchParams(location.search).has('emulator');
const konf=EMU?{apiKey:'demo',projectId:'demo-tradgarden',authDomain:'localhost'}:lokalt&&new URLSearchParams(location.search).has('utanmoln')?null:KONFIG;
const las=k=>{try{return localStorage.getItem(k)}catch{return null}},skriv=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch{return false}};
// Små bilder till raderna, bara i minnet här. Kön hämtar dem i förväg, tre åt gången.
const tummar=new Map(),ko=[];let igang=0;
// De små bilderna är hela bilden i text (data:), inte en tillfällig adress: iPhone tappar sådana när appen legat i bakgrunden, och då syns ett frågetecken.
const text=b=>new Promise((ok,nej)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>nej(r.error);r.readAsDataURL(b)});
const url=b=>URL.createObjectURL(b),jpeg=q=>new Blob([q.bild.toUint8Array()],{type:'image/jpeg'});
async function forminska(blob){const b=await createImageBitmap(blob),s=Math.min(1,440/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(b,0,0,c.width,c.height);b.close();const ut=await new Promise(r=>c.toBlob(r,'image/jpeg',.7));if(!ut)throw Error('tumnagel');return ut}
const dok=async r=>{try{const s=await fb.f.getDocFromCache(r);if(s.exists())return s.data()}catch{}return(await fb.f.getDoc(r)).data()};
const sparaBild=async(ref,dag,blob)=>fb.f.setDoc(ref,{dag,typ:'image/jpeg',bild:fb.f.Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer()))});
const dagMed=id=>[...dagar].find(([,q])=>q.foton?.includes?.(id))?.[0];
async function hamtaTumme(id,om){const t=!om&&await dok(fb.tumme(id));if(t)return text(jpeg(t));
  // Bilder från före tumnaglarna får sin första gången de visas
  const q=await dok(fb.foto(id));if(!q)return null;const stor=jpeg(q);let liten;try{liten=await forminska(stor)}catch{return text(stor)}
  const d=dagMed(id);if(d)sparaBild(fb.tumme(id),d,liten).catch(()=>{});return text(liten)}
function beta(){while(igang<3&&ko.length){igang++;lager.tumme(ko.shift()).catch(()=>{}).finally(()=>{igang--;beta()})}}
let dagar=new Map(),lyssna=()=>{},fb=null,avsluta=null;
export const lager={lage:'demo',harMoln:!!konf,epost:null,fel:null,inlast:false, // inlast: de egna dagarna är framme
  // Släpper bara igenom det som ser ut som en dag, vad som än ligger i lagringen.
  dag(d){const q=dagar.get(d)||{},h={};for(const v in VANOR){const n=q.habits?.[v];if(typeof n==='number'&&n>0)h[v]=n}return{date:d,habits:h,tack:typeof q.tack==='string'&&q.tack.trim()?q.tack:null,foton:Array.isArray(q.foton)?q.foton.filter(x=>typeof x==='string'):[],...(k=>k.length?{hjartan:k}:{})(Object.keys(q.hjartan||{}).filter(k=>q.hjartan[k]===true)),...(h.flippa&&Array.isArray(q.halsa?.sprak)?{sprak:q.halsa.sprak.filter(x=>typeof x==='string')}:{})}},
  alla(){return[...dagar.keys()].filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().map(d=>this.dag(d)).filter(q=>q.tack||q.foton.length||Object.keys(q.habits).length)},
  manad(a,m){const p=`${a}-${String(m).padStart(2,'0')}-`;return this.alla().filter(q=>q.date.startsWith(p))},
  forsta(){return this.alla()[0]?.date.slice(0,7)||null},
  // andring: {vana: tal|null, tack: text|null, foton: [id som läggs till], hjartan: {dag eller bildens id: true|null}}. Bara de fälten rörs, så två enheter skriver inte över varandra.
  async satt(d,andring){andra(d,andring);
    if(this.lage==='lokal'){if(!skriv(ND,JSON.stringify(Object.fromEntries(dagar))))throw Error('Telefonen släppte inte in fler dagar.');return}
    if(this.lage==='moln')return fb.skriv(d,andring)},
  // Många dagar i ett svep, [[dag, andring], …]: en skrivning och en ombyggnad i stället för en per dag.
  async sattFlera(l){if(this.lage!=='moln')throw Error('Logga in först.');for(const[d,q]of l)andra(d,q);for(let i=0;i<l.length;i+=400){const b=fb.f.writeBatch(fb.db);for(const[d,q]of l.slice(i,i+400))fb.skriv(d,q,b);await b.commit()}},
  // Ett dokument per bild, så att dagarna går snabbt att hämta och bilderna bara läses när de visas.
  async sparaFoto(id,dag,blob){if(this.lage!=='moln')throw Error('Logga in först.');const t=await forminska(blob).catch(()=>null);await Promise.all([sparaBild(fb.foto(id),dag,blob),t&&sparaBild(fb.tumme(id),dag,t)])},
  // Bilden och dagen skrivs i samma steg. Utan nät köas de och syns ändå direkt.
  async laggFoto(d,blob){if(this.lage!=='moln')throw Error('Logga in först.');const id='f-'+crypto.randomUUID(),t=await forminska(blob).catch(()=>null);tummar.set(id,text(t||blob));return{id,klar:Promise.all([sparaBild(fb.foto(id),d,blob),t&&sparaBild(fb.tumme(id),d,t),this.satt(d,{foton:[id]})])}},
  taBortFoto(d,id){const q=dagar.get(d);if(q)dagar.set(d,{...q,foton:(q.foton||[]).filter(x=>x!==id)});tummar.delete(id);return fb.taBortFoto(d,id)},
  async foto(id){if(this.lage!=='moln')return null;const q=await dok(fb.foto(id));return q?url(jpeg(q)):null},
  // Den lilla bilden. Med om görs den på nytt ur originalet, när den sparade inte går att visa.
  tumme(id,om){if(this.lage!=='moln')return Promise.resolve(null);let p=om?null:tummar.get(id);if(!p){p=hamtaTumme(id,om);tummar.set(id,p);const glom=()=>{if(tummar.get(id)===p)tummar.delete(id)};p.then(u=>u||glom(),glom)}return p},
  hamtaTummar(ids){if(this.lage!=='moln')return;for(const id of ids)if(!tummar.has(id)&&!ko.includes(id))ko.push(id);beta()},
  // Dagar som skrevs på enheten före inloggningen och väntar på att följa med.
  vantar(){try{return Object.keys(JSON.parse(las(ND)||'{}')).length}catch{return 0}},
  // Vad Apple Hälsa senast fyllde i, för att skilja det från det man skrivit själv
  franHalsa(d){const h=dagar.get(d)?.halsa;return h&&typeof h==='object'?h:{}},
  biljett(){return fb.auth.currentUser.getIdToken()},
  borjaLokalt(){skriv(NL,'lokal');this.lage='lokal';lasLokalt();lyssna()},
  async starta(cb){lyssna=cb;const l=las(NL);if(l==='lokal'&&!konf){this.lage='lokal';lasLokalt();return}
    if(l==='moln'&&konf)this.lage='hamtar';if(this.lage==='hamtar')try{await Promise.race([anslut().then(()=>fb.klar),new Promise(r=>setTimeout(r,6000))])}catch(e){this.fel='Kunde inte nå inloggningen. Är du uppkopplad?'}},
  async loggaIn(e,l){await anslut();await fb.klar;await fb.a.signInWithEmailAndPassword(fb.auth,e,l);await fb.data},
  async glomt(e){await anslut();await fb.a.sendPasswordResetEmail(fb.auth,e)},
  // Utloggning tömmer enheten. Därför får inget osparat ligga kvar i kön.
  async loggaUt(){if(this.lage==='moln'){const ok=await Promise.race([fb.f.waitForPendingWrites(fb.db).then(()=>1),new Promise(r=>setTimeout(r,5000))]);if(!ok)throw Error('Allt är inte uppladdat än. Försök igen när du har nät.');
      avsluta?.();avsluta=null;skriv(NL,null);skriv(NS,null);await fb.a.signOut(fb.auth);await fb.f.terminate(fb.db);await fb.f.clearIndexedDbPersistence(fb.db);location.reload();return}
    skriv(NL,null);skriv(NS,null);location.reload()},
  export(){return JSON.stringify({app:'Trädgården',exporterad:new Date().toISOString(),dagar:this.alla()},null,2)},
  async raderaAllt(){if(this.lage==='moln'){ko.length=0;tummar.clear();await fb.radera()}else skriv(ND,null);skriv(NS,null);dagar=new Map();lyssna()},
};
// Ändringen i minnet, innan den sparas
function andra(d,andring){const q=dagar.get(d)||{habits:{},tack:null},n={habits:{...q.habits},tack:q.tack??null,foton:q.foton||[],halsa:{...q.halsa},...(q.hjartan?{hjartan:{...q.hjartan}}:{})};
    for(const k in andring)if(k==='tack')n.tack=andring[k];else if(k==='halsa')Object.assign(n.halsa,andring[k]);else if(k==='hjartan'){n.hjartan={...n.hjartan};for(const h in andring[k])if(andring[k][h])n.hjartan[h]=true;else delete n.hjartan[h]}else if(k==='foton')n.foton=[...new Set([...n.foton,...andring[k]])];else if(andring[k]==null)delete n.habits[k];else n.habits[k]=andring[k];
    dagar.set(d,n)}
function lasLokalt(){try{dagar=new Map(Object.entries(JSON.parse(las(ND)||'{}')))}catch{dagar=new Map()}lager.inlast=true}
async function anslut(){if(fb)return;
  const[app,a,f]=await Promise.all(['app','auth','firestore'].map(m=>import(`${SDK}firebase-${m}.js`)));
  const p=app.initializeApp(konf),auth=a.getAuth(p),db=f.initializeFirestore(p,{localCache:f.persistentLocalCache({tabManager:f.persistentMultipleTabManager()})});
  if(EMU){a.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});f.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  const mapp=()=>f.collection(db,'tradgarden',auth.currentUser.uid,'dagar');
  fb={a,f,auth,db,data:Promise.resolve(),foto:id=>f.doc(db,'tradgarden',auth.currentUser.uid,'foton',id),tumme:id=>f.doc(db,'tradgarden',auth.currentUser.uid,'tumnaglar',id),
    skriv(d,q,b){const h={},ut={andrad:f.serverTimestamp()};for(const k in q){const v=q[k]==null?f.deleteField():q[k];k==='tack'?ut.tack=v:k==='halsa'?ut.halsa=v:k==='hjartan'?ut.hjartan=Object.fromEntries(Object.entries(q[k]).map(([h,p])=>[h,p?true:f.deleteField()])):k==='foton'?ut.foton=f.arrayUnion(...q[k]):h[k]=v}if(Object.keys(h).length)ut.habits=h;return b?b.set(f.doc(mapp(),d),ut,{merge:true}):f.setDoc(f.doc(mapp(),d),ut,{merge:true})},
    taBortFoto:(d,id)=>Promise.all([f.setDoc(f.doc(mapp(),d),{foton:f.arrayRemove(id),andrad:f.serverTimestamp()},{merge:true}),f.deleteDoc(fb.foto(id)),f.deleteDoc(fb.tumme(id))]),
    async radera(){for(const m of[f.collection(db,'tradgarden',auth.currentUser.uid,'foton'),f.collection(db,'tradgarden',auth.currentUser.uid,'tumnaglar'),mapp()]){let s;do{s=await f.getDocsFromServer(f.query(m,f.limit(m.id==='foton'?25:400)));if(s.empty)break;const b=f.writeBatch(db);s.docs.forEach(x=>b.delete(x.ref));await b.commit()}while(!s.empty)}}};
  fb.klar=new Promise(klar=>a.onAuthStateChanged(auth,u=>{avsluta?.();avsluta=null;
    if(!u){if(lager.lage==='moln'||lager.lage==='hamtar'){lager.lage='demo';lager.inlast=false;skriv(NS,null);lager.epost=null;dagar=new Map();lyssna()}klar();return}
    fb.data=new Promise((ok,nej)=>{let flyttat=false;avsluta=f.onSnapshot(mapp(),{includeMetadataChanges:true},s=>{
        dagar=new Map(s.docs.map(x=>[x.id,x.data()]));lager.lage='moln';lager.epost=u.email;lager.fel=null;skriv(NL,'moln');
        if(!s.metadata.fromCache&&!flyttat){flyttat=true;flytta().catch(e=>{lager.fel='Dagarna från enheten kunde inte laddas upp än.';console.error(e)})}
        if(!s.empty||!s.metadata.fromCache){lager.inlast=true;ok();lyssna()}},
      e=>{lager.fel=e.code==='permission-denied'?'Kontot får inte läsa trädgården. Kontrollera reglerna i Firebase.':'Kunde inte hämta dagarna.';nej(Error(lager.fel));lyssna()})});
    fb.data.then(klar,klar)}));
}
// Dagar som loggats på enheten före första inloggningen följer med. Det som redan finns i molnet vinner.
async function flytta(){const l=JSON.parse(las(ND)||'{}'),jobb=[];for(const d in l){const m=dagar.get(d)||{},q={};for(const v in l[d].habits||{})if(m.habits?.[v]==null)q[v]=l[d].habits[v];if(l[d].tack&&!m.tack)q.tack=l[d].tack;if(Object.keys(q).length)jobb.push(fb.skriv(d,q))}
  await Promise.all(jobb);skriv(ND,null)}
