const {chromium}=require('playwright');
const {pathToFileURL,fileURLToPath}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),url=pathToFileURL(path.join(root,'index.html')).href;
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1366,height:900}});
  p.setDefaultTimeout(5000);const errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(url);
  for(const u of await p.evaluate(()=>Array.from(document.querySelectorAll('a,img'),e=>e.href||e.src))){
    assert(u.startsWith("file:")&&fs.existsSync(fileURLToPath(u)),u);
  }
  assert.equal(await p.locator('a.lesson').count(),5);
  assert(await p.locator('.preview img').evaluate(e=>e.complete&&e.naturalWidth>0));
  const marks=['#topics [data-topic]','#play','#seek','#tiu-bagian .graph text','#contoh-faktor .cf-top button'];
  for(const [width,height] of [[1366,900],[390,844]]){
    await p.setViewportSize({width,height});
    await p.goto(url);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(process.argv.includes('--screenshots')){
      const dir=path.join(root,'test-results');fs.mkdirSync(dir,{recursive:true});
      await p.screenshot({path:path.join(dir,'beranda-'+width+'.png'),fullPage:true});
    }
    for(const [idx,selector] of marks.entries()){
      await p.locator('a.lesson').nth(idx).click();
      await p.locator(selector).first().waitFor({state:'attached'});
      if(idx<2)await p.locator('#startup').waitFor({state:'hidden'});
      if(idx===0)assert.equal(await p.locator('#groups button').count(),4);
      if(idx===3)await p.locator('#tiu-bagian .main').click();
      if(idx===4)await p.locator('#contoh-faktor .cf-top button').first().click();
      console.log(width,idx+1,decodeURIComponent(p.url().split('/').pop()));
      await p.goto(url);
    }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
