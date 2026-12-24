// Den fria vyn uppifrån: växla, dra, nyp, vrid, zooma och tryck. Kör mot http://localhost:8137: node test/vy.mjs
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':x);if(!v)fel++};
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu']});
const ny=async(o,q='')=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});await p.goto('http://localhost:8137/?utanmoln&m=2026-05&t=13:00&h=2'+q);await p.waitForFunction('window.__bilder>20',null,{timeout:60000});return{c,p}};
const vy=p=>p.evaluate(()=>window.__vy({}));
{const{p}=await ny({viewport:{width:1300,height:800}});
  ok('fem stengrupper 5-2-3-2-3',await p.evaluate(async()=>(await import('./js/mark.js')).STENAR.map(g=>g.length).join()==='5,2,3,2,3'));
  await p.mouse.move(600,400);await p.mouse.down();await p.mouse.move(400,400,{steps:5});await p.mouse.up();ok('verandan: stannar på verandan',await p.innerText('#vy')==='Uppifrån');
  const inf=()=>p.evaluate(()=>window.__info());await p.mouse.move(300,250);for(let i=0;i<8;i++)await p.mouse.wheel(0,-60);await p.waitForTimeout(900);const z1=await inf();ok('verandan: scroll zoomar in mot pekaren',z1.zoom>2&&z1.hojd>.01,JSON.stringify([z1.zoom,z1.hojd]));if(process.argv[2])await p.screenshot({path:process.argv[2]+'/zoom.png'});
  await p.mouse.down();await p.mouse.move(400,150,{steps:4});await p.mouse.up();await p.waitForTimeout(900);const z2=await inf();ok('inzoomad: dra åt alla håll',z2.x<z1.x&&z2.hojd<z1.hojd,JSON.stringify([z1.x,z2.x,z1.hojd,z2.hojd]));
  for(let i=0;i<30;i++)await p.mouse.wheel(0,100);await p.waitForTimeout(900);const z3=await inf();ok('ut igen, med stopp',Math.abs(z3.zoom-.8)<.02&&Math.abs(z3.hojd)<.005,JSON.stringify([z3.zoom,z3.hojd]));await p.click('text=Stenarna');await p.waitForTimeout(700);ok('hörnen nollställer zoomen',Math.abs((await inf()).zoom-1)<.02);
  await p.click('#vy');await p.waitForTimeout(2200);ok('knappen byter namn',await p.innerText('#vy')==='Till verandan');ok('kort förklaring första gången',(await p.innerText('#kort')).includes('Dra för att'));
  const a=await vy(p);await p.mouse.move(600,400);await p.mouse.down();await p.mouse.move(400,300,{steps:5});await p.mouse.up();const d=await vy(p);ok('dra flyttar åt båda hållen',d.x>a.x+1&&d.z>a.z+.5,JSON.stringify([a,d]));
  await p.mouse.wheel(0,-400);await p.waitForTimeout(100);const e=await vy(p);ok('scroll zoomar in',e.d<d.d);await p.keyboard.down('Shift');await p.mouse.down();await p.mouse.move(300,300,{steps:4});await p.mouse.up();await p.keyboard.up('Shift');const f=await vy(p);ok('skift och dra vrider',Math.abs(f.v-e.v)>.2&&Math.abs(f.x-e.x)<.01);
  await p.mouse.move(600,400);for(let i=0;i<30;i++)await p.mouse.wheel(0,900);await p.mouse.down();await p.mouse.move(5,5,{steps:3});await p.mouse.up();const g=await vy(p);ok('håller sig inom gränserna',g.d<=27&&g.x<=27.5&&g.z<=2.5,JSON.stringify(g));
  await p.click('text=Lunden');const l=await vy(p);ok('hörnen fungerar uppifrån',Math.abs(l.x+3.6)<.01);await p.evaluate(()=>window.__vy({v:0,d:14,h:.9}));await p.waitForTimeout(900);
  let traff=0;for(const[,,x,y]of(await p.evaluate(()=>window.__info().val)).filter(q=>q[2]>150&&q[2]<1150&&q[3]>120&&q[3]<600).slice(0,5)){await p.mouse.click(x,y);if(await p.isVisible('#kort'))traff++}ok('tryck på växt visar dagen',traff>=4,traff);
  const t=await p.evaluate(async()=>{const a=window.__bilder,s=performance.now();await new Promise(r=>setTimeout(r,3000));return(window.__bilder-a)/(performance.now()-s)*1000});console.log('     bilder per sekund:',Math.round(t));
  await p.evaluate(()=>window.__vy({x:20}));await p.waitForTimeout(500);ok('kortet försvinner när växten lämnar bilden',!await p.isVisible('#kort'));
  await p.click('#vy');await p.waitForTimeout(2000);ok('tillbaka på verandan',await p.innerText('#vy')==='Uppifrån')}
{const{c,p}=await ny({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true});const s=await c.newCDPSession(p),T=(type,...q)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:q.map(([x,y],id)=>({x,y,id}))});
  await T('touchStart',[150,400]);await T('touchStart',[150,400],[250,400]);for(let i=1;i<=6;i++)await T('touchMove',[150-i*15,400],[250+i*15,400]);await T('touchEnd');await p.waitForTimeout(800);ok('verandan: nyp zoomar in',(await p.evaluate(()=>window.__info().zoom))>1.8);
  await p.tap('#vy');await p.waitForTimeout(2000);const a=await vy(p);ok('uppifrån utan rest av zoomen',await p.evaluate(()=>Math.abs(window.__info().zoom-1)<.02));
  await T('touchStart',[150,400]);await T('touchStart',[150,400],[250,400]);for(let i=1;i<=6;i++)await T('touchMove',[150-i*8,400-i*6],[250+i*8,400+i*6]);await T('touchEnd');const d=await vy(p);ok('nyp zoomar in',d.d<a.d*.75,JSON.stringify([a,d]));ok('två fingrar vrider',Math.abs(d.v-a.v)>.15);
  await T('touchStart',[200,400]);for(let i=1;i<=5;i++)await T('touchMove',[200,400+i*20]);await T('touchEnd');const e=await vy(p);ok('ett finger flyttar',Math.abs(e.z-d.z)+Math.abs(e.x-d.x)>.5);
  const r=await p.evaluate(()=>[...document.querySelectorAll('#vy,#logga')].map(e=>e.getBoundingClientRect()));ok('knapparna får plats bredvid varandra',r[0].right<r[1].left)}
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
