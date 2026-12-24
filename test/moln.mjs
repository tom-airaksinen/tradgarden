import {chromium} from 'playwright-core';
const B='http://localhost:8137/',ut=process.argv[2];let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':x);if(!v)fel++};
const adm=(u,m='POST',b)=>fetch('http://127.0.0.1:'+u,{method:m,headers:{'content-type':'application/json',authorization:'Bearer owner'},body:b&&JSON.stringify(b)}).then(r=>r.json());
for(const[id,e]of[['tom-uid','tom@example.com'],['annan-uid','annan@example.com']])await adm('9099/identitytoolkit.googleapis.com/v1/projects/demo-tradgarden/accounts','POST',{localId:id,email:e,password:'hemligt123'});
const DOC='8080/v1/projects/demo-tradgarden/databases/(default)/documents/tradgarden/tom-uid/dagar';
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu']});
const ny=async(q='?emulator',mob=1)=>{const c=await b.newContext(mob?{viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1300,height:800}}),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});await p.goto(B+q);await redo(p);return p},redo=async p=>{await p.waitForFunction('window.__bilder>5',null,{timeout:40000});await p.waitForTimeout(300)};
const antal=(p,v)=>p.evaluate(v=>__info().val.filter(q=>q[0]===v&&!q[1]).length,v);
// Lokalt läge
let p=await ny('?utanmoln');ok('demo visar påhittade',await p.isVisible('#pahittat'));await p.click('#logga');await p.screenshot({path:ut+'/l0.png'});await p.click('text=Börja med mina dagar');
ok('påhittat borta och tom trädgård',!await p.isVisible('#pahittat'));await p.fill('#l-tack','Granen & <b>ljusen</b>');await p.click('#l-situps');await p.fill('#l-lasning','35');await p.fill('#l-somn','7,5');await p.fill('#l-traning','9999');await p.click('#l-tack');
ok('orimligt tal stoppas',(await p.innerText('#sparat')).includes('mellan 0 och'));await p.fill('#l-traning','62');await p.click('#l-tack');await p.waitForTimeout(100);await p.screenshot({path:ut+'/l1.png'});await p.click('#l-klar');await p.waitForTimeout(1500);await p.screenshot({path:ut+'/l2.png'});
ok('allt växte',await antal(p,'tack')===1&&await antal(p,'situps')===1&&await antal(p,'lasning')===1&&await antal(p,'traning')===1);await p.reload();await redo(p);ok('kvar efter omladdning',await antal(p,'tack')===1);
const D=await p.evaluate(()=>localStorage['tradgarden.dagar']);
await p.context().setOffline(true);await p.click('#logga');await p.click('#l-flippa');await p.click('#l-klar');await p.waitForTimeout(800);ok('lokalt utan nät',await antal(p,'flippa')===1);await p.context().close();
// Moln
p=await ny();await p.evaluate(d=>localStorage.setItem('tradgarden.dagar',d),D);const idag=Object.keys(JSON.parse(D))[0];
const inn=async(p,e,l)=>{await p.click('#mer');await p.fill('#m-epost',e);await p.fill('#m-losen',l);await p.click('form button')};
await inn(p,'tom@example.com','fel');await p.waitForFunction(()=>document.querySelector('.fel').textContent);ok('fel lösenord ger svenska',(await p.innerText('.fel')).startsWith('Fel e-post'),await p.innerText('.fel'));
await p.fill('#m-losen','hemligt123');await p.click('form button');await p.waitForSelector('#meny',{state:'hidden'});await p.waitForTimeout(2500);
ok('lokala dagar flyttade till molnet',(await adm(DOC+'/'+idag,'GET')).fields?.tack?.stringValue==='Granen & <b>ljusen</b>');ok('lokala kopian borttagen',await p.evaluate(()=>!localStorage['tradgarden.dagar']));ok('molnet växer',await antal(p,'tack')===1);
const q=await ny('?emulator',0);await inn(q,'tom@example.com','hemligt123');await q.waitForTimeout(2500);ok('andra enheten ser dagen',await antal(q,'traning')===1);
await p.click('#logga');await p.click('#l-dopp');await q.click('#logga');await q.click('#l-andas');await q.click('#l-tack');await p.waitForTimeout(800);await p.click('#l-klar');await q.click('#l-klar');await p.waitForTimeout(2500);
let f=(await adm(DOC+'/'+idag,'GET')).fields.habits.mapValue.fields;ok('två enheter skriver inte över varandra',f.dopp&&f.andas&&f.lasning,JSON.stringify(f));ok('syns direkt på båda',await antal(p,'andas')===1&&await antal(q,'dopp')===1);
await p.click('#logga');await p.click('#l-dopp');await p.click('#l-bak');await p.fill('#l-tack','I går var det sol');await p.click('#l-klar');await p.waitForTimeout(1500);f=(await adm(DOC+'/'+idag,'GET')).fields.habits.mapValue.fields;ok('avmarkera tar bort fältet',!f.dopp);ok('gårdagen på egen dag',(await adm(DOC,'GET')).documents.length===2);
const F=DOC.replace('dagar','foton'),png=await p.screenshot(),fil=n=>({name:n,mimeType:'image/png',buffer:png});
await p.click('#logga');await p.setInputFiles('#l-foto',[fil('a.png'),fil('b.png')]);await p.waitForFunction(()=>document.querySelectorAll('#l-bilder img').length===2&&document.querySelector('#sparat').textContent==='Sparat',null,{timeout:15000});await p.screenshot({path:ut+'/foto.png'});
ok('bilder från kortet sparas',(await adm(F,'GET')).documents.length===2&&(await adm(DOC+'/'+idag,'GET')).fields.foton.arrayValue.values.length===2);ok('texten finns kvar bredvid bilderna',(await adm(DOC+'/'+idag,'GET')).fields.tack.stringValue.startsWith('Granen'));
await p.click('#l-bilder button');await p.click('.tabort');ok('borttagning kräver två tryck',(await adm(F,'GET')).documents.length===2);await p.click('.tabort');await p.waitForTimeout(1200);ok('en bild borttagen helt',(await adm(F,'GET')).documents.length===1&&(await adm(DOC+'/'+idag,'GET')).fields.foton.arrayValue.values.length===1&&await p.locator('#l-bilder img').count()===1);
const satt=v=>p.evaluate(v=>{const e=document.querySelector('#l-datum');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},v);await satt('2026-01-10');await satt('2026-01-21');ok('byta datum två gånger i rad',(await p.innerText('#l-rubrik')).includes('21 januari'));ok('annan dag har inga bilder',await p.locator('#l-bilder img').count()===0);await satt('');ok('Reset går till i dag',await p.innerText('#l-rubrik')==='I dag');await p.click('#l-klar');
await p.reload();await redo(p);ok('fortfarande inloggad',!await p.isVisible('#pahittat')&&await antal(p,'tack')>=1);
await p.context().setOffline(true);await p.click('#logga');await p.fill('#l-tack','Utan nät');await p.click('#l-klar');await p.waitForTimeout(700);await p.context().setOffline(false);await p.waitForTimeout(12000);ok('skrivet utan nät laddas upp',(await adm(DOC+'/'+idag,'GET')).fields.tack.stringValue==='Utan nät');
await q.click('#mer');await q.screenshot({path:ut+'/l3.png'});await q.click('text=Logga ut');await q.waitForTimeout(1500);await redo(q);ok('utloggad visar påhittade',await q.isVisible('#pahittat'));
// Reglerna: annat konto
const tok=async e=>(await adm('9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x','POST',{email:e,password:'hemligt123',returnSecureToken:true})).idToken;
const las=async(t,u)=>(await fetch(`http://127.0.0.1:8080/v1/projects/demo-tradgarden/databases/(default)/documents/tradgarden/${u}/dagar`,{headers:t?{authorization:'Bearer '+t}:{}})).status;
ok('regler: Tom läser sitt',await las(await tok('tom@example.com'),'tom-uid')===200);ok('regler: annan nekas Toms',await las(await tok('annan@example.com'),'tom-uid')===403);ok('regler: annan nekas även egen mapp',await las(await tok('annan@example.com'),'annan-uid')===403);ok('regler: utloggad nekas',await las(null,'tom-uid')===403);
await p.click('#mer');await p.click('text=Radera alla dagar');ok('radering kräver två tryck',(await adm(DOC,'GET')).documents.length===2);await p.click('text=Tryck igen');await p.waitForTimeout(1500);ok('allt raderat',!(await adm(DOC,'GET')).documents&&!(await adm(F,'GET')).documents);
// Offline-start med service worker
const s=await ny('?sw');await s.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:15000});await s.waitForTimeout(500);await s.context().setOffline(true);await s.reload().catch(()=>{});await redo(s).then(()=>ok('startar utan nät',true),()=>ok('startar utan nät',false));
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
