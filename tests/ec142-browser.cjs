'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((q,s)=>{
 const f=path.resolve(root,new URL(q.url,'http://localhost').pathname.slice(1)||'index.html');
 if(!f.startsWith(root+path.sep)){s.writeHead(403).end();return;}
 fs.readFile(f,(e,data)=>s.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html; charset=UTF-8':f.endsWith('.css')?'text/css':'application/javascript'}).end(e?'missing':data));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.AGU_EC142_URL||'http://127.0.0.1:'+server.address().port+'/';
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{for(const width of [320,390,1280]){
 const p=await b.newPage({viewport:{width,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 for(const n of [5,22,23,24,49]){
  await p.goto(new URL('?abrir=lei&norma=CF88&dispositivo=CF88%3Aart'+n+(n===49?'%3AV':'%3Acaput'),base).href);
  await p.getByRole('link',{name:'EC 142/2026: Segurança Pública'}).waitFor();
  assert.equal(await p.getByRole('link',{name:'Ver a alteração neste artigo'}).getAttribute('href'),'ec-142-2026.html#cf-'+n);
  const full=await p.evaluate(()=>['EC142','EC143'].includes(AGU_LEGAL_CORPUS.laws.find(x=>x.id==='CF88').fullCf88Edition));
  if(full){await p.getByText(/A redação desta edição já incorpora a emenda/).waitFor();assert.equal(await p.getByText(/O inciso XXII abaixo é a redação anterior/).count(),0);}
  else if(n===22) await p.getByText(/O inciso XXII abaixo é a redação anterior/).waitFor();
 }
 await p.getByRole('link',{name:'Ver a alteração neste artigo'}).click();
 assert.match(p.url(),/ec-142-2026.html#cf-49$/);
 await p.getByRole('link',{name:'Art. 144-A (Susp)',exact:true}).click();
 await p.locator('#cf-144-a').waitFor();
 assert.match(await p.locator('#cf-144-a').textContent(),/Sistema Único de Segurança Pública/);
 assert.ok(await p.locator('#adct-140 ~ p').filter({hasText:/exercício de 2029/}).count());
 assert.equal(await p.locator('#ec-art6').textContent(),'Art. 6º Esta Emenda Constitucional entra em vigor na data de sua publicação.');
 const dimensions=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
 assert.ok(dimensions.scroll<=dimensions.viewport, JSON.stringify({width,...dimensions}));
 await p.getByRole('link',{name:/Voltar ao leitor/}).click();
 await p.locator('#agu-reader').waitFor();
 assert.deepEqual(errors,[]);
 await p.close();
 console.log('EC142_BROWSER_OK',width);
 }}finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
