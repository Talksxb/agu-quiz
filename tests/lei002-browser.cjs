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
  for(const width of [390,1280]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1100}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const key='agu_leitor_juridico_s13_v1';
   const legacy={article:'CF88:art5',unit:'CF88:art5:LXXII:b',notes:{'CF88:art5:LXXII:b':'Nota legado CF88'},mobile:'text',tab:'juris'};
   await p.addInitScript(({key,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy))},{key,legacy});
   await p.goto('http://127.0.0.1:'+server.address().port+'/?abrir=lei&norma=CF88&dispositivo=CF88%3Aart5%3ALXXII%3Ab');
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),legacy.unit);
   assert.equal(await p.getByText('Inciso LXXIX',{exact:true}).count(),1);
   assert.equal(await p.getByText(/Súmula Vinculante 25 afasta/).count(),1);
   await p.evaluate(()=>AGULegal.article('CF88:art49'));
   const edition=await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='CF88').fullCf88Edition);
   const full=['EC142','EC143'].includes(edition);
   const a49=await p.locator('.agu-document').textContent();
   assert.match(a49,edition==='EC143'?/CF e ADCT · edição Câmara EC 142\/2026 \+ delta do DOU da EC 143\/2026 · referência de 2026-12-13/:full?/CF e ADCT consolidados até a EC 142\/2026 · referência de 2026-12-11/:/referência de 2026-11-12/);
   assert.doesNotMatch(a49,/03\/12\/2026/);
   if(full){assert.match(a49,/competência exclusiva do Congresso Nacional/);assert.equal(await p.locator('.agu-document .agu-unit').count(),21);}
   for(const [n,label,body] of [[1,'Art. 1º','Estado democrático de direito'],[75,'Art. 75','instituições permanentes'],[131,'Art. 131','Advocacia-Geral da União'],[134,'Art. 134','Defensoria Pública é instituição permanente'],[135,'Art. 135','remissão literal do dispositivo às Seções II e III']]){
    const filter=p.getByRole('textbox',{name:'Filtrar artigos deste trecho'});
    if(!await filter.isVisible())await p.locator('#agu-reader .agu-article-list:visible').first().click();
    await filter.fill(label);
    const row=p.locator('.agu-index-entry[data-search^='+JSON.stringify(label.toLowerCase()+' ')+']:visible');
    if(full&&await row.count()===0){const search=p.getByRole('textbox',{name:'Ir diretamente ao artigo'});await search.fill(String(n));await search.press('Enter');}
    else {assert.equal(await row.count(),1,label+' @'+width);await row.click();}
    assert.equal(await p.evaluate(()=>AGULegal.peek().article),'CF88:art'+n);
    assert.ok((await p.locator('.agu-document').textContent()).includes(body));
    assert.match(await p.locator('.agu-document').textContent(),/Artigo cotejado.*03\/12\/2026/);
    if(n===75)assert.ok(await p.locator('.agu-document a[href$="emc139.htm"]').count()>=1);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   }
   assert.match((await p.evaluate(()=>AGUBackup20.capture())).items[key],/Nota legado CF88/);
   assert.deepEqual(errors,[]);
   await p.close();console.log('LEI002_BROWSER_OK',width);
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
