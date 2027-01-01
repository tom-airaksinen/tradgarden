// Om-sidan. Kör mot http://localhost:8137: node test/om.mjs <mapp för skärmbilder>
import {chromium} from 'playwright-core';
let fel=0;const ok=(n,v,x='')=>{console.log(v?'OK  ':'FEL ',n,v?'':JSON.stringify(x));if(!v)fel++},ut=process.argv[2];
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
for(const[namn,o]of[['tel',{viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true}],['dator',{viewport:{width:1440,height:900}}]]){const c=await b.newContext({...o,permissions:['clipboard-read','clipboard-write']}),p=await c.newPage();p.on('pageerror',e=>{console.log('sidfel',e.message);fel++});p.on('response',r=>{if(r.status()>=400){console.log('saknas',r.url());fel++}});
 const ute=[];p.on('request',r=>{if(!r.url().startsWith('http://localhost:8137')&&!r.url().startsWith('data:'))ute.push(r.url())});
 await p.goto('http://localhost:8137/om/');await p.waitForTimeout(3500);ok(namn+': filmen i början spelas, bara en',await p.evaluate(()=>[...document.querySelectorAll('.start video')].filter(v=>!v.paused&&v.currentTime>0).length===1));ok(namn+': en pausknapp i början',await p.locator('.start .spela:visible').count()===1);if(ut)await p.screenshot({path:`${ut}/om-${namn}-0.png`});
 await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,180))}});await p.waitForTimeout(800);
 ok(namn+': ingen rullning i sidled',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),await p.evaluate(()=>document.documentElement.scrollWidth));{const l=await p.evaluate(()=>[...document.images].filter(m=>!m.naturalWidth).map(m=>m.src||m.dataset.fil));ok(namn+': alla bilder kom',!l.length,l)};
 const r=p.locator('.skjut input').first();await r.focus();for(let i=0;i<14;i++)await p.keyboard.press('ArrowLeft');for(let i=0;i<9;i++)await p.keyboard.press('ArrowRight');ok(namn+': reglaget går till oktober',await p.locator('.skjut output').first().innerText()==='Oktober'&&await p.evaluate(()=>[...document.querySelectorAll('.skjut .bild')][0].children[9].style.opacity==='1'));
 await p.click('#kopiera');ok(namn+': texten kopieras',(await p.evaluate(()=>navigator.clipboard.readText())).includes('001-garden.md'));ok(namn+': inget hämtas utifrån',!ute.length,ute);
 if(ut)await p.screenshot({path:`${ut}/om-${namn}.png`,fullPage:true});await c.close()}
await b.close();console.log(fel?fel+' FEL':'ALLT GRÖNT');process.exit(fel?1:0);
