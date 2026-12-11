'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),A='livros/respostas/pc-volume-3.html';
const espCount=Number(fs.existsSync(path.join(R,'livros/catalogo-esp-ia.json')));
const esp01aCount=Number(fs.existsSync(path.join(R,'livros/esp-ia-01a.json')));
const S=http.createServer((q,s)=>{const f=path.resolve(R,'.'+new URL(q.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!f.startsWith(R+'/'))return s.writeHead(403).end();fs.readFile(f,(e,b)=>s.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.json')?'application/json':'text/html; charset=UTF-8'}).end(b))});
(async()=>{await new Promise(r=>S.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+S.address().port+'/';const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,headless:true,args:['--no-sandbox']});
try{for(const width of [320,390,768,1280]){
 const c=await browser.newContext({viewport:{width,height:820},reducedMotion:'reduce',hasTouch:width<768,isMobile:width<768}),p=await c.newPage(),requests=[],errors=[];
 p.on('request',r=>requests.push(new URL(r.url()).pathname));p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(base+'livros-agu.html');
 const card=p.locator('[data-book="pc-volume-3"]');await card.waitFor();
 assert.equal(await p.locator('#cards button[data-book="esp-ia-01"]').count(),espCount);assert.equal(await p.locator('#cards button[data-book="esp-ia-01a"]').count(),esp01aCount);
 assert.equal(await p.locator('#cards button[data-book]:not([data-book^="ele-volume-"]):not([data-book="esp-ia-01"]):not([data-book="esp-ia-01a"]):not([data-book="con-v4"]):not([data-book="con-v5"]):not([data-book="con-v2"]):not([data-book="con-v3"]):not([data-book="pc-volume-4"]):not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"])').count(),15);
 assert.equal(await p.locator('#discipline-AMB + div button').count(),9);
 if(width<768)await card.tap();else{await card.focus();await p.keyboard.press('Enter')}
 await p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='pc-volume-3'&&document.querySelectorAll('#read-full [data-source-section]').length===8);
 const full=p.locator('#read-full');
 assert.equal(await full.locator('a[data-md-link]').count(),7);
 assert.equal(await full.locator('a[href*="pc-volume-3.html#r-"]').count(),5);
 assert.equal(await full.getByText('O caso pede procedimento comum:',{exact:false}).count(),0);
 assert.equal(requests.filter(r=>r.endsWith('/'+A)).length,0);
 const jump=full.locator('a[data-md-link="pc-28"]'); await jump.focus();await p.keyboard.press('Enter');assert.match(await p.locator(':focus').textContent(),/PC-28/);
 assert.equal(await p.locator('#method-tabs').isVisible(),true);
 await p.locator('#mode').selectOption('guided');assert.equal(await p.locator('#read-guided').isVisible(),true);
 await p.locator('#mode').selectOption('integral');
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.match(await p.locator('#method-backup').getAttribute('href'),/livro=pc-volume-3$/);
 assert.deepEqual(await p.evaluate(()=>window.AGU_METHOD_BOOK_REFERENCES.chapters['pc-volume-3'].curricularIds),['PC-21','PC-22','PC-23','PC-28']);
 assert.equal(requests.filter(r=>r.endsWith('/'+A)).length,0);
 const ans=full.locator('a[href$="#r-28"]');await ans.focus();await Promise.all([p.waitForURL('**/'+A+'#r-28'),p.keyboard.press('Enter')]);
 await p.getByRole('heading',{name:'PC-28',exact:true}).waitFor();assert.equal(requests.filter(r=>r.endsWith('/'+A)).length,1);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.getByRole('link',{name:'Voltar ao leitor'}).click();await p.waitForURL(u=>u.searchParams.get('secao')==='pc-volume-3-respostas'); // optional URL confirmation below uses parsed URL
 assert.equal(new URL(p.url()).searchParams.get('secao'),'pc-volume-3-respostas');
 await p.locator('#book[data-chapter-id="pc-volume-3"]').waitFor();
 await p.locator('#method-backup').click();
 await p.getByRole('link',{name:'Retomar o Método AGU'}).waitFor();
 assert.match(await p.getByRole('link',{name:'Retomar o Método AGU'}).getAttribute('href'),/livro=pc-volume-3$/);
 assert.ok(await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('agu_livros_reader_v1')||'{}');return v['pc-volume-3']&&window.AGUMethodProgress?.validate?.(v)}));
 await p.getByRole('link',{name:'Retomar o Método AGU'}).click();
 await p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='pc-volume-3');
 await p.locator('#back-catalog').click();
 await p.locator('[data-book="con-v1"]').click();await p.waitForFunction(()=>document.getElementById('book')?.dataset.chapterId==='con-v1');
 assert.notEqual(await p.locator('#read-full [data-source-section]').count(),0);
 assert.deepEqual(errors,[]);console.log('PC III preview PASS',width);
 await c.close();
}}finally{await browser.close();S.close()}})().catch(e=>{console.error(e);S.close();process.exitCode=1})
