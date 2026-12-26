// Det som kommer in av sig självt växer upp: en tur för lite, allt på en gång för mycket. Kräver emulatorn, som moln.mjs.
import {chromium} from 'playwright-core';
const B='http://localhost:8137/?emulator&t=12:00',ut=process.argv[2];let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':JSON.stringify(x));if(!v)fel++};
const adm=(u,m='POST',b)=>fetch('http://127.0.0.1:'+u,{method:m,headers:{'content-type':'application/json',authorization:'Bearer owner'},body:b&&JSON.stringify(b)}).then(r=>r.json());
await adm('9099/identitytoolkit.googleapis.com/v1/projects/demo-tradgarden/accounts','POST',{localId:'tom-uid',email:'tom@example.com',password:'hemligt123'});
const DOC='8080/v1/projects/demo-tradgarden/databases/(default)/documents/tradgarden/tom-uid/dagar',N=new Date(),man=`${N.getFullYear()}-${String(N.getMonth()+1).padStart(2,'0')}`,F=new Date(N.getFullYear(),N.getMonth()-1,1),forra=`${F.getFullYear()}-${String(F.getMonth()+1).padStart(2,'0')}`;
const satt=(d,h)=>adm(DOC+'/'+d+'?updateMask.fieldPaths=habits','PATCH',{fields:{habits:{mapValue:{fields:Object.fromEntries(Object.entries(h).map(([k,v])=>[k,{doubleValue:v}]))}}}});
await satt(forra+'-02',{lasning:1});await satt(man+'-01',{situps:1,somn:7.2});
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=metal','--enable-gpu']});
let halsa={};const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true});await c.route('https://tradgarden-halsa.tomairaksinen.workers.dev/**',r=>r.fulfill({json:{dagar:halsa},headers:{'Access-Control-Allow-Origin':'*'}}));
// Loggar varje gång turen börjar och hur långt vyn flyttas
await c.addInitScript(()=>{window.__logg={turer:0,fran:null,mal:[]};let f=false;const t=()=>{const i=window.__info&&window.__bilder>0&&__info();if(i){const nu=i.visning&&!i.vantaHamt;if(nu&&!f)__logg.turer++;f=nu;if(__logg.mal.at(-1)!==i.mal)__logg.mal.push(i.mal)}requestAnimationFrame(t)};t()});
const p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});
const redo=async()=>{await p.waitForFunction('window.__bilder>5',null,{timeout:40000})},info=()=>p.evaluate(()=>({...__info(),logg:__logg})),klar=async()=>{await p.waitForFunction(()=>!__info().vantaHamt&&!__info().visning,null,{timeout:60000});await p.waitForTimeout(600)},sett=()=>p.evaluate(()=>JSON.parse(localStorage['tradgarden.sett']||'null'));
const oppna=async()=>{await p.reload();await redo();await p.waitForTimeout(1200);await klar();return info()};
await p.goto(B);await redo();await p.click('#mer');await p.fill('#m-epost','tom@example.com');await p.fill('#m-losen','hemligt123');await p.click('form button');await p.waitForSelector('#meny',{state:'hidden'});await p.waitForTimeout(3000);
let i=await info(),s=await sett();ok('första gången växer inget om',i.logg.turer===0,i.logg);ok('men det som finns räknas som sett',s?.[man+'-01']?.situps===1&&s?.[forra+'-02']?.lasning===1,s);
i=await oppna();ok('inget nytt: ingen tur',i.logg.turer===0&&i.logg.mal.length===1,i.logg);
halsa={[man+'-01']:{traning:50}};await p.reload();await redo();await p.waitForFunction(()=>__info().visning,null,{timeout:15000});await klar();i=await info();
ok('träning från Hälsa: en tur dit',i.logg.turer===1&&i.logg.mal.length>1&&i.val.some(q=>q[0]==='traning'),i.logg);ok('trädet minns som sett',(await sett())[man+'-01'].traning===2);
i=await oppna();ok('nästa gång står det bara där',i.logg.turer===0,i.logg);
// Från en annan enhet, medan appen var stängd
await p.goto('about:blank');await satt(man+'-01',{situps:1,somn:7.2,traning:50,flippa:2});await p.goto(B);await redo();await p.waitForTimeout(1200);await klar();i=await info();ok('loggat på en annan enhet växer också',i.logg.turer===1&&i.logg.mal.length>1,i.logg);
// Rör man skärmen flyttas inte vyn
await p.goto('about:blank');await satt(man+'-01',{situps:1,somn:7.2,traning:50,flippa:2,lasning:1});await p.goto(B);await redo();await p.evaluate(()=>dispatchEvent(new PointerEvent('pointerdown')));await p.waitForTimeout(1200);await klar();i=await info();ok('rör man skärmen växer det utan att vyn flyttas',i.logg.turer===1&&i.logg.mal.length===1&&i.val.some(q=>q[0]==='lasning'),i.logg);
// Mycket på en gång, i förra månaden
halsa=Object.fromEntries([...Array(27)].map((_,k)=>[`${forra}-${String(k+1).padStart(2,'0')}`,{somn:7.5+k%2,traning:20+k*2,flippa:1+k%2,andas:1}]));i=await oppna();ok('nytt i en annan månad stör inte',i.logg.turer===0&&i.logg.mal.length===1,i.logg);
const rop=(await info()).calls;await p.click('#forra');await p.waitForFunction(()=>__info().visning,null,{timeout:15000});const m0=(await info()).mal;if(ut)for(let k=0;k<4;k++){await p.waitForTimeout(k?450:100);await p.screenshot({path:`${ut}/mycket${k}.png`})}const t=Date.now();await klar();i=await info();
ok('där växer allt på en gång, utan tur',i.logg.turer===1&&i.mal===m0&&Date.now()-t<9000,[i.logg,Date.now()-t]);ok('och ritas utan för många delar',i.calls<rop*2.2,[rop,i.calls]);if(ut)await p.screenshot({path:ut+'/mycket9.png'});
const val=i.val.length;await p.reload();await redo();await p.waitForTimeout(1200);await klar();await p.click('#forra');await p.waitForTimeout(2500);i=await info();ok('allt är kvar och räknas som sett',i.val.length===val&&!i.visning&&i.logg.turer===0,[val,i.val.length,i.logg]);
// Det man loggar själv får sin tur som förut
await p.click('#nasta');await p.waitForTimeout(2500);await p.click('#logga');await p.click('#l-dopp');await p.click('#l-klar');await p.waitForFunction(()=>__info().visning,null,{timeout:15000});await klar();i=await info();ok('egen loggning får sin tur',i.logg.turer===1&&i.mal<-5,[i.mal,i.logg]);
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
