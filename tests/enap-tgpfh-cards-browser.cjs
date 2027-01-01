'use strict';
const A=require('node:assert/strict'), {chromium}=require('playwright'), path=require('node:path'),u=require('./aud-ux-browser-utils.cjs');
const fs=require('node:fs'),vm=require('node:vm');
const rows={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dados/flashcards-enap-tgpfh01.js'),'utf8'),rows);
const {civ,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp,esp01a,esp02,adm,tg,fc001,piso,aut240}=require('./amb-piloto-001-counts.cjs');
const CODE='ENAP-TGPFH-01', key='agu_quiz_revisao_inteligente_v1';
const cards=rows.window.AGU_ENAP_TGPFH01_CARDS,ids=Array.from(cards,c=>c.id);
const inspect=p=>p.evaluate(()=>AGUReview.searchCards().map(x=>x.id));
const root=path.resolve(__dirname,'..'), activeQ=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/questoes-autorais-enap-tgpfh01.js"></script>');
const qenv={AGU_AUTHORED_BACKLOG:[]};qenv.window=qenv;if(activeQ)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/questoes-autorais-enap-tgpfh01.js'),'utf8'),qenv);
const questions=JSON.parse(JSON.stringify(qenv.AGU_AUTHORED_BACKLOG));const qIds=questions.map(x=>x.id);
const CORE='agu_quiz_mvp1_2026';const qstate=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),CORE);
const state=p=>p.evaluate(k=>localStorage.getItem(k),key);
(async()=>{
 const s=await u.server(path.resolve(__dirname,'..')),b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  A.equal(ids.length,8);A.equal(new Set(ids).size,8);
  A.ok(ids.every(id=>!/[f]0[16]$/.test(id)));
  const baseline=await b.newPage();
  await baseline.route('**/flashcards-enap-tgpfh01.js',r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
  if(activeQ)await baseline.route('**/questoes-autorais-enap-tgpfh01.js',r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
  await baseline.goto(s.base);
  const old=await inspect(baseline),oldQ=await baseline.evaluate(()=>Array.from(Q));await baseline.close();A.equal(old.length,146+esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.equal(oldQ.length,120+esp.questions+esp01a.questions+esp02.questions+adm+tg.questions+piso+aut240);
  A.deepEqual(old.filter(id=>id.startsWith('tjdft-df-cand-')),df.ids);
  A.equal(qIds.length,activeQ?10:0);A.equal(new Set(qIds).size,qIds.length);
  if(activeQ){A.deepEqual(questions.map(q=>q.right),[0,1,0,0,1,1,0,0,1,1]);A.ok(questions.every(q=>q.notOfficial&&q.reviewCode===CODE&&q.publicavel&&q.opts.length===2));}
  for(const width of [320,390,1280]){
   const p=await b.newPage({viewport:{width,height:840},hasTouch:width<600});
   const e=[];p.on('pageerror',error=>e.push(error.message));
   await p.goto(s.base);
   const active=await inspect(p);A.deepEqual(active.filter(id=>!ids.includes(id)),old);A.equal(new Set(active).size,154+esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   A.equal(await p.evaluate(()=>AGUReview.deck().flashcards),154+esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   const initial=await state(p);
   await p.evaluate(()=>setView('review'));
   const deck=await p.evaluate(c=>AGUReview.deckList().find(d=>d.code===c),CODE);
   A.equal(deck.title,'Fontes, vigência e integração do Direito');A.equal(deck.discipline,'TGPFH');
   A.deepEqual(deck.cards.map(x=>x.id),ids);A.equal(await state(p),initial);
   A.equal(await p.evaluate(c=>AGUReview.deckStart(c,true),CODE),true);
   for(let i=0;i<cards.length;i++){
    const card=cards[i];await p.getByText(card.front,{exact:true}).waitFor();
    A.equal(await p.getByText(card.back,{exact:true}).count(),0);
    const face=p.locator('#agu-deck-face');
    if(width===390)await face.tap();else await face.press('Enter');
    await p.getByText(card.back,{exact:true}).waitFor();
    await p.getByText('Fonte e estado jurídico',{exact:true}).press('Enter');
    A.equal(await p.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),card.link);
    await p.locator('#agu-deck-rating-lembrei').press('Enter');
   }
   let done=JSON.parse(await state(p));A.deepEqual(done.attempts.map(x=>x.itemId),ids);
   await p.reload();A.deepEqual(JSON.parse(await state(p)).attempts,done.attempts);
   if(activeQ){
    const bank=await p.evaluate(()=>Array.from(Q));A.deepEqual(bank.filter(q=>!qIds.includes(q.id)),oldQ);A.deepEqual(bank.filter(q=>qIds.includes(q.id)),questions);A.equal(new Set(bank.map(q=>q.id)).size,130+esp.questions+esp01a.questions+esp02.questions+adm+tg.questions+piso+aut240);
    A.deepEqual(await p.evaluate(c=>AGUAuthoredQuestions.forCode(c).map(q=>q.id),CODE),qIds);
    const group=await p.evaluate(()=>AGUPractice.catalog(Q,D).find(g=>g.code==='TGPFH')?.name);A.equal(group,'Teoria Geral do Direito');
    for(const q of questions){
     const prior=(await qstate(p))?.answers?.length||0;
     await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('ENAP-TGPFH');await p.locator('#agu-curricular-topic').selectOption(CODE);
     const resources=p.locator('#agu-curricular-resources');A.match(await resources.innerText(),/Flashcards · 8/);A.match(await resources.innerText(),/Questões autorais · 10/);
     await resources.getByRole('button',{name:q.title,exact:true}).press('Enter');await p.getByText(q.stem,{exact:true}).waitFor();
     A.equal((await qstate(p))?.answers?.length||0,prior);A.equal(await p.locator('.options button').count(),2);
     const feedback=p.getByRole('button',{name:'Conferir resposta',exact:true});A.equal(await feedback.isEnabled(),false);A.equal(await p.locator('.feedback').count(),0);
     const option=p.locator('.options button').nth(q.right);if(width===390)await option.tap();else await option.press('Space');A.equal(await p.locator('.feedback').count(),0);
     await feedback.press('Enter');await p.locator('.feedback').getByText(q.why,{exact:true}).first().waitFor();A.equal(await p.locator('.feedback a').first().getAttribute('href'),q.source.url);
     const saved=await qstate(p);A.equal(saved.answers.length,prior+1);A.equal(saved.answers.at(-1).question,q.id);A.equal(saved.answers.at(-1).curricular_id,CODE);A.equal(saved.answers.at(-1).correct,true);
    }
    const before=await qstate(p);A.deepEqual(before.answers.map(a=>a.question),qIds);await p.reload();A.deepEqual((await qstate(p)).answers,before.answers);A.deepEqual(JSON.parse(await state(p)).attempts,done.attempts);console.log('ENAP_TGPFH_QUESTOES_RUNTIME_OK',width);
   }
   A.deepEqual(e,[]);await p.close();
   console.log('ENAP_TGPFH_RUNTIME_OK',width);
  }
 }finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
