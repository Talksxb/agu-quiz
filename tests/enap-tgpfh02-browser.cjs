'use strict';
const A=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs'), {createHash}=require('node:crypto'), {chromium}=require('playwright'), u=require('./aud-ux-browser-utils.cjs');
const root=path.resolve(__dirname,'..'), code='ENAP-TGPFH-02';
const {qs,cs,Q:questionFile,F:cardFile}=require('./enap-tgpfh02-validacao.cjs');
const qids=qs.map(x=>x.id),cids=cs.map(x=>x.id),core='agu_quiz_mvp1_2026',srs='agu_quiz_revisao_inteligente_v1';
const read=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const enroll=async(p,q,viewport)=>{
 A.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id),q.id),true);
 await p.getByText(q.stem,{exact:true}).waitFor();A.equal(await p.locator('.feedback').count(),0);
 const opt=p.locator('.options button').nth(q.right),check=p.getByRole('button',{name:'Conferir resposta',exact:true});
 A.equal(await check.isEnabled(),false);
 if(viewport===390)await opt.tap();else await opt.press('Space');
 A.equal(await p.locator('.feedback').count(),0);await check.press('Enter');
 await p.locator('.feedback').getByText(q.why,{exact:true}).first().waitFor();
 A.equal(await p.locator('.feedback a').first().getAttribute('href'),q.source.url);
};
const snapshot=page=>page.evaluate(()=>({Q:Array.from(Q),C:AGUReview.searchCards(),D:AGUReview.deckList().map(d=>d.code),K:AGUPractice.catalog(Q,D).map(d=>d.code)}));
(async()=>{
 A.equal(qids.length,10);A.equal(cids.length,8);
 const live=process.env.AGU_TGPFH02_URL,proxy=live&&process.env.HTTPS_PROXY;
 if(live)A.equal(live,'https://talksxb.github.io/agu-quiz/');
 const server=live?{base:live,close(){}}:await u.server(root);
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox'],...(proxy?{proxy:{server:proxy}}:{})});
 try {
  if(live){
   const c=await b.newContext({ignoreHTTPSErrors:true});
   const sha=v=>createHash('sha256').update(v).digest('hex');
   for(const file of ['index.html','revisao-inteligente.js','catalogo-disciplinas.js',questionFile,cardFile]){
    const u=new URL(file,live);u.searchParams.set('tgpfh02Verify',Date.now());
    const r=await c.request.get(u.href,{timeout:20000});
    A.equal(r.status(),200,file);A.equal(sha(await r.body()),sha(fs.readFileSync(path.join(root,file))),file);
   }
   await c.close();
  }
  const orig=await b.newPage({ignoreHTTPSErrors:true});
  for(const file of [questionFile,cardFile])await orig.route('**/'+file,r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
  await orig.goto(server.base);const before=await snapshot(orig);await orig.close();
  A.ok(before.Q.every(q=>!qids.includes(q.id)));A.ok(before.C.every(c=>!cids.includes(c.id)));
  for(const width of [320,390,1280]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<500,ignoreHTTPSErrors:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(server.base);const now=await snapshot(p);
   A.deepEqual(now.Q.filter(q=>!qids.includes(q.id)),before.Q);A.deepEqual(now.C.filter(c=>!cids.includes(c.id)),before.C);A.deepEqual(now.D.filter(d=>d!==code),before.D);A.deepEqual(now.K,before.K);
   A.deepEqual(now.Q.filter(q=>qids.includes(q.id)),qs);
   A.equal(await p.evaluate(()=>AGUReview.deck().flashcards),now.C.length);
   A.equal(now.C.length,before.C.length+8);A.deepEqual(now.C.filter(c=>cids.includes(c.id)).map(c=>c.id),cids);
   A.equal(await p.evaluate(()=>AGUReview.deckList().find(x=>x.code==='ENAP-TGPFH-02')?.discipline),'TGPFH');
   await p.evaluate(()=>{setView('review');AGUReview.deckStart('ENAP-TGPFH-01');AGUReview.reveal();AGUReview.rate('facil')});
   const oldS=await read(p,srs);
   await enroll(p,before.Q.find(x=>x.id==='enap-tgpfh01-p02-q01'),width);
   const oldQ=await read(p,core);
   await p.evaluate(()=>setView('quiz'));await p.locator('#praticar-disc').selectOption('TGPFH');await p.locator('#praticar-format').selectOption('ce');await p.locator('#qtopic').selectOption('TGPFH/Argumentação e consequências da decisão');
   await p.locator('.options button').first().waitFor();
   const tgd=now.Q.filter(x=>x.topic.startsWith('TGPFH/')&&x.type==='ce').length;
   A.match(await p.locator('#praticar-count').innerText(),new RegExp('^'+tgd+' de '+now.Q.length));
   A.equal(await p.locator('#qtopic option:checked').innerText(),'Argumentação e consequências da decisão (10)');
   const firstText=await p.locator('.question-title').first().innerText();A.ok(qs.some(q=>q.stem===firstText));

   await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('ENAP-TGPFH');await p.locator('#agu-curricular-topic').selectOption(code);
   const resources=p.locator('#agu-curricular-resources');
   A.match(await resources.innerText(),/Flashcards · 8/);A.match(await resources.innerText(),/Questões autorais · 10/);
   for(const q of width===390?qs:[qs[0],qs.at(-1)]){
    await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('ENAP-TGPFH');await p.locator('#agu-curricular-topic').selectOption(code);
    await resources.getByRole('button',{name:q.title,exact:true}).press('Enter');
    A.equal(await p.getByText(q.stem,{exact:true}).count(),1);
    await enroll(p,q,width);const state=await read(p,core);
    A.equal(state.answers.at(-1).question,q.id);A.equal(state.answers.at(-1).correct,true);A.equal(state.answers.at(-1).curricular_id,code);
   }
   const endQ=await read(p,core);
   A.deepEqual(endQ.answers.slice(0,oldQ.answers.length),oldQ.answers);A.deepEqual(await read(p,srs),oldS);
   await p.evaluate(()=>{setView('review');AGUReview.deckPause(false)});
   await p.locator('#agu-deck-filter-discipline').selectOption('TGPFH');
   const tile=p.locator('.agu-deck-tile').filter({has:p.getByRole('heading',{name:'Argumentação e consequências da decisão',exact:true})});
   await tile.getByRole('button',{name:'Estudar baralho',exact:true}).press('Enter');
   await p.getByRole('button',{name:'Iniciar nova seleção',exact:false}).press('Enter');
   const limit=width===390?cs.length:1;
   for(const c of cs.slice(0,limit)){
    const front=p.getByText(c.front,{exact:true});await front.waitFor();A.equal(await p.getByText(c.back,{exact:true}).count(),0);
    const face=p.locator('#agu-deck-face');if(width===390)await face.tap();else await face.press('Enter');
    await p.getByText(c.back,{exact:true}).waitFor();
    await p.getByText('Fonte e estado jurídico',{exact:true}).press('Enter');
    A.equal(await p.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),c.link);
    await p.locator('#agu-deck-rating-lembrei').press('Enter');
   }
   const endS=await read(p,srs);
   A.deepEqual(endS.attempts.slice(0,oldS.attempts.length),oldS.attempts);
   A.deepEqual(endS.attempts.slice(oldS.attempts.length).map(x=>x.itemId),cids.slice(0,limit));
   await p.reload();A.deepEqual((await read(p,srs)).attempts,endS.attempts);A.deepEqual((await read(p,core)).answers,endQ.answers);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));A.deepEqual(errors,[]);await p.close();
   console.log('TGPFH02_BROWSER_OK',width,now.Q.length,now.C.length);
  }
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
