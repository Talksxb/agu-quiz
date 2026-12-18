'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const dir=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const f=path.resolve(dir,url.pathname==='/'?'index.html':url.pathname.slice(1));
 if(!f.startsWith(dir+path.sep)){res.writeHead(403);return res.end();}
 fs.readFile(f,(e,x)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html; charset=UTF-8':f.endsWith('.css')?'text/css':'application/javascript'});res.end(e?'missing':x);});
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});try{
 const root=process.env.AGU_OFICIAL02_URL||'http://127.0.0.1:'+server.address().port+'/';
 for(const width of [390,1280]){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<500}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const key='agu_leitor_juridico_s13_v1';
  await p.addInitScript(key=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'CF88:art37',unit:'CF88:art37:caput',mobile:'text',tab:'juris',notes:{'CF88:art37:caput':'nota preexistente'}}))},key);
  for(const [law,n,text,min] of [['L13874','3',/pessoa, natural ou jurídica/i,3],['L13140','32',/câmaras de prevenção e resolução administrativa/i,3],['L9028','26',/Revogam-se/i,1],['L12527','8-A',/serviço social autônomo/i,1]]){
   const u=new URL(root);u.search=new URLSearchParams({abrir:'lei',norma:law,dispositivo:law+':art'+n+':texto'});
   A.equal((await p.goto(u.href)).status(),200);
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),law+':art'+n+':texto');
   await p.getByText('Texto da fonte oficial importado em bloco.',{exact:true}).waitFor();
   A.match(await p.locator('.agu-unit.selected').textContent(),text);
   const articulated=law==='L13140'&&await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13140').contentCoverage==='articulated');
   const l13874=law==='L13874'&&await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13874').contentCoverage==='articulated');
   if(l13874){
    A.equal(await p.locator('.agu-unit.selected > p').count(),1,'O link legado abre o caput');
    u.searchParams.set('dispositivo','L13874:art3:II:b');
    A.equal((await p.goto(u.href)).status(),200);
    A.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13874:art3:II:b');
    A.match(await p.locator('.agu-unit.selected').textContent(),/regulamento condominial/);
   }else if(articulated){
    A.equal(await p.locator('.agu-unit.selected > p').count(),1,'O link legado abre o caput sem agregar outros dispositivos');
    const devices=[['I',/dirimir conflitos/],['II',/avaliar a admissibilidade/],['III',/termo de ajustamento/],['p1',/regulamento de cada ente/],['p2',/é facultativa/],['p3',/título executivo extrajudicial/],['p4',/autorização do Poder Legislativo/],['p5',/equilíbrio econômico-financeiro/]];
    A.deepEqual(await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13140').articles.find(x=>x.id==='L13140:art32').clauses.map(x=>x.id)),['texto',...devices.map(x=>x[0])].map(x=>'L13140:art32:'+x));
    for(const [suffix,expected] of devices){
     const target='L13140:art32:'+suffix;
     u.searchParams.set('dispositivo',target);
     A.equal((await p.goto(u.href)).status(),200);
     A.equal(await p.evaluate(()=>AGULegal.peek().unit),target);
     A.match(await p.locator('.agu-unit.selected').textContent(),expected);
     A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
   }else{
    A.ok(await p.locator('.agu-unit.selected > p').count()>=min,law+': blocos de texto do art. '+n);
   }
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  const c=new URL(root);c.search=new URLSearchParams({abrir:'lei',norma:'L13105',dispositivo:'L13105:art183:texto'});await p.goto(c.href);
  await p.getByText('Texto de referência, ainda sem cotejo integral:',{exact:true}).waitFor();
  A.equal(await p.evaluate(()=>AGULegal.peek().unit),'L13105:art183:texto');
  A.match((await p.evaluate(()=>AGUBackup20.capture())).items[key],/nota preexistente/);
  const u=new URL(root); u.search=new URLSearchParams({abrir:'lei',norma:'L9028',dispositivo:'L9028:art26:texto'});await p.goto(u.href);
  await p.getByText(/Os Anexos I a V/).waitFor(); A.deepEqual(errors,[]);await p.close();console.log('OFICIAL02_BROWSER_OK',width);
 }
}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
