/* LEG-01: leitor real, notas e catálogo ampliado somente em fixture sintética. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'tests','artifacts-leg01');
const server=http.createServer((req,res)=>{const f=path.resolve(ROOT,decodeURIComponent((req.url||'/').split('?')[0]).replace(/^[/\\]+/,'')||'index.html');if(!f.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end()}fs.readFile(f,(e,b)=>{res.writeHead(e?404:200,{'content-type':f.endsWith('.css')?'text/css;charset=utf-8':f.endsWith('.html')?'text/html;charset=utf-8':'application/javascript;charset=utf-8'});res.end(e?'missing':b)})});
let browser;
async function main(){
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});const origin='http://127.0.0.1:'+server.address().port+'/',results=[];
 for(const width of [320,360,390,430,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin);
  await p.evaluate(()=>{setView('legal');AGULegal.unit('L9784:art13:II');AGULegal.tab('comentarios')});
  await p.locator('#agu-legal-note').fill('Anotação sintética LEG01: preservar o inciso II.');await p.locator('#agu-save-note').press('Enter');
  const before=await p.evaluate(()=>localStorage.getItem('agu_leitor_juridico_s13_v1'));
  await p.reload();await p.evaluate(()=>setView('legal'));
  assert.equal(await p.evaluate(()=>localStorage.getItem('agu_leitor_juridico_s13_v1')),before,'recarregar não reescreve notas '+width);
  assert.equal(await p.locator('#agu-legal-note').inputValue(),'Anotação sintética LEG01: preservar o inciso II.');
  if(width<=850)await p.getByRole('button',{name:'Texto legal',exact:true}).click();
  assert.ok((await p.locator('.agu-document').innerText()).includes('Texto integral incorporado'));
  assert.equal(await p.getByRole('link',{name:'Abrir texto oficial completo da norma',exact:true}).count(),1);
  const cf=await p.evaluate(()=>{const x=AGU_LEGAL_CORPUS.laws.find(n=>n.id==='CF88');return {edition:x.fullCf88Edition||null,articles:x.articles.length,units:x.articles.reduce((s,a)=>s+a.clauses.length,0)};});
  const ec143=await p.locator('script[src^="dados/legislacao-cf88-ec143.js?"]').count();
  assert.deepEqual(cf,ec143?{edition:'EC143',articles:434,units:3605}:cf.edition==='EC142'?{edition:'EC142',articles:428,units:3497}:{edition:null,articles:47,units:523});
  const extra=await p.locator('script[src^="dados/legislacao-estatais-13303.js?"]').count();
   const l9469=await p.locator('script[src^="dados/legislacao-lei9469-integral.js?"]').count();
   const l8112=await p.locator('script[src^="dados/legislacao-lei8112-integral.js?"]').count();
   if(l8112)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L8112').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[263,868]);
   const au23=await p.locator('script[src^="dados/legislacao-au2023-001.js?"]').count();
   if(au23)assert.deepEqual(await p.evaluate(()=>['L13848','L12846','L13019'].map(id=>AGU_LEGAL_CORPUS.laws.find(x=>x.id===id).articles.length)),[55,31,100]);
   const mci=await p.locator('script[src^="dados/legislacao-au2023-mci.js?"]').count();
   assert.ok(mci===0||mci===1);
   if(mci)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L12965').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[32,141]);
   const l4320=await p.locator('script[src^="dados/legislacao-au2023-4320.js?"]').count();
   assert.ok(l4320===0||l4320===1);
   const lot03=await p.locator('script[src^="dados/legislacao-au2023-003.js?"]').count();
   assert.ok(lot03===0||lot03===1);
   const lot04=await p.locator('script[src^="dados/legislacao-au2023-004.js?"]').count();
   assert.ok(lot04===0||lot04===1);
   const ctn=await p.locator('script[src^="dados/legislacao-ctn-integral.js?"]').count();
   assert.ok(ctn===0||ctn===1);
   if(ctn)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L5172');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[245,813,86]);
   const l13709=await p.locator('script[src^="dados/legislacao-l13709-integral.js?"]').count();
   assert.ok(l13709===0||l13709===1);
   if(l13709)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13709');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[81,460,25]);
   const l13874=await p.locator('script[src^="dados/legislacao-l13874-integral.js?"]').count();
   assert.ok(l13874===0||l13874===1);
   if(l13874)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13874');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[21,174,5]);
   const l12527=await p.locator('script[src^="dados/legislacao-l12527-integral.js?"]').count();
   assert.ok(l12527===0||l12527===1);
   if(l12527)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L12527');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[49,246,13]);
   const l13140=await p.locator('script[src^="dados/legislacao-l13140-integral.js?"]').count();
   assert.ok(l13140===0||l13140===1);
   if(l13140)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13140');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[48,129,15]);
   const l9028=await p.locator('script[src^="dados/legislacao-l9028-integral.js?"]').count();
   assert.ok(l9028===0||l9028===1);
   if(l9028)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L9028');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length];}),[37,105]);
   const cp=await p.locator('script[src^="dados/legislacao-cp-integral.js?"]').count();
   assert.ok(cp===0||cp===1);
   if(cp)assert.deepEqual(await p.evaluate(()=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='DL2848');return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];}),[434,1699,88]);
   if(lot04)assert.deepEqual(await p.evaluate(()=>['DL5452','L8213'].map(id=>{const l=AGU_LEGAL_CORPUS.laws.find(x=>x.id===id);return [l.articles.length,l.articles.flatMap(a=>a.clauses).length,l.structure.length];})),[[1028,2998,212],[190,829,35]]);

   if(lot03)assert.deepEqual(await p.evaluate(()=>['L8078','L9613'].map(id=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id===id).articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];})),[[131,498],[28,159]]);
   if(l4320)assert.deepEqual(await p.evaluate(()=>{const a=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='L4320').articles;return [a.length,a.reduce((n,x)=>n+x.clauses.length,0)];}),[116,344]);
   assert.deepEqual(await p.evaluate(()=>AGULegal.stats()),{laws:19+extra+3*au23+mci+l4320+2*lot03+2*lot04,articles:3992+cf.articles-47+98*extra+14*l9469+254*l8112+186*au23+32*mci+116*l4320+159*lot03+1218*lot04+236*ctn+(434-11)*cp,units:5442+cf.units-523+616*extra+22*l9469+812*l8112+952*au23+141*mci+344*l4320+657*lot03+3827*lot04+786*ctn+(1699-28)*cp+(105-37)*l9028+(129-48)*l13140+(246-49)*l12527+(174-21)*l13874+(460-81)*l13709,relations:61});
  assert.deepEqual(await p.evaluate(()=>({oldLaws:AGU_LEGAL_CORPUS.laws.slice(0,6).length,oldArticles:AGU_LEGAL_CORPUS.laws.slice(0,6).reduce((n,l)=>n+l.articles.length,0)})),{oldLaws:6,oldArticles:335+cf.articles-47});
  // FECHA-013: perfil descartável, ID exato e retorno à sessão real; nenhuma escrita em dados pessoais.
  if(width===390||width===1280){
   await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('CON');await p.locator('#agu-curricular-topic').selectOption('CON-09');
   const link=p.locator('#agu-curricular-resources a[href*="dispositivo=CF88%3Aart60%3Ap1"]');assert.equal(await link.count(),1);await link.press('Enter');await p.locator('#agu-reader').waitFor();
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'CF88:art60:p1');
   const session=await p.evaluate(()=>{const note=AGUCaderno.create({deviceId:'CF88:art60:p1',title:'Ensaio constitucional',content:'Limites circunstanciais à reforma.',type:'distincao',stage:'sistematizacao',sources:[AGU_CON_V1_LEGAL.data.source]});if(note.topic!=='CON-09'||!AGUCaderno.valid(note))throw Error('Caderno constitucional');const s=AGUStudy.start(note.deviceId);if(!s||AGUStudy.syncNotes()!==1||!AGUStudy.stage('caderno'))throw Error('Sessão constitucional');return {id:s.id,note:note.id};});
   await p.evaluate(()=>{AGULegal.tab('estudo');setView('planner')});assert.equal(await p.evaluate(()=>AGUHome.next().sessionId),session.id);await p.reload();await p.evaluate(()=>AGUHome.continueStudy());
   assert.equal(await p.evaluate(()=>AGUStudy.active().id),session.id);assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'CF88:art60:p1');assert.equal(await p.evaluate(()=>AGUStudy.active().stage),'caderno');
   const backup=await p.evaluate(()=>AGUBackup20.capture());const fresh=await browser.newContext({viewport:{width,height:850}});const q=await fresh.newPage();await q.goto(origin);await q.evaluate(b=>AGUBackup20.importMissing(b),backup);await q.reload();assert.equal(await q.evaluate(()=>AGUStudy.peek().sessions[0].id),session.id);assert.equal(await q.evaluate(id=>AGUCaderno.peek().records.find(n=>n.id===id)?.topic,session.note),'CON-09');await fresh.close();results.push({width,constitutionalSession:true,notebook:true,resume:true,backup:true});
  }
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.deepEqual(errors,[]);results.push({width,legacyNotes:true,integralLabel:true});await ctx.close();
 }
 // Segundo corpus só intercepta uma resposta no contexto descartável, sem alterar o repo.
 const e={};e.window=e;vm.runInNewContext(fs.readFileSync(path.join(ROOT,'dados/legislacao-s13.js'),'utf8'),e);
 e.AGU_LEGAL_CORPUS.laws[1].articles.push({id:'L9784:artTEST',label:'Artigo sintético — não é legislação',topic:null,contentKind:'isolated_article',structurePath:['L9784:chapterVI'],textVerification:{status:'pending'},clauses:[{id:'L9784:artTEST:caput',label:'Ensaio',text:'Texto exclusivamente sintético.',kind:'caput',parentId:'L9784:artTEST'}]});
 for(const width of [390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:850}}),p=await ctx.newPage();
  await p.route('**/dados/legislacao-s13.js?*',r=>r.fulfill({contentType:'application/javascript',body:'window.AGU_LEGAL_CORPUS='+JSON.stringify(e.AGU_LEGAL_CORPUS)}));
  await p.goto(origin);await p.evaluate(()=>{setView('legal');AGULegal.article('L9784:artTEST');AGULegal.tab('estudo')});
  assert.ok((await p.locator('.agu-related').innerText()).includes('ainda não tem vínculo curricular'));
  assert.equal(await p.evaluate(()=>AGUStudy.peek().sessions.length),0);
  await p.evaluate(()=>AGULegal.tab('comentarios'));await p.locator('#agu-legal-note').fill('Comentário sintético sem vínculo curricular');await p.locator('#agu-save-note').click();
  const stored=await p.evaluate(()=>localStorage.getItem('agu_leitor_juridico_s13_v1'));await p.reload();assert.equal(await p.evaluate(()=>localStorage.getItem('agu_leitor_juridico_s13_v1')),stored);
  results.push({width,syntheticUnmapped:true,noInvalidSession:true});
  if(width===390){await p.evaluate(()=>{setView('legal');AGULegal.mobile('text')});fs.mkdirSync(OUT,{recursive:true});await p.screenshot({path:path.join(OUT,'leitor-sintetico-390.png')})}await ctx.close();
 }
 fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'catalogo-e-notas.json'),JSON.stringify({browser:browser.version(),results},null,2));console.log('LEG01_BROWSER_OK',JSON.stringify({browser:browser.version(),results}));
}
main().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
