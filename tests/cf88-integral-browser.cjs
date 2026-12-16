'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const site=process.env.AGU_TEST_URL?null:http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/^\/agu-quiz/,'')||'/')+(req.url.split('?')[0].endsWith('/')?'index.html':''));
 if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end();}
 if(p.endsWith('.js'))res.setHeader('content-type','application/javascript; charset=utf-8');
 if(p.endsWith('.html'))res.setHeader('content-type','text/html; charset=utf-8');
 if(p.endsWith('.css'))res.setHeader('content-type','text/css; charset=utf-8');
 fs.createReadStream(p).pipe(res);
});
const route=(base,id,norm='CF88')=>base+'?'+new URLSearchParams({abrir:'lei',norma:norm,dispositivo:id,painel:'texto'});
(async()=>{
 if(site)await new Promise(r=>site.listen(0,'127.0.0.1',r));
 const base=site?'http://127.0.0.1:'+site.address().port+'/agu-quiz/':process.env.AGU_TEST_URL.replace(/\/?$/,'/');
 const browser=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox','--disable-gpu']});
 try{
  for(const width of [320,390,430,1280]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
   const r=await page.goto(route(base,'CF88:art1:caput'),{waitUntil:'domcontentloaded'});
   A.equal(r.status(),200);
   await page.locator('#agu-reader .agu-document h2').waitFor();
   const ec143=fs.existsSync(path.join(root,'dados/legislacao-cf88-ec143.js'));
   A.equal(await page.evaluate(()=>window.AGU_LEGAL_CORPUS.laws.find(l=>l.id==='CF88').articles.length),ec143?434:428);
   const hits=await page.evaluate(()=>AGUConsolidation.query('art. 13','norma','todos').map(x=>x.deviceId));
   const lawsWithArt13=await page.evaluate(()=>AGU_LEGAL_CORPUS.laws.filter(l=>l.articles.some(a=>a.id===l.id+':art13'&&a.clauses.length)).map(l=>l.id));
   const firstPass=hits.slice(0,lawsWithArt13.length);
   A.deepEqual(firstPass.map(id=>id.split(':')[0]).sort(),lawsWithArt13.sort(),'cada diploma com artigo 13 exato aparece antes da segunda unidade');
   A(firstPass.includes('L9784:art13:caput'),'Lei 9.784 aparece na primeira passagem');
   A(hits.includes('L9784:art13:I'),'inciso da Lei 9.784 continua acessível nos resultados');
   A(hits.slice(0,25).includes('CF88:art13:caput'),'artigo exato da CF também aparece');
   A.match(await page.locator('#agu-reader .agu-document').innerText(),/EC 142\/2026/);
   A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('144-A');return AGULegal.peek().article}),'CF88:art144-A');
   A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('250');return AGULegal.peek().article}),'CF88:art250');
   A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('ADCT 140');return AGULegal.peek().article}),'CF88:adct140');
   A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('CF 250');return AGULegal.peek().article}),'CF88:art250');
   await page.goto(route(base,'CF88:adct76B:caput'),{waitUntil:'domcontentloaded'});
   A.equal(await page.evaluate(()=>AGULegal.peek().unit),'CF88:adct76B:caput');
   await page.evaluate(()=>{
    const k='agu_leitor_juridico_s13_v1',x=JSON.parse(localStorage.getItem(k));x.notes['CF88:adct76B:caput']='nota sintética prévia';localStorage.setItem(k,JSON.stringify(x));
   });
   await page.reload({waitUntil:'domcontentloaded'});
   A.equal(await page.evaluate(()=>AGULegal.peek().notes['CF88:adct76B:caput']),'nota sintética prévia');
   await page.goto(route(base,'CF88:adct140:p2'),{waitUntil:'domcontentloaded'});
   A.equal(await page.evaluate(()=>AGULegal.peek().unit),'CF88:adct140:p2');
   A.match(await page.locator('#agu-reader .agu-unit.selected').innerText(),/2029/);
   A(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'sem estouro horizontal');
   A.deepEqual(errors,[]);
   console.log('CF88_INTEGRAL_BROWSER_OK',width,base);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{if(site)site.close()});
