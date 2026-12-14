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
 try{for(const width of [390,1280]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1100}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   const key='agu_leitor_juridico_s13_v1';
   const legacy={article:'CF88:art37',unit:'CF88:art37:X',notes:{'CF88:art37:X':'Nota legado art. 37'},mobile:'text',tab:'juris'};
   await p.addInitScript(({key,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy))},{key,legacy});
   const origin=process.env.AGU_LEI002B_URL||'http://127.0.0.1:'+server.address().port+'/';
   await p.goto(new URL('?abrir=lei&norma=CF88&dispositivo=CF88%3Aart37%3AX',origin).toString());
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),legacy.unit);
   assert.match(await p.locator('.agu-document').textContent(),/outro de qualquer natureza/);
   assert.match(await p.locator('.agu-document').textContent(),/EC 132\/2023, entram em vigor em 2027/);
   const edition=await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='CF88').fullCf88Edition);
   const full=['EC142','EC143'].includes(edition);
   assert.equal(await p.locator('.agu-unit').count(),edition==='EC143'?52:full?50:48);
   assert.equal(await p.locator('.agu-unit').filter({hasText:'Vigência futura.'}).count(),full?2:0);
   const official=await p.locator('.agu-document a[href$="emc138.htm"]').count();
   assert.equal(official,1);
   for(const [n,body] of [[18,'Brasília é a Capital Federal.'],[19,'recusar fé aos documentos públicos'],[22,'proteção e tratamento de dados pessoais'],[41,'três anos de efetivo exercício']]){
    const f=p.getByRole('textbox',{name:'Filtrar artigos deste trecho'});if(!await f.isVisible())await p.locator('#agu-reader .agu-article-list:visible').first().click();
    await f.fill('Art. '+n);
    const row=p.locator('.agu-index-entry[data-search^='+JSON.stringify('art. '+n+' ')+']:visible');
    assert.equal(await row.count(),1,String(n));await row.click();
    assert.equal(await p.evaluate(()=>AGULegal.peek().article),'CF88:art'+n);
    assert.ok((await p.locator('.agu-document').textContent()).includes(body));
   }
   assert.match((await p.evaluate(()=>AGUBackup20.capture())).items[key],/Nota legado art. 37/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   assert.deepEqual(errors,[]);await p.close();console.log('LEI002B_BROWSER_OK',width);
 }}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
