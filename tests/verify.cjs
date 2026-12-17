process.chdir(require('node:path').resolve(__dirname,'..'));
require('node:fs').mkdirSync('test-results',{recursive:true});
const {chromium}=require('playwright'), assert=require('node:assert/strict'),path=require('path');
const src=require('url').pathToFileURL(path.resolve(__dirname,"../outputs/TIU-Hitungan-Interaktif.html")).href;
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const page=await b.newPage({viewport:{width:1260,height:799},offline:true,deviceScaleFactor:1});
 const errors=[],net=[];page.on('pageerror',e=>errors.push(e.message));page.on("request",r=>{if(r.url()!==src)net.push(r.url())});
 await page.goto(src);
 const $=s=>page.locator(s), seek=t=>$('#seek').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},t);
 const ts=async()=>+(await $('#seek').inputValue());
 const step=async()=>+(await $('#step').textContent());
 const active=async()=>await $('#playtext').textContent();
 assert.equal(await $('.options button').count(),5);
 assert.equal(.75*48/(9/8),32);
 for(let i=0;i<5;i++){await $('.options button').nth(i).click();assert.equal(await $('.options button.right').count(),i===2?1:0);}
 await $('#play').click();await page.waitForTimeout(540);assert.equal(await active(),'Jeda');
 await $('#play').click();const pause=await ts();await page.waitForTimeout(200);assert.equal(await ts(),pause);
 await $('#next').click();await page.waitForTimeout(300);assert.equal(await step(),2);
 await $('#prev').click();assert.equal(await step(),1);
 await $('#speed').selectOption("2");await $('#stopAt').check();
 const times=[0,12,21,32,42,52,64];
 for(let i=0;i<5;i++){
   let end=times[i+1];
   await seek(end-.37);await $('#play').click();await page.waitForTimeout(365);
   assert.equal(await step(),i+1);assert.equal(await active(),'Lanjut');
   assert(Math.abs((await ts())-end)<.05);
   await $('#play').click();await page.waitForTimeout(130);assert.equal(await step(),i+2);
 }
 await $('#stopAt').uncheck();
 for(let i=0;i<6;i++){
   await $('.part').nth(i).click();await $('#why').click();assert.equal(await step(),i+1);assert.equal(await active(),'Lanjut');
   assert.equal(await $('#caption.help').count(),1);await $('#why').click();assert.equal(await $('#caption.help').count(),0);
   const time=await ts();await $('#original').click();assert(await $('#poster').isVisible());await $('#play').click();
   await page.waitForTimeout(90);assert((await ts())>time);await $('#repeat').click();assert((await ts())-times[i]<.3);
 }
 await seek(32.5);await $('#fullscreen').click();await page.waitForTimeout(210);assert(await page.evaluate(()=>!!document.fullscreenElement));
 await $('#fullscreen').click();await page.waitForTimeout(270);assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false);
 await seek(27.5);await page.waitForTimeout(210);
 await page.locator('.wrap').screenshot({path:path.resolve('test-results/capture.png')});
 const overflow=[];
 for(const [width,height] of [[320,720],[355,800],[373,885],[390,844],[428,900],[520,800],[612,832],[800,1024],[844,390],[1001,680],[1152,768],[1366,768],[1920,1080]]){
   await page.setViewportSize({width,height});
   let flaws=await page.evaluate(()=>{
     const q=s=>document.querySelector(s), seek=t=>{const s=q("#seek");s.value=t;s.dispatchEvent(new Event("input"))};
     const issues=[];
     function check(time){
       if(document.documentElement.scrollWidth>innerWidth+1)issues.push([time,'body']);
       for(const s of ['.controller','.toolbar','.wrap','.player','.row','.screen','.options','.caption']){
         const el=q(s);if(el.scrollWidth>el.clientWidth+1)issues.push([time,s,el.scrollWidth-el.clientWidth]);
       }
       const tools=q('.toolbar').children;
       if(tools[0].getBoundingClientRect().right>tools[1].getBoundingClientRect().left)issues.push([time,'overlap']);
     }
     for(const t of [0,1,3,6,9,12,14.88,18,22,25.5,28,30,33,35,37,39.8,42,45.7,50,53,56,59,62,64]){
       seek(t);check(t);if(t>0){q('#why').click();check(t+.1)}
     }
     return issues;
   });
   if(flaws.length)overflow.push([width,flaws.length,flaws.slice(0,2)]);
 }
 console.log('Overflow issues',JSON.stringify(overflow));
 const audit=await page.evaluate(()=>{
   const el=document.querySelector('#seek'),svg=document.querySelector('#work');let bad=[],count=0;
   for(let i=1;i<=640;i++){
     const at=i/10;el.value=at;el.dispatchEvent(new Event('input'));
     const bb=svg.getBBox();
     if(bb.x<-1||bb.y<-1||bb.x+bb.width>761||bb.y+bb.height>331||/NaN|undefined|Infinity/.test(svg.innerHTML))bad.push({at,x:bb.x,y:bb.y,w:bb.width,h:bb.height});
     count++;
   }
   return {count,errors:bad.length,examples:bad.slice(0,2)};
 });
 console.log(audit,{errors,net});assert.equal(errors.length,0);assert.equal(net.length,0);assert.equal(audit.errors,0);assert.equal(overflow.length,0);
 console.log("All navigation, pauses, replay, fullscreen, answer states, mathematical bounds and offline checks passed.");
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
