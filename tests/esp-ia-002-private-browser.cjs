'use strict';
const A=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const vm=require('node:vm');const box={window:{}};for(const f of ['questoes-autorais-esp-ia02.js','flashcards-esp-ia02.js'])vm.runInNewContext(require('fs').readFileSync(path.resolve(__dirname,'../dados',f),'utf8'),box);const questions=box.window.AGU_AUTHORED_BACKLOG,cards=box.window.AGU_ESP_IA02_CARDS;
const fs=require('node:fs'),crypto=require('node:crypto');
const qIds=questions.map(x=>x.id),fIds=cards.map(x=>x.id);
(async()=>{
 const root=path.resolve(__dirname,'..'),url=process.env.AGU_ESP_URL;
 if(url){
  A.equal(url,'https://talksxb.github.io/agu-quiz/');
  for(const f of ['index.html','revisao-inteligente.js','catalogo-disciplinas.js','praticar-agu.js','metodo-agu.js','livros-agu.html','recursos-curriculares.js','dados/questoes-autorais-esp-ia02.js','dados/flashcards-esp-ia02.js','livros/esp-ia-02.json','livros/metodo/esp-ia-02.json','livros/catalogo-esp-ia.json']){
   const res=await fetch(new URL(f+'?esp='+Date.now(),url),{cache:'no-store',signal:AbortSignal.timeout(20000)});A.equal(res.status,200,f);A.equal(crypto.createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex'),crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'),f);
  }
 }
 const s=url?{base:url,close(){}}:await u.server(root),b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  for(const width of [320,390,430,1280]){
   const p=await b.newPage({viewport:{width,height:844},hasTouch:width<600});
   await p.route('**/livros/esp-ia-02/DIAGRAMA.svg',r=>r.fulfill({status:200,contentType:'image/svg+xml',body:fs.readFileSync(path.join(root,'livros/esp-ia-02/DIAGRAMA.svg'))}));
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const qPattern='**/questoes-autorais-esp-ia02.js',fPattern='**/flashcards-esp-ia02.js';
   await p.route(qPattern,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
   await p.route(fPattern,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
   await p.goto(s.base);
   const before=await p.evaluate(()=>({q:Array.from(Q),f:AGUReview.searchCards(),d:JSON.parse(JSON.stringify(D))}));
   const legacy=before.q.find(q=>q.opts&&q.type==='ce');
   await p.evaluate(q=>startQuiz(q.topic,q.id),legacy);
   await p.locator('.options button').nth(legacy.right).click();
   await p.getByRole('button',{name:'Conferir resposta',exact:true}).click();
   const key='agu_quiz_mvp1_2026',prior=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   A.ok(prior.answers.some(a=>a.question===legacy.id));
   const reviewKey='agu_quiz_revisao_inteligente_v1';
   await p.evaluate(()=>{setView('review');AGUReview.select('metodo-con-v1-fecha003-cand-01')});
   await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');
   await p.getByRole('button',{name:'Errei',exact:true}).press('Enter');
   await p.evaluate(()=>AGUReview.deckStart('CON-06',true));
   const legacyReview=await p.evaluate(k=>({raw:localStorage.getItem(k),attempts:AGUReview.attemptsInfo(),session:AGUReview.deckSession()}),reviewKey);
   A.equal(legacyReview.session.code,'CON-06');
   A.ok(legacyReview.attempts.some(x=>x.itemId==='metodo-con-v1-fecha003-cand-01'));
   await p.unroute(qPattern);await p.unroute(fPattern);await p.reload();
   const after=await p.evaluate(()=>({q:Array.from(Q),f:AGUReview.searchCards(),d:JSON.parse(JSON.stringify(D))}));
   A.deepEqual(after.q.filter(q=>!qIds.includes(q.id)),before.q);A.deepEqual(after.f.filter(f=>!fIds.includes(f.id)),before.f);A.deepEqual(after.d,before.d);
   A.equal(after.q.length,before.q.length+8);A.equal(after.f.length,before.f.length+8);A.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),prior);
   A.equal(await p.evaluate(()=>AGUReview.exactDeck('ESP-IA-002')?.count),8);
   A.equal(await p.evaluate(()=>AGUReview.deck().flashcards),after.f.length);
   A.deepEqual(await p.evaluate(k=>({raw:localStorage.getItem(k),attempts:AGUReview.attemptsInfo(),session:AGUReview.deckSession()}),reviewKey),legacyReview);
   for(const q of questions){
    A.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id),q.id),true);
    await p.getByText(q.stem,{exact:true}).waitFor();await p.locator('.options button').nth(q.right).click();
    await p.getByRole('button',{name:'Conferir resposta',exact:true}).click();
    await p.locator('.feedback').getByText(q.why,{exact:true}).first().waitFor();
    const answer=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).answers.at(-1),key);
    A.equal(answer.question,q.id);A.equal(answer.correct,true);A.equal(answer.curricular_id,null);
   }
   const readerUrl=new URL('livros-agu.html?livro=esp-ia-02',s.base).href;
   await p.goto(readerUrl);await p.locator('#book[data-chapter-id="esp-ia-02"]').waitFor();
   A.equal(await p.locator('#discipline-ESP-IA').count(),1);
   for(const id of ['esp-ia-01','esp-ia-01a','esp-ia-02'])A.equal(await p.locator('[data-book="'+id+'"]').count(),1);
   const figure=p.locator('.method-figure img[src="livros/esp-ia-02/DIAGRAMA.svg"]');
   await figure.scrollIntoViewIfNeeded();A.ok(await figure.evaluate(img=>img.complete&&img.naturalWidth>0||new Promise(r=>{img.onload=()=>r(true);img.onerror=()=>r(false)})));
   await p.getByRole('button',{name:'Ampliar: Da entrada à fila',exact:true}).click();
   A.ok(await p.locator('#figure-dialog').isVisible());await p.locator('#figure-close').click();
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await p.locator('[data-method-activity="aplicar"]').click();
   const solution=p.locator('#answer-esp-ia-02-c02');
   A.equal(await solution.isVisible(),false);A.equal(await solution.innerText(),'');
   await p.getByRole('button',{name:'Consultar caso resolvido',exact:true}).click();A.equal(await solution.isVisible(),true);A.ok((await solution.innerText()).length>100);
   await p.locator('[data-method-activity="revisar"]').click();A.equal(await p.locator('#review-list [data-card-id]').count(),8);
   for(const c of cards){
    A.ok(await p.evaluate(id=>AGUReview.notebookEligibleCard(id)?.link.startsWith('livros-agu.html?livro=esp-ia-02'),c.id));
   }
   await p.locator('#review-list [data-card-id]').first().click();
   await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');
   await p.getByRole('button',{name:'Lembrei',exact:true}).press('Enter');
   const updatedReview=await p.evaluate(()=>({attempts:AGUReview.attemptsInfo(),session:AGUReview.deckSession()}));
   A.deepEqual(updatedReview.session,legacyReview.session);
   A.equal(updatedReview.attempts.length,legacyReview.attempts.length+1);
   A.deepEqual(updatedReview.attempts.filter(x=>!fIds.includes(x.itemId)),legacyReview.attempts);
   A.ok(updatedReview.attempts.some(x=>x.itemId===fIds[0]&&x.rating==='lembrei'));
   await p.reload();
   A.deepEqual(await p.evaluate(()=>({attempts:AGUReview.attemptsInfo(),session:AGUReview.deckSession()})),updatedReview);
   const allSaved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   A.deepEqual(allSaved.answers.filter(x=>!qIds.includes(x.question)),prior.answers);
   A.deepEqual(errors,[]);await p.close();console.log('ESP_IA_002_BROWSER_OK',width);
  }
 }finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
