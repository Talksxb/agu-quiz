'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {createHash}=require('node:crypto');
const catalog=require('../livros/catalogo-constitucional.json'),reader=require('../livros/con-v4.json'),method=require('../livros/metodo/con-v4.json');
const root=path.resolve(__dirname,'..'),types={'.js':'application/javascript','.css':'text/css','.json':'application/json','.html':'text/html; charset=UTF-8'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+'/'))return res.writeHead(404).end();fs.readFile(file,(error,bytes)=>res.writeHead(error?404:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(bytes))});
const sha=v=>createHash('sha256').update(v).digest('hex');
assert.equal(reader.pages.length,13);
assert.deepEqual(catalog.chapters[0].curricularIds,method.coverage.map(x=>x.curricularId));
assert.equal(sha(reader.pages.map(x=>x.text).join('')),method.sourceSha256);
for(const [i,x] of method.sections.entries())assert.equal(sha(reader.pages[i].text),x.sha256);
const links=[...reader.pages.entries()].flatMap(([i,p])=>[...p.text.matchAll(/livros\/respostas\/con-v4\.html#([a-z0-9-]+)/g)].map(m=>[i,m[1]]));
assert.deepEqual(links.filter(([,f])=>['questoes','recuperacao','pratica'].includes(f)),[[9,'questoes'],[10,'recuperacao'],[11,'pratica']]);
assert.deepEqual(links,[[8,'r-con12-defesa-ato'],[9,'questoes'],[10,'recuperacao'],[11,'pratica']]);
assert.equal([...reader.pages[10].text.matchAll(/^\d+\. /gm)].length,40);
assert.equal([...reader.pages[8].text.matchAll(/^\*\*Caso AGU resolvido\.\*\* /gm)].length,1);
assert.equal([...reader.pages.find(x=>x.label.includes('Questões autorais')).text.matchAll(/^\| \d+ \|/gm)].length,16);
assert.equal(sha(fs.readFileSync(path.join(root,'livros/con-v1.json'))),'779c3cebdca02b7869e92b414165b61078abd80013cf991782e49287618a13fb');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 const base='http://127.0.0.1:'+server.address().port, url=base+'/livros-agu.html';
 try{for(const width of [320,390,1280]){
  const p=await b.newPage({viewport:{width,height:900},isMobile:width<768,hasTouch:width<768});
  const errors=[],opened=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/livros/respostas/con-v4.html'))opened.push(r.url())});
  await p.goto(url+'?livro=con-v1');
  await p.waitForFunction(() => /Direitos Fundamentais/i.test(document.querySelector('#book-title').textContent));
  const old=await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_livros_reader_v1')||'{}')['con-v1']??null);
  await p.goto(url);
  await p.locator('#discipline-CON + .grid [data-book=con-v4]').waitFor();
  assert.deepEqual(await p.locator('#discipline-CON + .grid [data-book]:not([data-book="con-v5"]):not([data-book="con-v2"]):not([data-book="con-v3"])').evaluateAll(xs=>xs.map(x=>x.dataset.book)),['con-v1','con-v4']);
  for(const k of ['questoes','recuperacao','pratica']){
   await p.goto(url+'?livro=con-v4&secao=con-v4-'+k);
   const answers=p.locator('#con-v4-'+k+' a[href="livros/respostas/con-v4.html#'+k+'"]');
   await answers.waitFor();
   assert.equal(await p.getByText('Concentração diz respeito a quem exerce o controle',{exact:false}).count(),0);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   await answers.click();
   await p.waitForURL('**/con-v4.html#'+k);await p.locator('#'+k).waitFor();
   if(k==='questoes')await p.getByText('Concentração diz respeito a quem exerce o controle',{exact:false}).waitFor();
   await p.locator('#'+k+' + p a').click();
   await p.waitForURL('**/livros-agu.html?livro=con-v4&secao=con-v4-'+k);
   await p.locator('#con-v4-'+k).waitFor();
  }
  assert.equal(opened.length,3);assert.deepEqual(errors,[]);
  // Caso do próprio capítulo: solução só por ação e retorno ao enunciado.
  const state=await p.evaluate(()=>localStorage.getItem('agu_livros_reader_v1'));
  await p.goto(url+'?livro=con-v4&secao=con-v4-cap-08');
  await p.locator('#book[data-chapter-id="con-v4"]').waitFor();
  const recorte=p.locator('#con-v4-cap-08');
  assert.equal(await recorte.getByText('Cenário B:',{exact:false}).count(),0);
  const optional=recorte.locator('a[href="livros/respostas/con-v4.html#r-con12-defesa-ato"]');
  assert.equal(await optional.count(),1);
  assert.equal(opened.length,3);
  await optional.focus();await p.keyboard.press('Enter');
  await p.waitForURL('**/livros/respostas/con-v4.html#r-con12-defesa-ato');
  await p.getByRole('link',{name:'Voltar ao teste de distinção do capítulo 8'}).click();
  await p.waitForURL('**/livros-agu.html?livro=con-v4&secao=con-v4-cap-08#agu-md-con12-defesa-ato');
  const source=recorte.locator('#agu-md-con12-defesa-ato + p:focus');
  await source.waitFor();await p.reload();await source.waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('agu_livros_reader_v1')),state);
  assert.equal(opened.length,4);assert.deepEqual(errors,[]);

  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_livros_reader_v1')||'{}')['con-v1']??null),old);
  console.log('CONV4_BROWSER_PREFLIGHT_OK',width);
  await p.close();
 }
 const p=await b.newPage();await p.route('**/livros/catalogo-constitucional.json',r=>r.abort());await p.goto(url);
 await p.locator('#discipline-CON + .grid [data-book=con-v1]').waitFor();
 assert.equal(await p.locator('[data-book=con-v4]').count(),0);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
