process.chdir(require('node:path').resolve(__dirname,'..'));
require('node:fs').mkdirSync('test-results',{recursive:true});
const {chromium}=require("playwright"),url=require('url').pathToFileURL(require('path').resolve('outputs/TIU-Numerik-HOTS.html')).href,assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const p=await b.newPage({viewport:{width:1320,height:910},offline:true});p.setDefaultTimeout(3500);
 p.on('pageerror',e=>console.log(e.stack.slice(0,320)));
 await p.goto(url);await p.waitForSelector('#startup',{state:'hidden'});
 const click=s=>p.locator(s).first().click(),key=s=>p.keyboard.type(s),shot=async (name)=>{await p.waitForTimeout(110);await p.screenshot({path:'test-results/'+name+'.png',fullPage:true})};
 const choose=async n=>p.evaluate(i=>{document.querySelector('#search').value='';document.querySelectorAll('#groups button')[JSON.parse(document.querySelector('#db').textContent)[i].g].click();document.querySelector('[data-topic="'+i+'"]').click()},n-1);
 const m=i=>click('[data-mode="'+i+'"]');
 await shot('demo0');
 await click('#pauses');await p.selectOption('#speed','2');await p.locator('#seek').evaluate(e=>{e.value=165;e.dispatchEvent(new Event('input'))});
 await click('#play');await p.waitForTimeout(1000);assert.equal(await p.textContent('#play'),'Lanjut');
 await click('#play');await p.waitForTimeout(500);assert.equal(await p.textContent('#stepCount'),'Langkah 2 / 5');await click('#play');await click('#pauses');
 await click('[data-step="1"]');await shot('demo1');
 await click('#light');await choose(17);await click('[data-step="3"]');await shot('demo2');
 await choose(35);await click('[data-step="4"]');await shot('demo3');
 await choose(37);await click('[data-step="3"]');await shot('demo4');
 await choose(55);await m(2);await click('[data-step="1"]');await shot('demo5');
 await choose(28);await m(1);await click('#reveal');await click('#continue');
 for(const t of ['99,8','99.8','99,9','99,8001']){
   await key(t);console.log(t,await p.locator('math-field').evaluate(e=>e.getValue('latex')));await p.keyboard.press('Enter');assert(await p.isVisible('#continue'));await click('#continue')
 }
 await choose(2);await click('#reveal');await click('#continue');await key('-41');console.log('negative',await p.locator('math-field').evaluate(e=>e.getValue('latex')));await p.keyboard.press("Enter");assert(await p.isVisible('#continue'));
 await choose(4);await click('#reveal');await click('#continue');
 for(let k of ['5','/','1','2'])await click('[data-key="'+k+'"]');
 console.log('denom',await p.locator('math-field').evaluate(e=>e.getValue('latex')));await click('#check');assert(await p.isVisible('#continue'));
 await choose(49);await click('#reveal');await click('#continue');await key('0');await click('#check');assert(await p.isVisible('#feedback.bad'));
 await click('#erase');await key('20');await click('#check');assert(await p.isVisible('#continue'));
 await click('#continue');await key('15');await m(0);await m(1);assert.equal(await p.locator('math-field').evaluate(e=>e.getValue('latex')),'15');await click('#check');assert(await p.isVisible('#continue'));
 await click('#continue');await key('12,25');await click('#check');await shot('demo6');
 await p.setViewportSize({width:390,height:844});
 await click('#openMenu');await p.fill('#search','harga tiket');await click('#topics button');assert.equal(await p.textContent('#index'),'56 / 60');await p.waitForTimeout(100);
 await click('#dark');await m(0);await choose(26);await click('[data-step="3"]');await shot('demo7');
 await choose(43);await click('[data-step="1"]');await shot('demo8');
 await choose(1);await click('[data-step="1"]');await shot('demo9');
 console.log('OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
