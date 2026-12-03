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
   const legacy={article:'L10406:art389',unit:'L10406:art389:texto',notes:{'L10406:art389:texto':'Nota legado CC'},mobile:'text',tab:'juris'};
   await p.addInitScript(({key,legacy})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(legacy))},{key,legacy});
   const origin=process.env.AGU_LEI003_URL||'http://127.0.0.1:'+server.address().port+'/';
   await p.goto(new URL('?abrir=lei&norma=L10406&dispositivo=L10406%3Aart389%3Atexto',origin).toString());
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),legacy.unit);
   const doc=p.locator('.agu-document');
   assert.equal(await doc.locator('[data-article-cotejo=selected]').count(),1);
   assert.match(await doc.textContent(),/03\/12\/2026|2026-12-03/);
   assert.match(await doc.textContent(),/Não cumprida a obrigação/);
   await p.evaluate(()=>AGULegal.article('L10406:art408'));
   assert.equal(await doc.locator('[data-article-cotejo=selected]').count(),0);
   assert.match(await doc.textContent(),/espelho público/);
   await p.evaluate(()=>AGULegal.article('L13105:art535'));
   assert.equal(await doc.locator('[data-article-cotejo=selected]').count(),1);
   const content=await doc.textContent();
   assert.match(content,/AR 2[. ]?876/);
   assert.match(content,/5[.]492 e 5[.]737/);
   assert.match(content,/5[.]534/);
   assert.match(content,/ex nunc/);
   assert.match(content,/na agência de banco oficial/);
   assert.ok(content.indexOf('AR 2')<content.indexOf('A Fazenda Pública será intimada'),'ressalva antes da cláusula');
   await p.evaluate(()=>AGULegal.article('L13105:art300'));
   assert.equal(await doc.locator('[data-article-cotejo=selected]').count(),0);
   assert.match(await doc.textContent(),/espelho público/);
   assert.match((await p.evaluate(()=>AGUBackup20.capture())).items[key],/Nota legado CC/);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
   assert.deepEqual(errors,[]);await p.close();console.log('LEI003_BROWSER_OK',width);
 }}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
