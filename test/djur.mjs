// Djuren: fjärilar, fågeln, flyttfågelsträck och harspår. Kör mot http://localhost:8137: node test/djur.mjs <mapp för skärmbilder>
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':x);if(!v)fel++},ut=process.argv[2];
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu']});
let svar={};const ny=async(o={})=>{const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true,...o}),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});p.on('console',m=>{if(m.type()==='error'&&/THREE|shader/i.test(m.text())){console.log(m.text().slice(0,400));fel++}});
  await c.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:svar},headers:{'Access-Control-Allow-Origin':'*'}}));p.ga=async q=>{await p.goto('http://localhost:8137/?utanmoln&'+q);await p.waitForFunction('window.__bilder>20',null,{timeout:60000});await p.waitForTimeout(1500)};p.i=()=>p.evaluate(()=>__djur.info());return p};
const p=await ny();
// Fjärilar
await p.ga('m=2026-06&t=13:00');const full=(await p.i()).fjarilar;ok('en junidag med många blommor: flera fjärilar, högst åtta',full>=4&&full<=8,full);{let n=0;for(let i=0;i<40;i++){n=Math.max(n,(await p.i()).flyger);await p.waitForTimeout(250)}ok('några flyger',n>0)}
await p.ga('m=2026-06&t=23:30');ok('inga på natten',(await p.i()).fjarilar===0);await p.ga('m=2026-04&t=13:00');ok('april: någon enstaka',[1,2].includes((await p.i()).fjarilar),(await p.i()).fjarilar);
for(const m of['2026-02','2026-10']){await p.ga(`m=${m}&t=13:00`);ok('inga i '+m,(await p.i()).fjarilar===0)}
{const q=await ny(),en=await q.evaluate(()=>0);await q.addInitScript(()=>localStorage.setItem('tradgarden.dagar',JSON.stringify({'2026-07-02':{habits:{flippa:1}},'2026-06-01':{habits:{situps:1}},'2026-05-01':{habits:{somn:8}}})));await q.ga('m=2026-07&t=13:00');await q.tap('#mer');await q.tap('text=Börja med mina dagar');await q.tap('#l-klar');await q.waitForTimeout(3500);ok('en enda blomma ger en fjäril',(await q.i()).fjarilar===1,JSON.stringify(await q.i()));
 await q.tap('#forra');await q.tap('#forra');await q.waitForTimeout(3500);ok('utan blommor kommer ingen',(await q.innerText('#manad'))==='maj 2026'&&(await q.i()).fjarilar===0);await q.context().close()}
// Fågeln
await p.ga('djur&m=2026-06&t=12:00&h=2');const arter=new Set(),lagen=new Set();let hopp=0,fore=null;for(let i=0;i<160;i++){const f=(await p.i()).fagel;if(f){arter.add(f.art);lagen.add(f.lage);if(fore?.lage==='sitter'&&f.lage==='sitter'&&Math.hypot(...f.p.map((v,k)=>v-fore.p[k]))>.3)hopp++}fore=f;await p.waitForTimeout(100)}
ok('kommer, sitter och flyger vidare',lagen.has('in')&&lagen.has('sitter')&&lagen.has('ut'),[...lagen].join());ok('sommarfåglar',[...arter].every(a=>['koltrast','talgoxe'].includes(a)),[...arter].join());ok('hoppar aldrig i luften',hopp===0);
await p.evaluate(()=>__djur.prova.fagel(3));await p.waitForTimeout(300);{const f=(await p.i()).fagel.p,[x,y]=await p.evaluate(f=>__pa(f[0],f[1]+.07,f[2]),f);await p.touchscreen.tap(x,y);await p.waitForTimeout(300);ok('ett tryck får den att lyfta',(await p.i()).fagel?.lage==='ut',JSON.stringify((await p.i()).fagel));await p.screenshot({path:ut+'/djur-lyft.png'})}
await p.ga('djur&m=2026-06&t=01:00');await p.waitForTimeout(2500);ok('ingen fågel mitt i natten',!(await p.i()).fagel);await p.ga('djur&m=2026-01&t=12:00');await p.waitForTimeout(2500);ok('vinterfågel i januari',['domherre','talgoxe'].includes((await p.i()).fagel?.art));
// Sträcken
for(const[m,s]of[['03',1],['04',1],['09',-1],['10',-1]]){await p.ga(`djur&m=2026-${m}&t=12:00&h=0`);await p.waitForTimeout(1200);const q=(await p.i()).strack;ok('sträck åt rätt håll i månad '+m,q&&Math.sign(q.dx)===s&&q.n>=9,JSON.stringify(q))}
{let syns=false;for(let i=0;i<80&&!syns;i++){syns=await p.evaluate(()=>{const q=__djur.info().strack;if(!q)return false;const[x,y]=__pa(q.x,q.y,q.z);return x>150&&x<330&&y>85&&y<330});await p.waitForTimeout(250)}ok('plogen passerar över vattnet i bild',syns);await p.screenshot({path:ut+'/djur-strack.png'})}
await p.ga('djur&m=2026-06&t=12:00');await p.waitForTimeout(1500);ok('inget sträck i juni',!(await p.i()).strack);
// Harspår
await p.addInitScript(()=>localStorage.setItem('tradgarden.vader','1'));await p.clock.install({time:new Date('2026-12-27T10:00:00+01:00')});
svar={weather_code:0,cloud_cover:5,temperature_2m:-4,wind_speed_10m:2,snow_depth:.15};await p.ga('djur');await p.clock.runFor(2000);ok('spår när det ligger snö',(await p.i()).spar);await p.screenshot({path:ut+'/djur-hare.png'});
svar={...svar,snow_depth:0};await p.ga('djur');await p.clock.runFor(2000);ok('inga spår på bar mark',!(await p.i()).spar);
await p.ga('djur&m=2026-02&t=10:00');ok('spår på isen i februari',(await p.i()).isspar);
await p.context().close();
// Mindre rörelse, minne och bildtakt
{const q=await ny({reducedMotion:'reduce'});await q.ga('m=2026-06&t=12:00');const a=await q.i();await q.waitForTimeout(2500);const c=await q.i();ok('mindre rörelse: allt sitter stilla',a.fagel?.lage==='sitter'&&JSON.stringify(a.fagel)===JSON.stringify(c.fagel)&&c.flyger===0&&!c.strack,JSON.stringify([a.fagel,c.fagel,c.flyger]));await q.context().close()}
{const q=await ny();await q.ga('djur&m=2026-05&t=12:00');const m=[];for(let i=0;i<5;i++){for(const k of['#forra','#nasta']){await q.tap(k);await q.waitForTimeout(3500)}m.push(await q.evaluate(()=>__info().minne.geometries))}ok('minnet växer inte',m.at(-1)-m[0]<40,m.join());
 const f=await q.evaluate(async()=>{const a=__bilder,t=performance.now();await new Promise(r=>setTimeout(r,4000));return(__bilder-a)/(performance.now()-t)*1000});console.log('bilder/s',f.toFixed(0),'geometrier',m.join());ok('bildtakten håller',f>50,f)}
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
