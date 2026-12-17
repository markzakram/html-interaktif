process.chdir(require('node:path').resolve(__dirname,'..'));
require('node:fs').mkdirSync('test-results',{recursive:true});
const {chromium}=require('playwright'),assert=require("node:assert/strict"),path=require("path"),{pathToFileURL}=require("url");
const url=pathToFileURL(path.resolve(__dirname,'../outputs/TIU-Numerik-HOTS.html')).href;
const db=require('../src/bank.json');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const page=await b.newPage({viewport:{width:1390,height:930},offline:true});page.setDefaultTimeout(4200);
 const errors=[],req=[];
 page.on('pageerror',e=>{errors.push(e.stack?.slice(0,400));if(errors.length<=4)console.log('ERROR',errors.at(-1))});
 page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))req.push(r.url().slice(0,140))});
 page.on('console',e=>{if(["error","warning"].includes(e.type())&&errors.length<4){errors.push(e.text().slice(0,280));console.log(e.type(),e.text().slice(0,280))}});
 await page.goto(url);await page.locator("#startup").waitFor({state:"hidden"});
 const click=sel=>page.locator(sel).first().click(), shot=async name=>{await page.waitForTimeout(90);await page.screenshot({path:"test-results/"+name+".png",fullPage:true})};
 const choose=async n=>page.evaluate(i=>{document.querySelector('#search').value='';document.querySelectorAll('#groups button')[JSON.parse(document.querySelector('#db').textContent)[i].g].click();document.querySelector('[data-topic="'+i+'"]').click()},n-1);
 const seek=val=>page.locator('#seek').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},val);
 const view=async (width,height)=>{await page.setViewportSize({width,height});await page.waitForTimeout(120)};
 const m=i=>click('[data-mode="'+i+'"]');
 if(process.argv.includes('--screenshots')){
 await shot('hots-start');await click('[data-step="1"]');await shot('hots-cancel');await click('#light');
 await view(1100,770);await choose(17);await click('[data-step="2"]');await shot('hots-deret');
 await view(820,1050);await choose(47);await m(2);await seek(1000);await shot('hots-tablet');await m(0);
 await view(390,845);await choose(1);await click('[data-step="1"]');await shot('hots-phone');
 await click('#openMenu');await shot('hots-menu');await click('#closeMenu');await click('#dark');await m(1);await shot('hots-guide');
 await click('[data-choice="1"]');await click('#continue');await page.keyboard.type('36');await shot('hots-num');await page.keyboard.press("Enter");await click('#continue');
 await page.keyboard.type("32");await page.keyboard.press("Enter");await click('#continue');await page.keyboard.type("1/5");console.log('typed fraction',await page.locator('math-field').evaluate(el=>el.value));await page.keyboard.press("Enter");await shot('hots-guideok');
 await m(0);await view(360,760);await choose(36);await seek(920);await shot('hots-compare');
 await view(1280,870);await choose(43);await seek(900);await shot('hots-travel');await choose(54);await seek(690);await shot('hots-bars');
 }else{
 await click('#play');await page.waitForTimeout(350);await click('#play');const elapsed=await page.inputValue('#seek');assert(+elapsed>0);await click('#light');await page.reload();await page.waitForSelector('#startup',{state:'hidden'});assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await click('#dark');await click('#expand');assert(await page.locator('body.focus').count());await page.keyboard.press('Escape');assert(!await page.locator('body.focus').count());
 await page.fill('#search','deret');assert(await page.locator('#topics button').count()>=10);await page.fill('#search','');
 await click('#showInfo');await click('#closeInfo');
 let n=0;for(let i=0;i<db.length;i++){
  const q=db[i];await choose(i+1);
  const issue=await page.evaluate(({i,q})=>{
   const $=id=>document.getElementById(id),buttons=el=>[...$(el).querySelectorAll("button")];
   const assert=(exp,message)=>{if(!exp)throw Error((i+1)+' '+message)};
   const mode=n=>buttons('modes')[n].click();
   assert($('name').textContent===q.name,'name');
   $('showReview').click();assert($('review').open&&$('reviewText').querySelectorAll('article').length===q.steps.length+q.quick.length,'transcript');$('closeReview').click();
   buttons('choices')[(q.correct+1)%q.options.length].click();assert($('response').classList.contains('bad'),'bad');
   buttons('choices')[q.correct].click();assert($('response').classList.contains('ok'),'right');
   $('why').click();assert($('challenge').textContent===q.why,'why');$('why').click();
   for(let m of [0,2]){
    mode(m);const expected=m===2?q.quick:q.steps;
    assert(buttons('steps').length===expected.length,'steps');
    buttons('steps').forEach((b,j)=>{b.click();const step=expected[j];assert($('stepName').textContent===step[0],'title');assert($('caption').textContent.includes(step[3]),'caption');assert($('math').firstElementChild.getAttribute('aria-label').endsWith(step[2]),'math');assert($('diagram').firstElementChild&&!$('diagram').innerHTML.includes('NaN'),'diagram')});
    assert($('caption').textContent.includes('Jawaban '+('ABCDE'[q.correct])),'result');
   }
   mode(1);$('restart').click();const match=buttons("actions").find(b=>b.textContent.slice(1)===q.concept[1]);
   buttons("actions").find(b=>b!==match).click();assert($('feedback').classList.contains('bad'),'strategy bad');
   match2=buttons("actions").find(b=>b.textContent.slice(1)===q.concept[1]);match2.click();assert($('feedback').classList.contains('ok'),'strategy good');$('continue').click();
   q.steps.forEach((step,j)=>{
    if(j===q.steps.length-1){buttons("actions")[q.correct].click()}
    else{
      const val=step[2].replace('−','-').replace(/(\d+)\/(\d+)/,'\\frac{$1}{$2}');
      $('mathInput').setValue(val,{silenceNotifications:true});$('check').click();
    }
    assert($('feedback').classList.contains('ok'),'guided '+j+' '+step[2]+' '+$('mathInput').value+' '+$('feedback').textContent);
    if(j<q.steps.length-1)$('continue').click();
   });
   mode(0);return true;
  },{i,q});n++;if(n%15===0)console.log('checked',n);
 }
 assert.equal(await page.textContent('#counter'),'60 / 60');await page.reload();await page.waitForSelector('#startup',{state:'hidden'});assert.equal(await page.textContent('#counter'),'60 / 60');
 await click('#pauses');await page.selectOption('#speed','2');await seek(181);await click('#play');await page.waitForTimeout(1200);console.log('pause',await page.textContent('#play'),await page.textContent('#stepCount'),await page.textContent('#time'));
 for(const w of [1366,1024,920,810,680,390,320]){
  await view(w,840);
  const issues=await page.evaluate(()=>{
   let issues=[];const $=id=>document.getElementById(id);
   for(let i=0;i<60;i++){
    for(const m of [0,2,1]){
     $('modes').children[m].click();
     if(document.documentElement.scrollWidth>innerWidth+1)issues.push([i+1,m,'page',document.documentElement.scrollWidth]);
     if(m===0){$('showReview').click();if($('review').scrollWidth>$('review').clientWidth+1)issues.push([i+1,m,'review']);$('closeReview').click()}
     for(const el of document.querySelectorAll('#choices button,#steps button,#modes button,#actions button'))if(el.offsetWidth&&el.scrollWidth>el.clientWidth+3)issues.push([i+1,m,el.textContent,el.scrollWidth-el.clientWidth])
    }
    if(i<59)$('next').click();
   }$('modes').children[0].click();$('nextUnder').click();
   return issues
  });console.log('viewport',w,'overflows',issues.length,issues.slice(0,5))
 }
 }
 console.log('errors',errors.length,'remote',req.length);assert(!errors.length&&!req.length);
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack);process.exitCode=1})
