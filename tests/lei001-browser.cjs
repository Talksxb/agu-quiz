'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html',file=path.resolve(root,name);
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'Content-Type':file.endsWith('.html')?'text/html; charset=UTF-8':file.endsWith('.css')?'text/css':'application/javascript'});res.end(e?'missing':b)})
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{
  for(const width of [320,390,768,1024,1280]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1100}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const key='agu_leitor_juridico_s13_v1';
   const legacy={article:'L9784:art13',unit:'L9784:art13:II',notes:{'L9784:art13:II':'Nota de teste legado'},mobile:'text',tab:'juris'};
   await p.addInitScript(({key,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy))},{key,legacy});
   await p.goto('http://127.0.0.1:'+server.address().port+'/?abrir=lei');
   const cf=await p.evaluate(()=>{const x=AGU_LEGAL_CORPUS.laws.find(n=>n.id==='CF88');return {edition:x.fullCf88Edition||null,articles:x.articles.length,units:x.articles.reduce((s,a)=>s+a.clauses.length,0)};});
   const ec143=await p.locator('script[src^="dados/legislacao-cf88-ec143.js?"]').count();
  assert.deepEqual(cf,ec143?{edition:'EC143',articles:434,units:3605}:cf.edition==='EC142'?{edition:'EC142',articles:428,units:3497}:{edition:null,articles:47,units:523});
   const extra=await p.locator('script[src^="dados/legislacao-estatais-13303.js?"]').count();
   const l9469=await p.locator('script[src^="dados/legislacao-lei9469-integral.js?"]').count();
   const l8112=await p.locator('script[src^="dados/legislacao-lei8112-integral.js?"]').count();
   if(l8112)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L8112').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[263,868]);
   const au23=await p.locator('script[src^="dados/legislacao-au2023-001.js?"]').count();
   if(au23)assert.deepEqual(await p.evaluate(()=>['L13848','L12846','L13019'].map(id=>AGU_LEGAL_CORPUS.laws.find(x=>x.id===id).articles.length)),[55,31,100]);
   const mci=await p.locator('script[src^="dados/legislacao-au2023-mci.js?"]').count();
   assert.ok(mci===0||mci===1);
   if(mci)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L12965').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[32,141]);
   const l4320=await p.locator('script[src^="dados/legislacao-au2023-4320.js?"]').count();
   assert.ok(l4320===0||l4320===1);
   const lot03=await p.locator('script[src^="dados/legislacao-au2023-003.js?"]').count();
   assert.ok(lot03===0||lot03===1);
   const lot04=await p.locator('script[src^="dados/legislacao-au2023-004.js?"]').count();
   assert.ok(lot04===0||lot04===1);
   const ctn=await p.locator('script[src^="dados/legislacao-ctn-integral.js?"]').count();
   assert.ok(ctn===0||ctn===1);
   if(ctn)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L5172');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[245,813,86]);
   const l13709=await p.locator('script[src^="dados/legislacao-l13709-integral.js?"]').count();
   assert.ok(l13709===0||l13709===1);
   if(l13709)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13709');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[81,460,25]);
   const l13874=await p.locator('script[src^="dados/legislacao-l13874-integral.js?"]').count();
   assert.ok(l13874===0||l13874===1);
   if(l13874)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13874');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[21,174,5]);
   const l12527=await p.locator('script[src^="dados/legislacao-l12527-integral.js?"]').count();
   assert.ok(l12527===0||l12527===1);
   if(l12527)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L12527');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[49,246,13]);
   const l13140=await p.locator('script[src^="dados/legislacao-l13140-integral.js?"]').count();
   assert.ok(l13140===0||l13140===1);
   if(l13140)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13140');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[48,129,15]);
   const l9028=await p.locator('script[src^="dados/legislacao-l9028-integral.js?"]').count();
   assert.ok(l9028===0||l9028===1);
   if(l9028)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L9028');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length];}),[37,105]);
   const cp=await p.locator('script[src^="dados/legislacao-cp-integral.js?"]').count();
   assert.ok(cp===0||cp===1);
   if(cp)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='DL2848');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[434,1699,88]);
   if(lot04)assert.deepEqual(await p.evaluate(()=>['DL5452','L8213'].map(id=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id===id);return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];})),[[1028,2998,212],[190,829,35]]);

   if(lot03)assert.deepEqual(await p.evaluate(()=>['L8078','L9613'].map(id=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id===id).articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];})),[[131,498],[28,159]]);
   if(l4320)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L4320').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[116,344]);
   assert.deepEqual(await p.evaluate(()=>AGULegal.stats()),{laws:19+extra+3*au23+mci+l4320+2*lot03+2*lot04,articles:3992+cf.articles-47+98*extra+14*l9469+254*l8112+186*au23+32*mci+116*l4320+159*lot03+1218*lot04+236*ctn+(434-11)*cp,units:5442+cf.units-523+616*extra+22*l9469+812*l8112+952*au23+141*mci+344*l4320+657*lot03+3827*lot04+786*ctn+(1699-28)*cp+(105-37)*l9028+(129-48)*l13140+(246-49)*l12527+(174-21)*l13874+(460-81)*l13709,relations:61});
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),legacy.unit);
   for(const [matter,id,n,label] of [['Direito Tributário','L5172','108','Art. 108.'],['Direito Administrativo','L8112','116','Art. 116.'],['Direito Processual Civil','L9469','4-A','Art. 4º-A'],['Direito Penal e Processual Penal','DL2848','25','Art. 25']]){
    if(width<1100)await p.locator('#agu-reader .agu-mobile button').first().click();
    const details=p.locator('#agu-law-picker');if(!await details.evaluate(e=>e.open))await details.locator('summary').press('Enter');
    await p.getByRole('button',{name:matter,exact:true}).click();
    await p.locator('#agu-law-select').selectOption(id);
    const articleFilter=p.getByRole('textbox',{name:'Filtrar artigos deste trecho'});
    if(!await articleFilter.isVisible())await p.locator('#agu-reader .agu-article-list:visible').first().click();
    await articleFilter.fill('nunca-encontrar-lei001');
    assert.equal(await p.locator('.agu-index-entry:visible').count(),0);
    if(n==='4-A'){
     await articleFilter.fill('4-Z');
     assert.equal(await p.locator('.agu-index-entry:visible').count(),0);
     for(const query of ['4-A','4º-A','Art. 4-A']){
      await articleFilter.fill(query);
      assert.equal(await p.locator('.agu-index-entry:visible').count(),1,query);
      assert.match(await p.locator('.agu-index-entry:visible').textContent(),/^Art\. 4º-A/);
     }
    }
    if((id==='L8112'&&l8112)||(id==='L5172'&&ctn)){
     await p.getByLabel('Ir diretamente ao artigo').fill(n);
     await p.getByRole('button',{name:'Abrir artigo',exact:true}).click();
     assert.equal(await p.evaluate(()=>AGULegal.peek().article),id+':art'+n);
     if(!await articleFilter.isVisible())await p.locator('#agu-reader .agu-article-list:visible').first().click();
    }
    await articleFilter.fill(label);
    const row=p.locator('.agu-index-entry[data-search^='+JSON.stringify(label.toLowerCase()+' ')+']:visible');
    assert.equal(await row.count(),1,JSON.stringify({width,id,n,label,visible:await p.locator('.agu-index-entry:visible').allTextContents()}));
    await row.click();
    assert.equal(await p.evaluate(()=>AGULegal.peek().article),id+':art'+n);
    assert.equal(await p.locator('#agu-reader').getAttribute('data-law'),id);
    const source=await p.evaluate(id=>AGU_LEGAL_CORPUS.laws.find(x=>x.id===id).source,id);
    assert.match(source,/^https:\/\/www2\.camara\.leg\.br\//);
    assert.ok(await p.locator('.agu-document a[href="'+source+'"]').count()>=1);
    assert.equal(await p.getByText('Norma parcialmente incorporada:',{exact:false}).count(),(id==='L9469'&&l9469)||(id==='L8112'&&l8112)||(id==='L5172'&&ctn)||(id==='DL2848'&&cp)?0:1);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   }
   const pkg=await p.evaluate(()=>AGUBackup20.capture());assert.match(pkg.items[key],/Nota de teste legado/);assert.deepEqual(errors,[]);
   await p.close(); console.log('LEI001_BROWSER_OK',width);
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
