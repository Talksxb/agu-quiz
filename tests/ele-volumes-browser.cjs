'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),http=require('node:http');
const root=p.resolve(__dirname,'..'),types={'.js':'application/javascript','.css':'text/css','.json':'application/json','.html':'text/html; charset=UTF-8'};
const espCount=Number(fs.existsSync(p.join(root,'livros/catalogo-esp-ia.json')));
const esp01aCount=Number(fs.existsSync(p.join(root,'livros/esp-ia-01a.json')));
const civCount=Number(fs.existsSync(p.join(root,'livros/catalogo-civil.json')));
const server=http.createServer((req,res)=>{const file=p.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+'/'))return res.writeHead(404).end();fs.readFile(file,(error,bytes)=>res.writeHead(error?404:200,{'Content-Type':types[p.extname(file)]||'application/octet-stream'}).end(bytes))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
try{
 for(const width of [320,390,768,1280]){
  const c=await browser.newContext({viewport:{width,height:900},isMobile:width<768,hasTouch:width<768,reducedMotion:'reduce'});
  const page=await c.newPage(),requests=[],errors=[];page.on('request',r=>requests.push(new URL(r.url()).pathname));page.on('pageerror',e=>errors.push(String(e)));
  for(const n of [1,2]){
   const id='ele-volume-'+n,ans='livros/respostas/'+id+'.html';
   await page.goto(base+'livros-agu.html');
   const card=page.locator('#discipline-ELE + div [data-book="'+id+'"]');await card.waitFor();
   A.equal(await page.locator('#cards button[data-book="esp-ia-01"]').count(),espCount);A.equal(await page.locator('#cards button[data-book="esp-ia-01a"]').count(),esp01aCount);
 A.equal(await page.locator('#cards button[data-book="civ-volume-3"]').count(),civCount);
   A.equal(await page.locator('#cards button[data-book]:not([data-book="esp-ia-01"]):not([data-book="esp-ia-01a"]):not([data-book="esp-ia-02"]):not([data-book="con-v4"]):not([data-book="con-v5"]):not([data-book="con-v2"]):not([data-book="con-v3"]):not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"]):not([data-book="civ-volume-3"])').count(),17);
   A.equal(await page.locator('#discipline-PC + div button:not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"])').count(),2);
   A.equal(await page.locator('#discipline-AMB + div button').count(),9);
   if(width<768)await card.tap();else{await card.focus();await page.keyboard.press('Enter')}
   await page.waitForFunction(book=>document.getElementById('book')?.dataset.chapterId===book&&document.querySelectorAll('#read-full [data-source-section]').length===7,id);
   const full=page.locator('#read-full');
   A.equal(await full.locator('a[data-md-link]').count(),6);
   A.equal(await full.locator('a[href^="'+ans+'"]').count(),7);
   const jump=full.locator('a[data-md-link="'+id+'-cap-4"]');await jump.focus();await page.keyboard.press('Enter');
   A.ok(await page.locator('#'+id+'-cap-4').evaluate(e=>e.contains(document.activeElement)));
   A.equal(requests.filter(x=>x.endsWith('/'+ans)).length,0);
   A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const answer=full.locator('a[href="'+ans+'#r-cap-4"]');await answer.click();
   await page.waitForURL('**/'+ans+'#r-cap-4');await page.locator('#r-cap-4').waitFor();
   A.equal(requests.filter(x=>x.endsWith('/'+ans)).length,1);
   A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await page.locator('a[href$="secao='+id+'-cap-4"]').click();
   await page.waitForURL(u=>u.searchParams.get('secao')===id+'-cap-4');
   await page.locator('#'+id+'-cap-4').waitFor();
  }
  A.deepEqual(errors,[]);console.log('Eleitoral navegador PASS',width);await c.close();
 }
 const fallback=await browser.newPage();await fallback.route('**/livros/catalogo-eleitoral.json',r=>r.abort());await fallback.goto(base+'livros-agu.html');
 await fallback.locator('[data-book="pc-volume-1"]').waitFor();A.equal(await fallback.locator('#cards button[data-book="esp-ia-01"]').count(),espCount);A.equal(await fallback.locator('#cards button[data-book="esp-ia-01a"]').count(),esp01aCount);
 A.equal(await fallback.locator('#cards button[data-book="civ-volume-3"]').count(),civCount);A.equal(await fallback.locator('#cards button[data-book]:not([data-book="esp-ia-01"]):not([data-book="esp-ia-01a"]):not([data-book="esp-ia-02"]):not([data-book="con-v4"]):not([data-book="con-v5"]):not([data-book="con-v2"]):not([data-book="con-v3"]):not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"]):not([data-book="civ-volume-3"])').count(),15);
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
