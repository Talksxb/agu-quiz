'use strict';
const A=require('node:assert/strict'),F=require('node:fs'),P=require('node:path'),H=require('node:http'),{chromium}=require('playwright');
const root=P.resolve(__dirname,'..');
const cc='dados/cc-art206-lei15579.js',lg='livros/recursos/lgpd-adm64b-s07-errata-20261210.md';
const unit='L10406:art206:texto',section='lgpd-adm64b-s07',book='lgpd-adm64b';
const key='agu_leitor_juridico_s13_v1',bookKey='agu_livros_reader_v1';
const oldNotes={[unit]:'Nota sintética no CC.','CF88:art31:p1':'Nota sintética na Constituição.'};
const oldBook={[book]:{page:6,done:[0,5],updated:'2026-12-10T19:55:00.000Z'}};
const MIME={html:'text/html',js:'application/javascript',json:'application/json',css:'text/css',md:'text/plain',svg:'image/svg+xml'};
const server=H.createServer((req,res)=>{
 const f=P.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')||'index.html');
 if(!f.startsWith(root+P.sep)||!MIME[f.split('.').at(-1)])return res.writeHead(404).end();
 F.readFile(f,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':MIME[f.split('.').at(-1)]+';charset=utf-8','Cache-Control':'no-store'}).end(data));
});
let browser;
(async()=>{
 const live=process.env.AGU_ATUAL_LEG_1210_URL;
 if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=live||'http://127.0.0.1:'+server.address().port+'/';
 if(live){
  A.equal(live,'https://talksxb.github.io/agu-quiz/');
  for(let i=0;i<12;i++){
   try{
    for(const f of ['index.html','livros-agu.html',cc,lg,'livros/lgpd-adm64b.json']){
     const r=await fetch(base+f+'?atual-leg1210='+i,{cache:'no-store',signal:AbortSignal.timeout(15000)});
     A.equal(r.status,200,f);A.deepEqual(Buffer.from(await r.arrayBuffer()),F.readFileSync(P.join(root,f)),f+' bytes no Pages');
    }
    console.log('ATUAL_LEG_1210_PAGES_BYTES_OK 5');break;
   }catch(e){if(i===11)throw e;await new Promise(r=>setTimeout(r,3000))}
  }
 }
 browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 const fullErrata=F.readFileSync(P.join(root,lg),'utf8').trim();
 for(const width of [320,390,430,1280]){
  const p=await browser.newPage({viewport:{width,height:840},hasTouch:width<500}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));try{
   await p.addInitScript(({key,bookKey,unit,oldNotes,oldBook})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'L10406:art206',unit,tab:'juris',mobile:'text',notes:oldNotes}));
    if(!localStorage.getItem(bookKey))localStorage.setItem(bookKey,JSON.stringify(oldBook));
   },{key,bookKey,unit,oldNotes,oldBook});
   const legal=base+'?'+new URLSearchParams({abrir:'lei',norma:'L10406',painel:'texto',dispositivo:unit});
   A.equal((await p.goto(legal)).status(),200);await p.locator('#agu-reader .agu-document .agu-unit.selected').waitFor();
   A.match(await p.locator('#agu-reader .agu-document').innerText(),/§ 6º Em 20 \(vinte\) anos/);
   A.match(await p.locator('#agu-reader .agu-document').innerText(),/§ 3º Em três anos/);
   A.equal(await p.locator('.agu-document a[href$="l15579.htm"]').count(),1);
   A.equal(await p.evaluate(()=>AGULegal.peek().unit),unit);
   A.deepEqual(await p.evaluate(()=>AGULegal.peek().notes),oldNotes);
   await p.reload();A.deepEqual(await p.evaluate(()=>AGULegal.peek().notes),oldNotes);
   const read=base+'livros-agu.html?livro='+book+'&secao='+section;
   A.equal((await p.goto(read)).status(),200);
   await p.locator('#book[data-chapter-id="lgpd-adm64b"]').waitFor();
   A.ok((await p.locator('#read-full').innerText()).replace(/\s+/g,' ').includes(fullErrata));
   A.doesNotMatch(await p.locator('#read-full').innerText(),/O Decreto 10\.046\/2019 disciplina compartilhamento/);
   A.match(await p.locator('#read-full').innerText(),/ADI 6649 e ADPF 695/);
   const source='https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13201.htm';
   const fullLink=p.locator('#read-full a[href="'+source+'"]');
   A.equal(await fullLink.count(),1);
   A.equal(await fullLink.locator('xpath=ancestor::section[1]').getAttribute('id'),section);
   A.match(await fullLink.locator('xpath=../preceding-sibling::*[1]').textContent(),/Atualização de 10\/12\/2026: o Decreto 13\.201\/2026/);

   await p.reload();await p.locator('#book[data-chapter-id="lgpd-adm64b"]').waitFor();
   await p.locator('#mode').selectOption('guided');
   A.ok((await p.locator('#guided-full').textContent()).replace(/\s+/g,' ').includes(fullErrata));
   const guidedLink=p.locator('#guided-full a[href="'+source+'"]');
   A.equal(await guidedLink.count(),1);
   await p.locator('details').filter({has:p.locator('#guided-full')}).locator('summary').click();
   A.ok(await guidedLink.isVisible());

   A.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),bookKey),oldBook);
   A.equal(await p.locator('#page').inputValue(),'6');
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));A.deepEqual(errors,[]);
   if(width===390&&!live){
    await p.route('**/'+lg,r=>r.fulfill({status:200,body:fullErrata+' adulterada'}));
    await p.reload();
    await p.getByText('Não foi possível verificar a atualização do capítulo de LGPD.',{exact:true}).waitFor();
    A.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),bookKey),oldBook);
    A.equal(await p.locator('#book[data-chapter-id="lgpd-adm64b"]').count(),0);
   }
   console.log('ATUAL_LEG_1210_BROWSER_OK',width,live?'Pages':'local');
  }finally{await p.close()}
 }
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
