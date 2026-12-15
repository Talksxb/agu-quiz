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
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<1100,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const key='agu_leitor_juridico_s13_v1', note='Nota legada sintética no art. 116';
  await p.addInitScript(({key,note})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'L8112:art116',unit:'L8112:art116:caput',notes:{'L8112:art116:caput':note},mobile:'text',tab:'comentarios'}))},{key,note});
  const route=(n,view='texto')=>url+'?abrir=lei&norma=L8112&dispositivo='+encodeURIComponent('L8112:art'+n+':caput')+'&painel='+view;
  await p.goto(route('116'));assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L8112:art116:caput');
  await p.getByText('Texto integral incorporado',{exact:true}).waitFor({state:width===1280?'visible':'attached'});
  assert.equal(await p.evaluate(()=>AGULegal.peek().notes['L8112:art116:caput']),note);
  if(width<1100)await p.getByRole('button',{name:'Índice',exact:true}).click();
  const index=p.locator('.agu-index-entry:visible');
  assert.equal(await index.count(),49);
  await p.getByText(/de 263; use o número/).waitFor({state:"visible"});
  await p.getByRole('textbox',{name:/Filtrar artigos/}).fill('126-A');
  assert.equal(await index.count(),1);await index.first().click();
  assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L8112:art126-A:caput');
  await p.reload();assert.equal(await p.evaluate(()=>AGULegal.peek().notes['L8112:art116:caput']),note);
  for(const n of ['1','143','215','250','253']){
   await p.goto(route(n));assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'L8112:art'+n+':caput');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  }
  assert.deepEqual(errors,[]);await p.close();console.log('LEI8112_INTEGRAL_BROWSER_OK',width);
 }}finally{await b.close();if(!base)server.close()}
})().catch(e=>{console.error(e);if(!base)server.close();process.exitCode=1});
