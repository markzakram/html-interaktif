process.chdir(require('node:path').resolve(__dirname,'..'));
require('node:fs').mkdirSync('test-results',{recursive:true});
const {chromium}=require("playwright"),assert=require("assert").strict,path=require("path"),url=require('url').pathToFileURL(path.resolve('outputs/TIU-Hitungan-3-Mode.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:848}});
 const fail=[],network=[];
 p.on("request",r=>{if(!r.url().startsWith("blob:")&&r.url()!==url&&!r.url().startsWith("data:"))network.push(r.url().slice(0,100))});
 p.on("pageerror",e=>fail.push(e.message));
 p.on("console",e=>{if(e.type()==='error')fail.push(e.text().slice(0,180))});
 await p.goto(url);p.setDefaultTimeout(3000);
 await p.waitForSelector('#startup',{state:'hidden'});
 const view=(width,height)=>p.setViewportSize({width,height});
 const click=s=>p.locator(s).click(),wait=t=>p.waitForTimeout(t);
 const choose=m=>click('[data-mode="'+m+'"]');
 const seek=t=>p.locator("#seek").evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event("input"))},t);
 const snap=async(name)=>{await wait(330);await p.screenshot({path:'test-results/test3-'+name+'.png',fullPage:true})};
 const vals=()=>p.locator("#mathInput").evaluate(e=>e.value);
 const fill=async v=>{await click('.clearEntry');await p.locator('#mathInput').click();await p.keyboard.type(v,{delay:30});};
 const read=async()=>[await vals(),await p.locator('#feedback').textContent(),await p.locator('#guideNext').textContent()];
 const term=async(...vs)=>{for(const i of vs)await p.locator('.factor').nth(i).click()};
 const layouts=async(name)=>{
  for(const [w,h] of [[320,680],[360,760],[390,844],[568,800],[768,1024],[844,390],[1001,700],[1280,720],[1512,950]]){
    await view(w,h);const bad=await p.evaluate(()=>{
     const arr=[];
     for(const el of document.querySelectorAll("body,.wrap,.player,.practiceArea,.modeNav,.controller,.toolbar,.guideBottom,.chapters,.row,.guideHeader,.options,#guideParts,.part,.screen,.message,#fieldRow,.factorLine,#practicePanel")){
      if(el.offsetHeight&&el.scrollWidth>el.clientWidth+2)arr.push([el.id||el.className,el.scrollWidth-el.clientWidth])
     }
     return arr;
    });
    if(bad.length)console.log("Layout",w,name,bad);
    if(w===390)await snap(name+"-phone");
  }
  await view(1250,820);
 };
 await layouts('main');
 for(const m of ['watch','fast']){
  await choose(m);const times=m==='watch'?[0,12,21,32,42,52,64]:[0,7,14,20];
  await p.selectOption('#speed','2');await p.locator('#stopAt').check();
  for(let i=0;i<times.length-2;i++){
   await seek(times[i+1]-.49);await click("#play");await wait(500);
   assert.equal(+(await p.locator("#step").textContent()),i+1);assert.equal(await p.locator('#playtext').textContent(),'Lanjut');
   await click("#play");await wait(130);assert.equal(+(await p.locator("#step").textContent()),i+2);
  }
  await p.locator('#stopAt').uncheck();await seek(times[1]+.5);
  await click('#why');assert(await p.locator('.caption.help').isVisible());await click('#why');
  await click('#prev');await wait(150);await click('#next');await click('#repeat');await click('#play');
  const bounds=await p.evaluate(({m,t})=>{
    const el=document.getElementById('seek'),svg=document.getElementById(m==='fast'?'quick':'work'),bad=[];
    for(let i=1;i<=t*10;i++){el.value=i/10;el.dispatchEvent(new Event("input"));const bb=svg.getBBox();if(bb.x< -1||bb.x+bb.width>761||bb.y< -1||bb.y+bb.height>331||/NaN|undefined/.test(svg.innerHTML))bad.push([i/10,bb.x,bb.y,bb.width,bb.height])}return bad;
  },{m,t:times.at(-1)});
  console.log(m,'SVG errors',bounds.length,bounds.slice(0,3));assert.equal(bounds.length,0);
  await layouts(m);await seek(m==="fast"?11.4:27.6);await p.selectOption('#speed','1');
 }
 await choose('follow');await click('#hint');await fill('75/100');await click('#guideNext');console.log(await read());
 assert((await read())[1].includes('Nilainya sudah benar'));
 await fill('5/8');await click('#guideNext');assert((await read())[1].includes('belum senilai'));
 await fill('3/4');await snap('typed');await layouts('entry');
 await choose('fast');assert.equal(+(await p.locator('#seek').inputValue()),11.4);
 await choose('watch');assert.equal(+(await p.locator('#seek').inputValue()),27.6);
 await choose('follow');console.log('restored',await vals());await click('#guideNext');console.log(await read());await click('#guideNext');
 await click('[data-swap="0"]');assert((await read())[1].includes('75%'));
 await layouts("swap");await click('[data-swap="2"]');await wait(850);assert.equal(await p.locator('#numerator').textContent(),'8');
 await click('#guideNext');await term(2,4);assert((await read())[1].includes('hanya'));
 await term(1,3);await click('#undo');assert.equal(await p.locator('.factor').nth(1).textContent(),'48');
 await term(1,3);await wait(900);await layouts("changed");await snap("pair");
 await choose('watch');await choose('follow');await term(1,4,0,4);await wait(900);await layouts("simplified");
 await click('#guideNext');assert.equal(await p.locator('#lhs').textContent(),'4 × 8');
 await fill("36");await click('#guideNext');assert((await read())[1].includes("pembagian")||(await read())[1].includes("Pembagian"));
 await fill("32");await p.keyboard.press('Enter');await wait(500);console.log(await read());
 assert.equal(await p.locator('#countDone').textContent(),'4 / 4');await layouts('done');
 await click('#guideNext');await wait(250);assert.equal(await p.locator('#playtext').textContent(),'Jeda');
 await choose('follow');await click('#tryAgain');assert.equal(await p.locator('#countDone').textContent(),'0 / 4');
 console.log('errors',fail,'other requests',network);assert(!fail.length&&!network.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
