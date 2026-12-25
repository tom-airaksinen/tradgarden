// Ny version medan appen är öppen: laddar om när det inte stör, och aldrig i en slinga. Kör mot http://localhost:8137: node test/nytt.mjs
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':x);if(!v)fel++};
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--use-angle=metal','--enable-gpu']}),c=await b.newContext({viewport:{width:1000,height:800}}),p=await c.newPage();
let stampel=new Date(0).toUTCString(),laddat=0;p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});p.on('load',()=>laddat++);
await c.route('**/index.html?cb=*',r=>r.fulfill({status:200,headers:{'last-modified':stampel},body:''}));
await c.addInitScript(()=>{let dold=false;Object.defineProperty(document,'hidden',{get:()=>dold});window.__gom=v=>{dold=v;document.dispatchEvent(new Event('visibilitychange'))}});
const redo=()=>p.waitForFunction('window.__bilder>20',null,{timeout:60000}),bort=async()=>{await p.evaluate(()=>__gom(true));await p.waitForTimeout(200);await p.evaluate(()=>__gom(false)).catch(()=>{});await p.waitForTimeout(900)};
await p.goto('http://localhost:8137/?utanmoln');await redo();await bort();ok('ingen ny version: ingen omladdning',laddat===1,laddat);
await p.click('#forra');await p.waitForTimeout(400);await p.click('text=Stenarna');await p.click('#vy');await p.waitForTimeout(1500);const fore=await p.evaluate(()=>[document.querySelector('#manad').textContent,__vy({}).x]);
stampel=new Date(Date.now()+6e4).toUTCString();await p.click('#mer');await bort();ok('väntar när en ruta är öppen',laddat===1&&await p.isVisible('#meny'),laddat);
await p.keyboard.press('Escape');await p.waitForTimeout(500);ok('stör inte den som nyss rört något',laddat===1);
await bort();await redo();ok('laddar om när man kommer tillbaka',laddat===2,laddat);await p.waitForTimeout(500);const efter=await p.evaluate(()=>[document.querySelector('#manad').textContent,__vy({}).x]);ok('samma månad och plats efteråt',efter[0]===fore[0]&&Math.abs(efter[1]-fore[1])<.1&&await p.innerText('#vy')==='Till verandan',JSON.stringify([fore,efter]));
await bort();await bort();await p.waitForTimeout(3000);ok('ingen slinga för samma version',laddat===2,laddat);
stampel=new Date(Date.now()+12e4).toUTCString();await p.evaluate(()=>window.dispatchEvent(new WheelEvent('wheel')));await p.waitForTimeout(100);await bort();await p.waitForTimeout(3000);ok('nästa version tas också',laddat===3,laddat);
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
