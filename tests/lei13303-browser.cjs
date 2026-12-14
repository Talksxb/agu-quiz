'use strict';
const A=require('node:assert/strict'),F=require('node:fs'),C=require('node:crypto'),P=require('node:path'),H=require('node:http'),{chromium}=require('playwright');
const dir=P.resolve(__dirname,'..'),fixture=require('./fixtures/lei13303-projection.json');
const server=H.createServer((req,res)=>{
 const name=new URL(req.url,'http://127.0.0.1').pathname.replace(/^\/+/, '')||'index.html';
 const file=P.resolve(dir,name);
 if(!file.startsWith(dir+P.sep)||!/^[\w./-]+$/.test(name))return res.writeHead(404).end();
 F.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':file.endsWith('.html')?'text/html; charset=UTF-8':file.endsWith('.css')?'text/css':'application/javascript'}).end(data)});
});
(async()=>{
 const published=process.env.AGU_LEI13303_URL;
 if(!published)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=published||'http://127.0.0.1:'+server.address().port+'/';
 if(published){
  const entries={...fixture.assets,...Object.fromEntries(Object.entries(fixture.files).map(([path,details])=>[path,details.after]))};
  for(const [path,hash] of Object.entries(entries)){
   const r=await fetch(new URL(path+'?lei13303='+hash.slice(0,12),base),{cache:'no-store',signal:AbortSignal.timeout(15000)});
   A.equal(r.status,200,path);
   A.equal(C.createHash('sha256').update(require('./tjdft-df004-historico.cjs')(Buffer.from(await r.arrayBuffer()),path)).digest('hex'),hash,path);
  }
  console.log('LEI13303_PAGES_BYTES_OK',Object.keys(entries).length);
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{for(const width of [320,390,430,1280]){
  const c=await b.newContext({viewport:{width,height:width===320?568:850},hasTouch:width<=430,ignoreHTTPSErrors:process.env.AGU_LEI13303_PROXY==='1'});
  try{
   const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
   const key='agu_leitor_juridico_s13_v1',nav=(law,unit)=>base+'?'+new URLSearchParams({abrir:'lei',norma:law,dispositivo:unit,painel:'texto'});
   await p.addInitScript(key=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'CF88:art37',unit:'CF88:art37:caput',mobile:'text',tab:'juris',notes:{'CF88:art37:caput':'nota anterior preservada'}}))},key);
   A.equal((await p.goto(nav('L13303','L13303:art1:caput'))).status(),200);
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13303:art1:caput');
   await p.getByText('Texto integral incorporado',{exact:true}).waitFor();
   A.match(await p.locator('.agu-document .agu-unit.selected').innerText(),/controle estatal|empresa pública/);
   A.equal(await p.getByRole('link',{name:'Abrir texto oficial completo da norma'}).getAttribute('href'),'https://www2.camara.leg.br/legin/fed/lei/2016/lei-13303-30-junho-2016-783296-normaatualizada-pl.html');
   await p.getByRole('button',{name:'Trocar norma'}).click();
   await p.getByRole('button',{name:'Direito Administrativo',exact:true}).click();
   A.match(await p.locator('#agu-law-select option[value=L13303]').textContent(),/Lei das Estatais/);
   const jump=p.locator('form input[name=number]');
   await jump.fill('19-A');await jump.press('Enter');
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13303:art19-A:caput');
   A.match(await p.locator('.agu-document .agu-unit.selected').innerText(),/30%/);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.goto(nav('L13303','L13303:art21:caput'));
   await p.locator('.agu-unit.selected').getByText(/Marcador de veto/).waitFor();
   await p.goto(nav('L13303','L13303:art97:caput'));
   A.match(await p.locator('.agu-document .agu-unit.selected').innerText(),/na data de sua publicação/);
   await p.reload();
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13303:art97:caput');
   A.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).notes['CF88:art37:caput'],key),'nota anterior preservada');
   await p.goto(nav('L13303','L13303:art2:p1'));
   if(width<1101)await p.getByRole('button',{name:'Relacionados',exact:true}).click();
   await p.getByRole('region',{name:'Remissões e edital'}).locator('a').filter({hasText:/173/}).click();
   await p.waitForFunction(()=>window.AGULegal?.peek().unit==='CF88:art173:caput');
   const back=p.getByRole('link',{name:/Voltar à norma de origem/});
   await back.click();
   await p.waitForFunction(()=>window.AGULegal?.peek().unit==='L13303:art2:p1');
   A.deepEqual(err,[]);console.log('LEI13303_BROWSER_OK',width);
  }finally{await c.close()}
 }}finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
