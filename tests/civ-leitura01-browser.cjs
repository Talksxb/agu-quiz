'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const chromium=require('playwright').chromium;
const BASE=path.resolve(__dirname,'..'),files={},editorial=require('../livros/metodo/civ-volume-3.json');
const seen=[],civ04=require('./fixtures/civ-formacao04-projection.json'),civ04Undo=require('./civ-formacao04-historico.cjs');
const civ04Active=fs.readFileSync(path.join(BASE,'index.html'),'utf8').includes(civ04.asset);
const civ04Data=civ04Active?JSON.parse(civ04Undo(fs.readFileSync(path.join(BASE,'livros/metodo/civ-volume-3.json'),'utf8'),'livros/metodo/civ-volume-3.json')):editorial;
const payment=require('./fixtures/civ-pag03-projection.json'),vm=require('node:vm');
const scope={window:{}};vm.runInNewContext(fs.readFileSync(path.join(BASE,'dados/flashcards-civ-pag03.js'),'utf8'),scope);
const paymentCards=Array.from(scope.window.AGU_CIV_PAG03_CARDS);
const byId=new Map(paymentCards.map(x=>[x.id,x]));
const expectedTotal=require('./amb-piloto-001-counts.cjs').expected.cards;
const third='fc-civ-pag-001-01';
const css={'html':'text/html','js':'text/javascript','json':'application/json','css':'text/css','svg':'image/svg+xml','md':'text/plain','pdf':'application/pdf'};
function serve(req,res){
 const name=decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/,'')||'index.html';
 if(name.split('/').some(x=>x==='..'||x==='.git')){res.writeHead(404);return res.end()}
 let body=files[name];
 if(!body)try{body=fs.readFileSync(path.join(BASE,name))}catch{res.writeHead(404);return res.end()}
 seen.push(name);
 res.writeHead(200,{'content-type':(css[name.split('.').at(-1)]||'application/octet-stream')+'; charset=utf-8','cache-control':'no-store'});
 res.end(body);
}
const R='agu_quiz_revisao_inteligente_v1',L='agu_livros_reader_v1';
const old='fc-civ-001-01',fresh='fc-civ-mora-001-01',other='fc-dh-001-01';
const at='2026-11-20T12:00:00Z',when='2026-12-10';
const existing={schema:'agu-review-v1',created:at,cards:{
 [old]:{seen:1,stage:0,due:when,errors:1,ease:'errei'},
 [other]:{seen:2,stage:1,due:when,errors:0,ease:'lembrei'}
},librarySession:{code:'CIV-18',order:[old,'fc-civ-001-02'],index:0,ratings:{},revealed:false,status:'em_andamento',startedAt:at},attempts:[
 {id:'rv-civ-preexisting',itemId:old,kind:'flashcard',code:'CIV-18',at,rating:'errei',selected:null,correct:null,sourceStatus:'Histórico sintético',due:when,stage:0},
 {id:'rv-dh-preexisting',itemId:other,kind:'flashcard',code:'ENAP-DH-03',at,rating:'lembrei',selected:null,correct:null,sourceStatus:'Histórico sintético',due:when,stage:1}
]};
const bookRecord={'adm-53':{page:2,done:[0],updated:at}};
const url=(base,sec)=>base+'livros-agu.html?livro=civ-volume-3&secao='+encodeURIComponent(sec);
const pageSection={1:editorial.chapterReviewCTAs[1],2:editorial.chapterReviewCTAs[2],3:editorial.chapterReviewCTAs[3]};
const got=page=>page.evaluate(([r,l])=>[JSON.parse(localStorage.getItem(r)),JSON.parse(localStorage.getItem(l))],[R,L]);
async function run(){
 const server=process.env.AGU_CIV_TEST_URL?null:http.createServer(serve);
 if(server)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base=process.env.AGU_CIV_TEST_URL||('http://127.0.0.1:'+server.address().port+'/');
 if(process.env.AGU_CIV_TEST_URL){
  assert.equal(new URL(base).protocol,'https:');assert.equal(new URL(base).hostname,'talksxb.github.io');
  const versions=require('./fixtures/civ-leitura01-projection.json');
  const theme=require('./fixtures/ux-tema-001-projection.json');
  const df=require('./fixtures/tjdft-df001-projection.json'),aa=require('./fixtures/ux-aa01-projection.json');
  const focus=require('./fixtures/ux-figura-foco01.json');
  const correction=require('./fixtures/ux-correcao01-projection.json');
  const unify=require('./fixtures/ux-correcao02-projection.json');
  const colors=require('./fixtures/ux-controles01.json');
  const cf88=require('./fixtures/cf88-integral-projection.json');
  const flashNames=require('./fixtures/flash-materias-projection.json'),restoreFlashNames=require('./flash-materias-historico.cjs');
  const resume=require('./fixtures/retomar01-projection.json'),restoreResume=require('./retomar01-historico.cjs');
  const updates=require('./fixtures/atual-leg-1210-projection.json'),restoreUpdates=require('./atual-leg-1210-historico.cjs');
  const df2=require('./fixtures/tjdft-df002-projection.json'),restoreDf2=require('./tjdft-df002-historico.cjs');
  let err;
  for(let i=0;i<16;i++){
   try{
    const crypto=require('node:crypto');
    await Promise.all(Object.entries(versions).map(async ([file,meta])=>{
     const remote=new URL(file,base),adm=require('./aut240-adm03-validacao.cjs');
     const exact=fs.readFileSync(path.join(BASE,file),'utf8'),prePc04=require('./aut240-pc04-historico.cjs')(exact,file),preDf4=require('./tjdft-df004-historico.cjs')(prePc04,file),law=require('./lei13303-historico.cjs'),local=law(preDf4,file),cf=cf88[file];
     const integral=cf?.changes.some(change=>local.includes(change.after))?cf.after:null;
     if(integral)require('./cf88-integral-historico.cjs')(local,file);
     const names=flashNames[file]?.markers.some(marker=>local.includes(marker))?flashNames[file].after:null;
     if(names)restoreFlashNames(local,file);
     const resumeSha=resume[file]?.markers.some(marker=>local.includes(marker))?resume[file].after:null;
     if(resumeSha)restoreResume(local,file);
     const df2Sha=df2.files[file]?.markers.some(marker=>local.includes(marker))?df2.files[file].after:null;
     if(df2Sha)restoreDf2(local,file);
     const withoutDf2=restoreDf2(local,file),updateSha=updates.files?.[file]?.after||updates[file]?.after;
     const hasUpdate=restoreUpdates(withoutDf2,file)!==withoutDf2;
     const newest=exact!==prePc04?require('./fixtures/aut240-pc04-projection.json').index.after:prePc04!==preDf4?require('./fixtures/tjdft-df004-projection.json').files[file].after:preDf4===local?null:require('./fixtures/lei13303-projection.json').files[file].after;
     const sha=require('./lei9469-integral-historico.cjs').projectedSha(exact,file)||(civ04Active?civ04.files[file]?.after:null)||newest||df2Sha||(hasUpdate?updateSha:null)||resumeSha||names||payment.files[file]?.after||integral||(file===unify.file&&local.includes(unify.marker)?unify.after:null)||(file===correction.file&&local.includes(correction.marker)?correction.after:null)||(file==='index.html'&&adm.rows.length?adm.d.index.after:null)||aa[file]?.after||df.assets[file]||colors.files[file]||(file==='metodo-agu.js'?focus.after:null)||theme[file]?.after||meta.after;
     remote.searchParams.set('civ',sha.slice(0,12));
     const r=await fetch(remote,{cache:'no-store',signal:AbortSignal.timeout(10000)});
     assert.equal(r.status,200,file);
     assert.equal(crypto.createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),sha,file);
    }));
    await Promise.all(Object.entries(payment.assets).map(async([file,sha])=>{
     const r=await fetch(new URL(file+'?pagamento='+sha.slice(0,12),base),{cache:'no-store',signal:AbortSignal.timeout(10000)});
     assert.equal(r.status,200,file);
     assert.equal(crypto.createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),sha,file);
    }));err=undefined;break;
   }catch(e){err=e;await new Promise(r=>setTimeout(r,3500));}
  }
  if(err)throw err;
  console.log('CIV_LEITURA_01_PAGES_BYTES_OK',Object.keys(versions).length);
  console.log('CIV_PAG03_PAGES_BYTES_OK',Object.keys(payment.files).length+Object.keys(payment.assets).length);
 }
 let browser;try{
  browser=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
  for(const width of [320,390,430,1280]){
   const mobile=width<600,ctx=await browser.newContext({viewport:{width,height:840},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});
   try{
    const p=await ctx.newPage(),errors=[],failed=[];
    p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))failed.push(r.url()+' '+r.status())});
    await p.addInitScript(([rk,lk,r,l])=>{if(!localStorage.getItem(rk))localStorage.setItem(rk,JSON.stringify(r));if(!localStorage.getItem(lk))localStorage.setItem(lk,JSON.stringify(l));},[R,L,existing,bookRecord]);
    await p.goto(base+'livros-agu.html');
    const b=p.getByRole('button',{name:/Livro III.*Teoria das obrigações e dos contratos/});
    await b.waitFor({state:'visible'});assert.equal(await p.locator('[aria-labelledby="discipline-CIV"] .book[data-book]').count(),1);
    await b.click();await p.locator('#book[data-chapter-id="civ-volume-3"]').waitFor();
    assert.match(await p.locator('#book-status').innerText(),civ04Active?/4 capítulos.+não é o volume completo/:/3 capítulos.+não é o volume completo/);
    assert.equal(await p.locator('#read-full .method-section').count(),civ04Active?40:33);
    assert.equal(civ04Data.sections.length,33);
    assert.equal(await p.locator('#read-full .method-figure').count(),3);
    assert.equal(await p.locator('#read-full blockquote').count()>0,true);
    assert.match(await p.locator('#read-full').innerText(),/arts?\. 39[67]/i);
    for(const [j,f] of editorial.resources.entries()){
     const ancestor=p.locator('#'+f.sectionId+' .method-figure');
     const img=ancestor.locator('img');
     assert.equal(await img.getAttribute('alt'),f.alt);
     const launch=ancestor.getByRole('button',{name:'Ampliar: '+f.title});
     await launch.press('Enter');
     assert.equal(await p.locator('#figure-dialog').isVisible(),true);
     assert.equal(await p.locator('#figure-title').innerText(),f.title,'a figura aberta deve pertencer ao botão acionado');
     await p.waitForFunction(()=>{const i=document.getElementById('figure-image');return i?.complete&&i.naturalWidth>0});
     await p.locator('#figure-close').click();
     await p.waitForFunction(({section,title})=>{const e=document.querySelector('#'+section+' .method-figure button');return e&&(e.getAttribute('aria-label')||e.textContent)==='Ampliar: '+title&&document.activeElement===e},{section:f.sectionId,title:f.title});
    }
    const [first,second]=editorial.resources;
    await p.locator('#'+first.sectionId+' .method-figure button').press('Enter');
    assert.equal(await p.locator('#figure-title').innerText(),first.title);
    const regression=await p.evaluate(section=>new Promise(resolve=>{
     const dialog=document.getElementById('figure-dialog');
     const next=document.querySelector('#'+section+' .method-figure button');
     dialog.addEventListener('close',()=>resolve({closed:!dialog.open,retained:document.activeElement===next}),{once:true});
     document.getElementById('figure-close').click();
     next.focus();
    }),second.sectionId);
    assert.deepEqual(regression,{closed:true,retained:true},'close enfileirado não deve devolver foco à figura anterior');
    await p.keyboard.press('Enter');
    assert.equal(await p.locator('#figure-title').innerText(),second.title,'o segundo botão conserva o foco e recebe Enter');
    await p.keyboard.press('Escape');
    await p.waitForFunction(section=>!document.querySelector('#figure-dialog')?.open&&document.activeElement===document.querySelector('#'+section+' .method-figure button'),second.sectionId);
    console.log('UX_FIGURA_FOCO01_OK',width);
    for(let j=1;j<=3;j++){
     await p.goto(url(base,pageSection[j]));
     const target=p.locator('#'+pageSection[j]);
     await target.waitFor({state:'visible'});
     await target.getByRole('button',{name:'Revisar cartões deste capítulo'}).press('Enter');
     const cards=p.locator('#review-list button[data-card-id]'),expected=editorial.reviewCards.filter(c=>c.chapter===j).map(r=>r.cardId);
     assert.deepEqual(await cards.evaluateAll(ls=>ls.map(x=>x.dataset.cardId)),expected);
     assert.equal(await p.locator('#review-title').innerText(),'Revisar · Capítulo '+j);
     assert.ok(await p.locator('#review-title').evaluate(e=>document.activeElement===e));
     const id=[null,fresh,old,third][j], face=p.locator('#review-face');
     const watched=j===3&&width===390?expected:[id];
     for(const currentId of watched){
     const cb=p.locator('#review-list button[data-card-id="'+currentId+'"]');
     const c=byId.get(currentId);if(c)assert.equal(await cb.innerText(),c.front);
     await cb.press('Enter');assert.equal(await face.getByRole('button',{name:'Lembrei'}).count(),0);
     if(c)assert.equal(await face.getByText(c.back,{exact:true}).count(),0);
     const before=(await got(p))[0];
     await face.getByRole('button',{name:'Mostrar resposta'}).press('Enter');
     assert.deepEqual((await got(p))[0],before,'virar sem gravação');
     if(c){assert.ok(await face.getByText(c.back,{exact:true}).isVisible());assert.equal(await face.getByRole('link',{name:'Consultar fonte oficial',exact:true,includeHidden:true}).getAttribute('href'),c.link);}
     await face.getByRole('button',{name:'Lembrei'}).press('Enter');
     const after=(await got(p))[0];
     assert.equal(after.attempts.at(-1).itemId,currentId);assert.equal(after.attempts.length,before.attempts.length+1);
     assert.deepEqual(after.cards[other],existing.cards[other]);assert.deepEqual(after.librarySession,existing.librarySession);
     assert.deepEqual(after.attempts.slice(0,2),existing.attempts);
     }
     await p.locator('#civ-review-return').press('Enter');assert.ok(await target.evaluate(e=>document.activeElement===e));
     assert.equal(await p.locator('#method-review').isVisible(),false);
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'sem rolagem horizontal na leitura');
    }
    // Modo Leitura integral continua opcional; no modo guiado, alternativa no trecho exato.
    await p.goto(url(base,editorial.resources[0].sectionId));
    await p.locator('#book[data-chapter-id="civ-volume-3"]').waitFor();
    await p.selectOption('#mode','guided');
    assert.equal(await p.locator('#read-guided').isVisible(),true);
    await p.locator('#read-guided summary').filter({hasText:'Consultar todo o trecho durante a leitura'}).click();
    assert.equal(await p.locator('#guided-full .method-figure').count(),1);
    const readerResult=await got(p);
    await p.goto(base+'index.html');
    await p.locator('main').waitFor();
    const report=await p.evaluate(([key,otherBook,older,newId,dh])=>{
     const deck=AGUReview.deckList().find(d=>d.code==='CIV-18');
     const v=JSON.parse(localStorage.getItem(key));
     const backup=AGUBackup20.capture();
     return {title:deck.title,ids:deck.cards.map(x=>x.id),newCard:AGUReview.reviewInfo(newId),oldCard:AGUReview.reviewInfo(older),dh:AGUReview.reviewInfo(dh),session:AGUReview.deckSession(),all:AGUReview.deck().flashcards,
      knownBook:!!AGU_METHOD_BOOK_REFERENCES.chapters[otherBook],
      backup,full:AGUBackup20.validateBundle(backup).items[key],
      attempts:AGUReview.validateBackupObject({schema:'agu-review-backup-v1',data:v})};
    },[R,'civ-volume-3',old,fresh,other]);
    assert.match(report.title,/Obrigações: mora, modalidades/);
    assert.equal(report.ids.length,31);assert.deepEqual(report.ids.filter(x=>byId.has(x)),payment.ids);assert.equal(report.all,expectedTotal);assert.equal(report.newCard.seen,1);assert.equal(report.oldCard.seen,2);assert.equal(report.dh.seen,2);
    assert.deepEqual(report.session,existing.librarySession,'sessão original sobrevive à ida e volta');
    assert.equal(report.knownBook,true);assert.deepEqual(JSON.parse(report.full),readerResult[0]);assert.deepEqual(report.attempts,readerResult[0].attempts);
    const quizAfter=await got(p);assert.deepEqual(quizAfter[0],readerResult[0]);assert.deepEqual(quizAfter[1]['adm-53'],bookRecord['adm-53']);
    // Validar transporte e retomada em um contexto novo; nenhuma escrita no perfil do usuário.
    const restore=await browser.newContext({viewport:{width,height:840},isMobile:mobile,hasTouch:mobile});
    try{const q=await restore.newPage();await q.goto(base+'index.html');
     const restored=await q.evaluate(bundle=>AGUBackup20.restore(bundle),report.backup);
     assert.ok(restored.keys.includes(R));assert.deepEqual((await got(q))[0],readerResult[0]);
     const again=await q.evaluate(b=>AGUBackup20.restore(b),report.backup);assert.equal(again.added,0);
     await q.reload();assert.equal(await q.evaluate(id=>AGUReview.reviewInfo(id).seen,fresh),1);assert.equal(await q.evaluate(id=>AGUReview.reviewInfo(id).seen,third),1);
    }finally{await restore.close()}
    assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
    console.log('CIV_LEITURA_01_BROWSER_OK',width,JSON.stringify({books:1,scoped:[8,14],backup:true,unrelatedPreserved:true}));
    console.log('CIV_PAG03_BROWSER_OK',width,JSON.stringify({books:1,chapters:3,scoped:9,sampled:width===390?9:1,backup:true,unrelatedPreserved:true}));
   }finally{await ctx.close()}
  }
  if(server)assert.ok(seen.includes('dados/flashcards-civ-mora-leitura.js')&&seen.includes('dados/flashcards-civ-modalidades-leitura.js'));
 }finally{await browser?.close();server?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
