// Hemligt långtryck på ⋯: annan tid på dygnet. Kör mot http://localhost:8137: node test/tid.mjs <mapp för skärmbild>
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':x);if(!v)fel++};
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu']});
const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});
await p.clock.setFixedTime(new Date('2026-12-24T22:00:00+01:00'));await p.goto('http://localhost:8137/?utanmoln');await p.waitForFunction('window.__bilder>20',null,{timeout:60000});
const sol=()=>p.evaluate(()=>window.__info().sol),s=await c.newCDPSession(p),r=await p.locator('#mer').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
const tryck=async ms=>{await s.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await new Promise(k=>setTimeout(k,ms));await s.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(k=>setTimeout(k,300))};
ok('mörkt på kvällen',await sol()===0);await tryck(900);ok('långtryck visar dagsljus',await p.isVisible('#tid')&&await sol()>1&&await p.innerText('#t-klocka')==='12:00',await sol());ok('menyn öppnas inte',!await p.isVisible('#meny'));
await p.waitForTimeout(400);await p.screenshot({path:process.argv[2]+'/tid.png'});
await p.fill('#t-val','1320');ok('reglaget ändrar ljuset',await sol()===0&&await p.innerText('#t-klocka')==='22:00');await p.fill('#t-val','720');
await p.tap('#scen',{position:{x:40,y:300}});ok('tryck i trädgården döljer reglaget, tiden är kvar',!await p.isVisible('#tid')&&await sol()>1);
await p.click('#nasta',{force:true,timeout:1000}).catch(()=>{});await p.click('#forra');await p.waitForTimeout(500);ok('tiden följer med till en annan månad',await sol()>1);
await tryck(900);await p.click('#t-nu');ok('Nu återställer',await sol()===0&&!await p.isVisible('#tid'));
await tryck(60);ok('vanligt tryck öppnar menyn som förut',await p.isVisible('#meny'));
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
