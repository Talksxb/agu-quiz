'use strict';
const A=require('node:assert/strict'),path=require('node:path'),http=require('node:http'),fs=require('node:fs'),{chromium}=require('playwright'),axe=require('axe-core');
const root=path.resolve(__dirname,'..'),types={html:'text/html;charset=UTF-8',js:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=http.createServer((q,s)=>{try{
 const n=decodeURIComponent(new URL(q.url,'http://localhost').pathname).replace(/^\//,'')||'index.html';
 if(n.split('/').some(x=>x==='..'||x.startsWith('.')))return s.writeHead(404).end();
 const rootFile=path.join(root,n),t=types[path.extname(n).slice(1)]||'application/octet-stream';
 s.writeHead(200,{'Content-Type':t,'Cache-Control':'no-store'}).end(fs.readFileSync(rootFile));
}catch{if(!s.headersSent)s.writeHead(404);s.end();}});
const K='agu_livros_reader_v1', earlier={'adm-53':{page:2,done:[0],updated:'2026-12-09T15:00:00Z'},'pc-volume-3':{page:2,done:[0,1],updated:'2026-12-09T15:00:00Z',sectionId:'pc-volume-3-pc-22',methodEdition:'0.4'}};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.AGU_PC22_URL||'http://127.0.0.1:'+server.address().port+'/';
 if(process.env.AGU_PC22_URL){
  A.equal(base,'https://talksxb.github.io/agu-quiz/');
  const names=['livros/pc-volume-3.json','livros/metodo/pc-volume-3.json','livros/erratas/pc-volume-3-pc22-mapa.json'];
  let err;
  for(let i=0;i<16;i++){try{
   const checks=await Promise.all(names.map(async file=>{
    const r=await fetch(new URL(file+'?pc22='+Date.now(),base),{signal:AbortSignal.timeout(12000),cache:'no-store'});
    A.equal(r.status,200,file);A.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync(path.join(root,file)));
   }));err=undefined;break;
  }catch(e){err=e;await new Promise(r=>setTimeout(r,2500));}}
  if(err)throw err;
  console.log('PC22_PAGES_BYTES_OK',names.length);
 }
 const b=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  for(const w of [320,390,430,1280]){
   const c=await b.newContext({viewport:{width:w,height:830},isMobile:w<600,hasTouch:w<600,reducedMotion:'reduce'}),p=await c.newPage(),errs=[],ans=[];
   try{
    p.on('pageerror',e=>errs.push(e.message));p.on('request',e=>{if(e.url().includes('/livros/respostas/pc-volume-3'))ans.push(e.url())});
    await p.addInitScript(({k,data})=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(data))},{k:K,data:earlier});
    await p.goto(base+'livros-agu.html?livro=pc-volume-3&secao=pc-volume-3-pc-22');
    const section=p.locator('#read-full #pc-volume-3-pc-22');
    await section.waitFor();
    const label=section.getByText('Mapa de decisão · quando requisitar e por qual via?',{exact:true});await label.waitFor();
    const list=label.locator('xpath=ancestor::p[1]/following-sibling::ul[1]');
    A.equal(await list.locator(':scope >li').count(),4);
    A.deepEqual(await list.locator(':scope >li > strong:first-child').evaluateAll(xs=>xs.map(x=>x.textContent.split(' ').slice(0,2).join(' '))),['Passo 1.','Passo 2.','Passo 3.','Passo 4.']);
    A.equal(await label.count(),1);A(await section.getByText(/conferência de 2 de dezembro de 2026/).first().isVisible());
    A.equal(await section.getByText(/Piloto de Leitura AGU.*não publicado/).count(),0);
    A.equal(await section.getByRole('link',{name:'p. 120',exact:true}).count(),1);
    const positions=await list.locator(':scope >li').evaluateAll(xs=>xs.map(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,x:e.getBoundingClientRect().left,width:e.getBoundingClientRect().width})));
    A(positions.every((p,i)=>p.width>0&&(!i||p.top>=positions[i-1].bottom-1)));
    await label.scrollIntoViewIfNeeded();
    await p.addScriptTag({content:axe.source});
    const r=await p.evaluate(async()=>{const a=await axe.run('#pc-volume-3-pc-22',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return a.violations.map(x=>x.id);});A.deepEqual(r,[]);
    await p.evaluate(()=>document.documentElement.style.fontSize='200%');A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await p.selectOption('#mode','guided');
    await p.locator('#read-guided summary').filter({hasText:'Consultar todo o trecho durante a leitura'}).click();
    const guided=p.locator('#guided-full').getByText('Mapa de decisão · quando requisitar e por qual via?',{exact:true});await guided.waitFor();
    A.equal(await guided.locator('xpath=ancestor::p[1]/following-sibling::ul[1]/li').count(),4);
    const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
    A.deepEqual(saved['adm-53'],earlier['adm-53']);A.deepEqual(saved['pc-volume-3'].done,earlier['pc-volume-3'].done);
    A.equal(saved['pc-volume-3'].methodEdition,'0.4');A.deepEqual(ans,[]);A.deepEqual(errs,[]);
    console.log('PC22_PREVIA_FLUXO_OK',w,'4 passos, Integral/Guiada, 200%, histórico preservado');
   }finally{await c.close();}
  }
 }finally{await b.close();server.close();}
})().catch(e=>{server.close();console.error(e);process.exitCode=1;});
