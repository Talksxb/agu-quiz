'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),A='livros/respostas/pc-volume-1.html';
const espCount=Number(fs.existsSync(path.join(R,'livros/catalogo-esp-ia.json')));
const S=http.createServer((q,s)=>{const f=path.resolve(R,'.'+new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!f.startsWith(R+'/'))return s.writeHead(403).end();fs.readFile(f,(e,b)=>s.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':'text/html; charset=UTF-8'}).end(b))});
(async()=>{
 await new Promise(r=>S.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+S.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,headless:true,args:['--no-sandbox']});
 try{
  for(const width of [320,390,768,1280]){
   const c=await browser.newContext({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<768,isMobile:width<768});
   const p=await c.newPage(),requests=[],errors=[];
   p.on('request',r=>requests.push(new URL(r.url()).pathname));p.on('pageerror',e=>errors.push(String(e)));
   await p.goto(base+'livros-agu.html');
   const card=p.locator('[data-book="pc-volume-1"]');await card.waitFor();
   assert.deepEqual(await p.locator('#discipline-PC + div button:not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"])').evaluateAll(xs=>xs.map(x=>x.dataset.book)),['pc-volume-1','pc-volume-3']);
   assert.equal(await p.locator('#cards button[data-book="esp-ia-01"]').count(),espCount);
   assert.equal(await p.locator('#cards button[data-book]:not([data-book^="ele-volume-"]):not([data-book="esp-ia-01"]):not([data-book="con-v4"]):not([data-book="con-v5"]):not([data-book="con-v2"]):not([data-book="con-v3"]):not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"])').count(),15);
   assert.equal(await p.locator('#discipline-AMB + div button').count(),9);
   if(width<768) await card.tap();else await card.press('Enter');
   const w=()=>p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='pc-volume-1'&&document.querySelectorAll('#read-full [data-source-section]').length===18);
   await w();
   const full=p.locator('#read-full');
   assert.equal(await full.locator('a[href^="livros/respostas/pc-volume-1.html"]').count(),15);
   assert.equal(await full.getByRole('heading',{name:'Correção guiada',exact:true}).count(),0);
   assert.equal(requests.filter(r=>r.includes('/livros/respostas/')).length,0);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await full.locator('a[data-md-link="cap-03"]').first().press('Enter');
   assert.match(await p.locator(':focus').textContent(),/Capítulo|processuais/i);
   await p.locator('#mode').selectOption('guided');assert.equal(await p.locator('#read-guided').isVisible(),true);
   await p.locator('#mode').selectOption('integral');
   const ans=full.locator('a[href$="#r-04"]');
   await Promise.all([p.waitForURL('**/'+A+'#r-04'),ans.press('Enter')]);
   assert.equal(await p.locator('#r-04').count(),1);
   assert.equal(requests.filter(r=>r.endsWith('/'+A)).length,1);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const target='pc-volume-1-cap-03-s4';
   await Promise.all([p.waitForURL(u=>u.searchParams.get('secao')===target),p.locator('a[href$="'+target+'"]').first().click()]);
   await w();
   await p.waitForFunction(id=>Number(document.getElementById('page').value)===window.AGUMethod.indexForSectionId(id),target);
   assert.equal(await p.evaluate(id=>window.AGUMethod.indexForSectionId(id),target),6);
   assert.match(await p.locator('#method-backup').getAttribute('href'),/livro=pc-volume-1$/);
   await p.locator('#method-backup').click();
   const resume=p.getByRole('link',{name:'Retomar o Método AGU'});
   await resume.waitFor();assert.match(await resume.getAttribute('href'),/livro=pc-volume-1$/);
   assert.ok(await p.evaluate(()=>{const db=JSON.parse(localStorage.getItem('agu_livros_reader_v1')||'{}');return db['pc-volume-1']&&window.AGUMethodProgress?.validate?.(db)}));
   await resume.click();await w();
   await p.locator('#back-catalog').click();
   await p.locator('[data-book="pc-volume-3"]').click();
   await p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='pc-volume-3'&&document.querySelectorAll('#read-full [data-source-section]').length===8);
   assert.equal(requests.filter(r=>r.endsWith('/livros/respostas/pc-volume-3.html')).length,0);
   await p.locator('#back-catalog').click();
   await p.locator('[data-book="con-v1"]').click();
   await p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='con-v1');
   assert.deepEqual(errors,[]);console.log('PC I reader PASS',width);await c.close();
  }
  const p=await browser.newPage();
  await p.route('**/livros/catalogo-processo-civil.json',async route=>{
   const cat=JSON.parse(fs.readFileSync(path.join(R,'livros/catalogo-processo-civil.json'),'utf8'));
   cat.disciplines[0].chapters[0].reader='livros/pc-volume-3.json';
   await route.fulfill({json:cat});
  });
  await p.goto(base+'livros-agu.html');await p.locator('[data-book="pc-volume-3"]').waitFor();
  assert.equal(await p.locator('[data-book="pc-volume-1"]').count(),0);
  assert.equal(await p.locator('#discipline-AMB + div button').count(),9);
  await p.close();
 }finally{await browser.close();S.close()}
})().catch(e=>{console.error(e);S.close();process.exitCode=1});
