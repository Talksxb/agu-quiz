'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),base=process.env.AGU_TEST_URL;
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,new URL(req.url,'http://localhost').pathname.slice(1)||'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':file.endsWith('.html')?'text/html; charset=UTF-8':file.endsWith('.css')?'text/css':'application/javascript'});res.end(e?'missing':b)});
});
(async()=>{
 if(!base)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url=(base||'http://127.0.0.1:'+server.address().port+'/').replace(/\/?$/,'/');
 const b=await chromium.launch({args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{for(const width of [320,390,430,1280]){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1100,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'}), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const key='agu_leitor_juridico_s13_v1', unit='L8112:art116:caput',note='Nota legada sintética';
  await p.addInitScript(({key,unit,note})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'L8112:art116',unit,notes:{[unit]:note},mobile:'text'}))},{key,unit,note});
  const route=(id,n)=>url+'?abrir=lei&norma='+id+'&dispositivo='+encodeURIComponent(id+':art'+n+':caput')+'&painel=texto';
  for(const [id,n,art,pattern] of [['L13848','22',55,/ouvidor/i],['L12846','5',31,/atos lesivos/i],['L13019','35',100,/parecer jurídico/i]]){
   await p.goto(route(id,n));await p.locator('#agu-reader[data-law="'+id+'"]').waitFor();
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),id+':art'+n+':caput');
   assert.equal(await p.evaluate(()=>AGULegal.peek().notes['L8112:art116:caput']),note);
   assert.match(await p.locator('.agu-document').textContent(),pattern);
   await p.getByText('Texto integral incorporado',{exact:true}).waitFor({state:'attached'});
   await p.locator('.agu-document a[href*="normaatualizada"]').first().waitFor();
   if(width<1100)await p.getByRole('button',{name:'Índice',exact:true}).click();
   assert.equal(await p.locator('.agu-index-entry:visible').count(),art);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  }
  if(await p.locator('script[src^="dados/legislacao-au2023-mci.js?"]').count()){
   await p.goto(route('L12965','19'));
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L12965:art19:caput');
   await p.locator('.agu-document').getByText(/ordem judicial específica/i).first().waitFor();
   await p.locator('.agu-document a[href$="MCI_tese.pdf"]').waitFor();
   if(width<1100)await p.getByRole('button',{name:'Índice',exact:true}).click();
   assert.equal(await p.locator('.agu-index-entry:visible').count(),32);
   await p.goto(route('L12965','32'));
   await p.locator('.agu-document').getByText(/60 .* dias de sua publicação oficial/i).waitFor();
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  }
  if(await p.locator('script[src^="dados/legislacao-au2023-4320.js?"]').count()){
  await p.goto(route('L4320','1'));
  assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L4320:art1:caput');
  const law = await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L4320'));
  assert.equal(law.articles.length,116);
  assert.equal(law.articles.flatMap(a=>a.clauses).length,344);
  assert.equal(law.structure.length,35);
  await p.locator('.agu-document').getByText(/Os anexos não foram transcritos/).waitFor();
  await p.locator('.agu-document a[href$="anexo-pl.pdf"]').first().waitFor();
  await p.goto(route('L4320','101'));
  assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L4320:art101:caput');
  await p.locator('.agu-document a[href*="do-16-07-2012-s1.pdf"]').first().waitFor();
  await p.locator('.agu-document a[href*="manual-de-contabilidade-aplicada"]').first().waitFor();
  await p.goto(route('L4320','59'));
  await p.locator('.agu-document').getByText(/não aponta para o art. 67 da Constituição de 1988/).waitFor();
  assert.equal(await p.locator('a[href*="CF88%3Aart67"]').count(),0);
  await p.goto(route('L4320','115'));
  assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L4320:art115:caput');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  }
  await p.goto(route('L13019','35-A'));
  assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13019:art35-A:caput');
  if(await p.locator('script[src^="dados/legislacao-au2023-003.js?"]').count()){
  for(const [id,n,count,units,pattern] of [['L8078','73',131,498,/cadastro/i],['L9613','17-D',28,159,/declarou inconstitucional/]]){
   await p.goto(route(id,n),{waitUntil:'domcontentloaded'});
   await p.locator('#agu-reader[data-law="'+id+'"]').waitFor();
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),id+':art'+n+':caput');
   const law=await p.evaluate(id=>AGU_LEGAL_CORPUS.laws.find(l=>l.id===id),id);
   assert.equal(law.articles.length,count);
   assert.equal(law.articles.flatMap(a=>a.clauses).length,units);
   const doc=p.locator('.agu-document');
   assert.match(await doc.textContent(),pattern);
   await doc.locator('a[href*="normaatualizada"]').first().waitFor();
   if(id==='L9613')await doc.locator('a[href*="754566804"]').waitFor();
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  }
  }
  if(await p.locator('script[src^="dados/legislacao-au2023-004.js?"]').count()){
   for(const [id,num,part,pattern,href] of [
    ['DL5452','577','caput',/reprodução histórica/,/quadroaqueserefereoart577-pe.pdf$/],
    ['DL5452','580','III:tabela',/0,02%/],
    ['DL5452','23','caput',/Revogado segundo a fonte/],
    ['DL5452','791-A','caput',/quinze por cento\) sobre o valor/,/15392680897/],
    ['DL5452','922','caput',/relações de emprego iniciadas depois/],
    ['L8213','25','III',/afastou a exigência de carência/,/numeroProcesso=2110/],
    ['L8213','73-A','caput',/concessão provisória/,/l15371.htm$/],
    ['L8213','73-B','caput',/Vigência futura/],
    ['L8213','142','tabela',/2011 \| 180 meses/],
    ['L8213','156','caput',/Revogam-se/]
   ]){
    const ref=id+':art'+num+':'+part;
    await p.goto(url+'?abrir=lei&norma='+id+'&dispositivo='+encodeURIComponent(ref)+'&painel=texto',{waitUntil:'domcontentloaded'});
    await p.locator('#agu-reader[data-law="'+id+'"]').waitFor();
    assert.equal(await p.evaluate(()=>AGULegal.peek().unit),ref);
    const doc=p.locator('.agu-document');assert.match(await doc.textContent(),pattern);
    if(href)assert.ok((await doc.getByRole('link').evaluateAll(es=>es.map(e=>e.getAttribute('href')))).some(v=>href.test(v)));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   }
   const counts=await p.evaluate(()=>['DL5452','L8213'].map(id=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id===id);return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length]}));
   assert.deepEqual(counts,[[1028,2998,212],[190,829,35]]);
  }
  await p.reload();assert.equal(await p.evaluate(()=>AGULegal.peek().notes['L8112:art116:caput']),note);
  assert.deepEqual(errors,[]);await p.close();console.log('AU2023_LEIS_BROWSER_OK',width);
 }}finally{await b.close();if(!base)server.close();}
})().catch(e=>{console.error(e);if(!base)server.close();process.exitCode=1});
