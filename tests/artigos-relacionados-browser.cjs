'use strict';
const {chromium}=require('playwright'), A=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((q,s)=>{
 const f=path.resolve(root,new URL(q.url,'http://localhost').pathname.slice(1)||'index.html');
 if(!f.startsWith(root+path.sep)){s.writeHead(403).end();return;}
 fs.readFile(f,(e,data)=>s.writeHead(e?404:200,{'Content-Type':f.endsWith('.html')?'text/html; charset=UTF-8':f.endsWith('.css')?'text/css':'application/javascript'}).end(e?'missing':data));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.AGU_REFS_URL||'http://127.0.0.1:'+server.address().port+'/';
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{for(const width of [320,390,1280]){
  const p=await b.newPage({viewport:{width,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const open=async(law,unit)=>p.goto(new URL('?'+new URLSearchParams({abrir:'lei',norma:law,dispositivo:unit,painel:'texto'}),base).href);
  const panel=()=>p.locator('.agu-article-refs');
  const reveal=async()=>{if(width<1100)await p.getByRole('button',{name:'Relacionados',exact:true}).click();await p.getByRole('heading',{name:'Artigos relacionados',exact:true}).waitFor()};
  const target=async(id,heading)=>{
   await p.locator('.agu-document h2').getByText(heading,{exact:true}).waitFor();
   A.equal(new URL(p.url()).searchParams.get('dispositivo'),id);
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),id);
   A.equal(await p.locator('#agu-reader').getAttribute('data-mobile'),'text');
   await p.locator('.agu-unit.selected').waitFor();
  };
  await open('L9028','L9028:art22:texto');
  await reveal();
  const cf=panel().getByRole('link',{name:'Constituição Federal · Art. 131',exact:true});
  await cf.focus();await cf.press('Enter');
  await target('CF88:art131:caput','Art. 131');
  await reveal(); A.equal(await panel().getByRole('link').count(),4);
  await p.getByRole('button',{name:'Estudo integrado',exact:true}).click();
  await panel().getByRole('link',{name:/LC 73\/1993.*Art\. 1/}).waitFor();
  await panel().getByRole('link',{name:/Lei 9\.028\/1995.*Art\. 21/}).click();
  await target('L9028:art21:texto','Art. 21');
  await reveal();
  await panel().getByRole('link',{name:/Lei 9\.028\/1995.*Art\. 22/}).click();
  await target('L9028:art22:texto','Art. 22');
  await p.goBack();await p.locator('#agu-reader').waitFor();
  A.equal(new URL(p.url()).searchParams.get('dispositivo'),'L9028:art21:texto');
  await open('LC73','LC73:art1:caput');await reveal();
  await panel().getByRole('link',{name:/Lei 9\.028\/1995.*Art\. 22/}).waitFor();
  const dimensions=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));
  A.ok(dimensions.scroll<=dimensions.width,JSON.stringify(dimensions));
  await open('L9028','L9028:art20:texto');
  A.equal(await panel().count(),0);
  A.deepEqual(errors,[]);
  await p.close();
  console.log('ARTIGOS_RELACIONADOS_BROWSER_OK',width);
 }}finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
