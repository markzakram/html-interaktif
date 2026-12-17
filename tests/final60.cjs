process.chdir(require('node:path').resolve(__dirname,'..'));
require('node:fs').mkdirSync('test-results',{recursive:true});
const {chromium}=require("playwright"),url=require('url').pathToFileURL(require('path').resolve('outputs/TIU-Numerik-HOTS.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
 const p=await b.newPage({viewport:{width:1350,height:964},offline:true});p.setDefaultTimeout(3800);
 p.on('pageerror',e=>console.log(e.stack.slice(0,320)));await p.goto(url);await p.waitForSelector('#startup',{state:'hidden'});
 const click=s=>p.locator(s).first().click(),shot=async (name)=>{await p.waitForTimeout(180);await p.screenshot({path:'test-results/'+name+'.png',fullPage:true})};
 const choose=async n=>p.evaluate(i=>{document.querySelector('#search').value='';document.querySelectorAll('#groups button')[JSON.parse(document.querySelector('#db').textContent)[i].g].click();document.querySelector('[data-topic="'+i+'"]').click()},n-1);
 await click('[data-step="1"]');await shot('finaldark');
 await click('#light');await choose(17);await click('[data-step="3"]');await shot('finallight');
 await choose(55);await click('#showReview');await shot('finalreview');await click('#closeReview');
 await p.setViewportSize({width:390,height:844});await click('#openMenu');await p.fill('#search','pangkat lintas');await click('#topics button');await click('#showReview');await shot('finalphone');await click('#closeReview');
 await choose(1);
 const problems=await p.evaluate(()=>{
  const $=id=>document.getElementById(id),bad=[],small=[];
  for(let i=0;i<60;i++){
    for(const m of [0,2]){
       $('modes').children[m].click();
       [...$('steps').children].forEach((button,j)=>{
          button.click();
          for(let name of ['diagram','math']){
           const el=$(name),box=el.getBoundingClientRect();
           for(const a of el.querySelectorAll('text')){
             const r=a.getBoundingClientRect();
             if(r.x<box.x-4||r.right>box.right+4||r.y<box.y-5||r.bottom>box.bottom+5)bad.push([i+1,m,j+1,name,a.textContent]);
             if(name==='math'&&r.height<13)small.push([i+1,m,j+1,Math.round(r.height)])
           }
          }
       })
    }
    if(i<59)$('next').click()
  }
  return [bad.length,bad.slice(0,12),small.length,small.slice(0,8)]
 });
 console.log('screen scan',problems);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
