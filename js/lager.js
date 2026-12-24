/*! J&JS 001 Trädgården · text 1.4 · inspirerad av John & Julius Salong · https://johnandjulius.com/catalog/001-garden */
// Var dagarna bor. Tre lägen: demo (påhittade), lokal (bara den här enheten) och moln (inloggad).
import {KONFIG} from './firebase-config.js';
import {VANOR} from './dagar.js';
const SDK='https://www.gstatic.com/firebasejs/10.12.2/',NL='tradgarden.lage',ND='tradgarden.dagar';
const lokalt=['localhost','127.0.0.1'].includes(location.hostname),EMU=lokalt&&new URLSearchParams(location.search).has('emulator');
const konf=EMU?{apiKey:'demo',projectId:'demo-tradgarden',authDomain:'localhost'}:KONFIG;
const las=k=>{try{return localStorage.getItem(k)}catch{return null}},skriv=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch{return false}};
let dagar=new Map(),lyssna=()=>{},fb=null,avsluta=null;
export const lager={lage:'demo',harMoln:!!konf,epost:null,fel:null,
  // Släpper bara igenom det som ser ut som en dag, vad som än ligger i lagringen.
  dag(d){const q=dagar.get(d)||{},h={};for(const v in VANOR){const n=q.habits?.[v];if(typeof n==='number'&&n>0)h[v]=n}return{date:d,habits:h,tack:typeof q.tack==='string'&&q.tack.trim()?q.tack:null}},
  alla(){return[...dagar.keys()].filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().map(d=>this.dag(d)).filter(q=>q.tack||Object.keys(q.habits).length)},
  manad(a,m){const p=`${a}-${String(m).padStart(2,'0')}-`;return this.alla().filter(q=>q.date.startsWith(p))},
  forsta(){return this.alla()[0]?.date.slice(0,7)||null},
  // andring: {vana: tal|null, tack: text|null}. Bara de fälten rörs, så två enheter skriver inte över varandra.
  async satt(d,andring){const q=dagar.get(d)||{habits:{},tack:null},n={habits:{...q.habits},tack:q.tack??null};
    for(const k in andring)if(k==='tack')n.tack=andring[k];else if(andring[k]==null)delete n.habits[k];else n.habits[k]=andring[k];
    dagar.set(d,n);
    if(this.lage==='lokal'){if(!skriv(ND,JSON.stringify(Object.fromEntries(dagar))))throw Error('Telefonen släppte inte in fler dagar.');return}
    if(this.lage==='moln')return fb.skriv(d,andring)},
  borjaLokalt(){skriv(NL,'lokal');this.lage='lokal';lasLokalt();lyssna()},
  async starta(cb){lyssna=cb;const l=las(NL);if(l==='lokal'&&!konf){this.lage='lokal';lasLokalt();return}
    if(l==='moln'&&konf)try{await Promise.race([anslut().then(()=>fb.klar),new Promise(r=>setTimeout(r,6000))])}catch(e){this.fel='Kunde inte nå inloggningen. Är du uppkopplad?'}},
  async loggaIn(e,l){await anslut();await fb.klar;await fb.a.signInWithEmailAndPassword(fb.auth,e,l);await fb.data},
  async glomt(e){await anslut();await fb.a.sendPasswordResetEmail(fb.auth,e)},
  // Utloggning tömmer enheten. Därför får inget osparat ligga kvar i kön.
  async loggaUt(){if(this.lage==='moln'){const ok=await Promise.race([fb.f.waitForPendingWrites(fb.db).then(()=>1),new Promise(r=>setTimeout(r,5000))]);if(!ok)throw Error('Allt är inte uppladdat än. Försök igen när du har nät.');
      avsluta?.();avsluta=null;skriv(NL,null);await fb.a.signOut(fb.auth);await fb.f.terminate(fb.db);await fb.f.clearIndexedDbPersistence(fb.db);location.reload();return}
    skriv(NL,null);location.reload()},
  export(){return JSON.stringify({app:'Trädgården',exporterad:new Date().toISOString(),dagar:this.alla()},null,2)},
  async raderaAllt(){if(this.lage==='moln')await fb.radera();else skriv(ND,null);dagar=new Map();lyssna()},
};
function lasLokalt(){try{dagar=new Map(Object.entries(JSON.parse(las(ND)||'{}')))}catch{dagar=new Map()}}
async function anslut(){if(fb)return;
  const[app,a,f]=await Promise.all(['app','auth','firestore'].map(m=>import(`${SDK}firebase-${m}.js`)));
  const p=app.initializeApp(konf),auth=a.getAuth(p),db=f.initializeFirestore(p,{localCache:f.persistentLocalCache({tabManager:f.persistentMultipleTabManager()})});
  if(EMU){a.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});f.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  const mapp=()=>f.collection(db,'tradgarden',auth.currentUser.uid,'dagar');
  fb={a,f,auth,db,data:Promise.resolve(),
    skriv(d,q){const h={},ut={andrad:f.serverTimestamp()};for(const k in q){const v=q[k]==null?f.deleteField():q[k];k==='tack'?ut.tack=v:h[k]=v}if(Object.keys(h).length)ut.habits=h;return f.setDoc(f.doc(mapp(),d),ut,{merge:true})},
    async radera(){const s=await f.getDocsFromServer(mapp());for(let i=0;i<s.docs.length;i+=400){const b=f.writeBatch(db);s.docs.slice(i,i+400).forEach(x=>b.delete(x.ref));await b.commit()}}};
  fb.klar=new Promise(klar=>a.onAuthStateChanged(auth,u=>{avsluta?.();avsluta=null;
    if(!u){if(lager.lage==='moln'){lager.lage='demo';lager.epost=null;dagar=new Map();lyssna()}klar();return}
    fb.data=new Promise((ok,nej)=>{let flyttat=false;avsluta=f.onSnapshot(mapp(),{includeMetadataChanges:true},s=>{
        dagar=new Map(s.docs.map(x=>[x.id,x.data()]));lager.lage='moln';lager.epost=u.email;lager.fel=null;skriv(NL,'moln');
        if(!s.metadata.fromCache&&!flyttat){flyttat=true;flytta().catch(e=>{lager.fel='Dagarna från enheten kunde inte laddas upp än.';console.error(e)})}
        if(!s.empty||!s.metadata.fromCache){ok();lyssna()}},
      e=>{lager.fel=e.code==='permission-denied'?'Kontot får inte läsa trädgården. Kontrollera reglerna i Firebase.':'Kunde inte hämta dagarna.';nej(Error(lager.fel));lyssna()})});
    fb.data.then(klar,klar)}));
}
// Dagar som loggats på enheten före första inloggningen följer med. Det som redan finns i molnet vinner.
async function flytta(){const l=JSON.parse(las(ND)||'{}'),jobb=[];for(const d in l){const m=dagar.get(d)||{},q={};for(const v in l[d].habits||{})if(m.habits?.[v]==null)q[v]=l[d].habits[v];if(l[d].tack&&!m.tack)q.tack=l[d].tack;if(Object.keys(q).length)jobb.push(fb.skriv(d,q))}
  await Promise.all(jobb);skriv(ND,null)}
