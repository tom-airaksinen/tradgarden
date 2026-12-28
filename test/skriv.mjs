// Fälten i dagens kort ska gå att skriva i även när telefonen tror att ett finger ligger kvar, eller har markerat fältet utan att visa tangentbordet. Kör mot http://localhost:8137: node test/skriv.mjs
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':JSON.stringify(x));if(!v)fel++};
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu','--mute-audio']});
const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});
await p.goto('http://localhost:8137/?utanmoln&t=12:00');await p.waitForFunction('window.__bilder>20',null,{timeout:60000});
await p.tap('#mer');await p.tap('text=Börja med mina dagar');await p.waitForSelector('#logg[open]');await p.waitForTimeout(600);
const s=await c.newCDPSession(p),T=(type,...q)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:q}),aktiv=()=>p.evaluate(()=>document.activeElement.id),mitt=async i=>{const r=await p.locator(i).boundingBox();return{x:r.x+r.width/2,y:r.y+r.height/2,id:1}},slapp=()=>p.evaluate(()=>{document.activeElement.blur();window.__f=[];});
await p.evaluate(()=>{for(const i of['l-tack','l-situps','l-somn'])for(const h of['focus','blur'])document.getElementById(i)?.addEventListener(h,()=>window.__f?.push(h+' '+i))});
const falt=await p.evaluate(()=>[...document.querySelectorAll('#logg textarea,#logg input[type=text]')].map(e=>'#'+e.id));
// Ett friskt tryck rörs inte
await slapp();await p.tap('#l-tack');await p.waitForTimeout(100);ok('vanligt tryck markerar fältet en gång',(await p.evaluate(()=>__f.join()))==='focus l-tack',await p.evaluate(()=>__f));
// Kvarglömt finger
const kvar={x:20,y:30,id:0};for(const i of falt){await p.locator(i).scrollIntoViewIfNeeded();await slapp();const m=await mitt(i);await T('touchStart',kvar);await T('touchStart',kvar,m);await p.waitForTimeout(60);await T('touchEnd',m);const a=await aktiv();await T('touchEnd');ok('kvarglömt finger: '+i+' går att skriva i',a===i.slice(1),a);await p.waitForTimeout(500)}
// Ett svep med två fingrar är inget tryck
await p.locator('#l-tack').scrollIntoViewIfNeeded();await slapp();{const m=await mitt('#l-tack');await T('touchStart',kvar);await T('touchStart',kvar,m);await T('touchMove',kvar,{...m,y:m.y+50});await T('touchEnd',{...m,y:m.y+50});await T('touchEnd');await p.waitForTimeout(500);ok('svep markerar inget',await aktiv()!=='l-tack',await aktiv())}
// Skrivs upp på iPhone
{const c=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'}),q=await c.newPage();await q.goto('http://localhost:8137/?utanmoln&t=12:00');await q.waitForFunction('window.__bilder>20',null,{timeout:60000});await q.tap('#mer');await q.tap('text=Börja med mina dagar');await q.waitForSelector('#logg[open]');await q.waitForTimeout(600);await q.tap('#l-tack');await q.waitForTimeout(1300);const l=await q.evaluate(()=>JSON.parse(localStorage['tradgarden.falt']));ok('uteblivet tangentbord skrivs upp',l.n===1&&/inget tangentbord/.test(l.fel[0]),l);
  await q.tap('#l-klar');await q.tap('#mer');await q.tap('#fler summary');ok('och syns under Fler val',/Skrivfälten strulade senast/.test(await q.innerText('#version')));await q.waitForTimeout(500);await c.close()}
// Markerat men utan tangentbord: skärmen är lika hög som förut
await p.waitForTimeout(600);await p.evaluate(()=>{const t=document.getElementById('l-tack');t.value='kaffe i solen';t.focus();t.setSelectionRange(5,5);window.__f=[]});await p.waitForTimeout(500);{const m=await mitt('#l-tack');await T('touchStart',m);await T('touchEnd')}await p.waitForTimeout(100);
const f=await p.evaluate(()=>__f.join());ok('markerat utan tangentbord: ett tryck markerar om',f.includes('blur l-tack,focus l-tack')&&await aktiv()==='l-tack',f);
// Med tangentbordet uppe händer inget extra
await p.evaluate(()=>{Object.defineProperty(visualViewport,'height',{get:()=>500,configurable:true});window.__f=[]});await p.waitForTimeout(500);{const m=await mitt('#l-tack');await T('touchStart',m);await T('touchEnd')}await p.waitForTimeout(100);ok('tangentbordet uppe: trycket flyttar bara markören',(await p.evaluate(()=>__f.length))===0,await p.evaluate(()=>__f));
await p.keyboard.type('!');await p.waitForTimeout(1200);ok('texten finns kvar',(await p.inputValue('#l-tack')).includes('!'));
await b.close();console.log(fel?`${fel} FEL`:'ALLT GRÖNT');process.exit(fel?1:0);
