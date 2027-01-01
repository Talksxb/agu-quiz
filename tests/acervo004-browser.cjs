'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),P=require('node:path'),ROOT=P.resolve(__dirname,'..');
const z={AGU_AUTHORED_BACKLOG:[]};z.window=z;vm.runInNewContext(fs.readFileSync(P.join(ROOT,'dados/questoes-autorais-acervo004-pen05.js'),'utf8'),z);
const {civ,esp,esp01a,esp02,adm,tg,fc001,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,piso,aut240}=require('./amb-piloto-001-counts.cjs');
const CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1',PEN='PEN-05',PREFIX='acv004-pen05-';
const rec=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
(async()=>{
 const url=process.env.AGU_TEST_URL;
 const html=fs.readFileSync(P.join(ROOT,'index.html'),'utf8');
 const add=html.includes('questoes-autorais-ele001.js'), enap=html.includes('flashcards-enap-tgpfh01.js');
 const fc=enap?8:0, decks=enap?1:0, enapQ=html.includes('questoes-autorais-enap-tgpfh01.js')?10:0;
 if(url){
  A.equal(url,'https://talksxb.github.io/agu-quiz/');
  const h=b=>crypto.createHash('sha256').update(b).digest('hex');
  for(const f of ['index.html','revisao-inteligente.js','dados/questoes-autorais-acervo004-pen05.js','dados/flashcards-acervo004-pen05.js']){
   const r=await fetch(new URL(f+'?acervo004='+Date.now(),url),{cache:'no-store',signal:AbortSignal.timeout(20000)});A.equal(r.status,200,f);A.equal(h(Buffer.from(await r.arrayBuffer())),h(fs.readFileSync(P.join(ROOT,f))),f);
  }
 }
 const s=url?{base:url,close(){}}:await u.server(ROOT);
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 const all=()=>[Q,AGUReview.searchCards(),AGUReview.deckList()];
 try{
  // O predecessor sintético desativa apenas os dois módulos novos; nenhuma resposta HTTP da jornada real é projetada.
  const old=await browser.newPage();await old.route('**/dados/*acervo004-pen05.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));await old.goto(s.base);
  const legacy=await old.evaluate(all);A.deepEqual(legacy[1].filter(c=>c.id.startsWith('tjdft-df-cand-')).map(c=>c.id),df.ids);A.deepEqual(legacy.map(x=>x.length),(add?[110+enapQ,139+fc,42+decks]:[98,127,36]).map((n,i)=>n+[esp.questions+esp01a.questions+esp02.questions+adm+tg.questions+piso+aut240,esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards),esp.decks+esp01a.decks+esp02.decks+tg.decks+fc001.decks+df.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks)][i]));
  A.deepEqual(legacy[1].filter(c=>df4.ids.includes(c.id)).map(c=>c.id),df4.ids);
  A.deepEqual(legacy[2].filter(d=>df4.topics.includes(d.code)).map(d=>d.code).sort(),[...df4.topics].sort());await old.close();
  for(const width of [320,390,1280]){
   const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<500,acceptDownloads:true,reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   A.equal((await p.goto(s.base)).status(),200);
   const active=await p.evaluate(all);A.deepEqual(active.map(x=>x.length),(add?[120+enapQ,146+fc,43+decks]:[108,134,37]).map((n,i)=>n+[esp.questions+esp01a.questions+esp02.questions+adm+tg.questions+piso+aut240,esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards),esp.decks+esp01a.decks+esp02.decks+tg.decks+fc001.decks+df.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks)][i]));
   A.deepEqual(active.map((rows,i)=>rows.filter(x=>i===2?x.code!==PEN:!x.id.startsWith(PREFIX))),legacy);
   A.deepEqual(await p.evaluate(()=>[AGUReview.exactDeck('PEN-03').count,AGUReview.exactDeck('PEN-04').count,AGUReview.exactDeck('PEN-05').count,AGUReview.exactDeck('PEN-050')]),[8,8,7,null]);
   A.equal(await p.evaluate(()=>AGUAuthoredQuestions.forCode('PEN-05').length),10);
   await p.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil');});
   const before=await rec(p,SRS);
   for(const q of (width===390?z.AGU_AUTHORED_BACKLOG:[z.AGU_AUTHORED_BACKLOG[4]])){
    await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('PEN');await p.locator('#agu-curricular-topic').selectOption(PEN);
    A.match(await p.locator('#agu-curricular-resources').innerText(),/Flashcards · 7/);
    A.match(await p.locator('#agu-curricular-resources').innerText(),/Questões autorais · 10/);
    A.doesNotMatch(q.title,/\bCP\b|\bart\./i);
    await p.getByRole('button',{name:q.title,exact:true}).press('Enter');
    await p.getByText(q.stem,{exact:true}).waitFor();
    A.equal(await p.getByText(q.why,{exact:true}).count(),0);
    A.equal(await p.getByRole('link',{name:'Conferir texto da norma',exact:true}).count(),0);
    const b=p.getByRole('button',{name:q.opts[q.right],exact:true});if(width<500)await b.tap();else await b.press('Space');
    await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter');
    const answer=(await rec(p,CORE)).answers.at(-1);A.equal(answer.question,q.id);A.equal(answer.curricular_id,PEN);A.equal(answer.correct,true);
    A.equal(await p.getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
   }
   A.deepEqual(await rec(p,SRS),before);
   await p.getByRole('button',{name:'Revisar cartões de PEN-05',exact:true}).press('Enter');
   await p.getByRole('button',{name:'Iniciar nova seleção (7)',exact:true}).press('Space');
   await p.locator('#agu-deck-face').press('Space');
   A.equal((await rec(p,SRS)).attempts.length,before.attempts.length);
   await p.locator('#agu-deck-rating-errei').press('Enter');const next=await rec(p,SRS);
   A.deepEqual(next.attempts.slice(0,before.attempts.length),before.attempts);
   A.equal(next.attempts.length,before.attempts.length+1);
   A.equal(next.librarySession.code,PEN); A.equal(next.cards['acv004-pen05-f001'].seen,1);
   A.deepEqual(next.cards['ri-con-01'],before.cards['ri-con-01']);
   await p.getByRole('button',{name:'Pausar e voltar',exact:true}).press('Enter');await p.reload();await p.evaluate(()=>setView('review'));
   await p.getByRole('button',{name:'Retomar sessão',exact:true}).press('Enter');A.equal((await rec(p,SRS)).librarySession.index,1);
   A.equal(await p.evaluate(state=>AGUReview.validateBackupObject({schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:state}).length,next),next.attempts.length);
   const [download]=await Promise.all([p.waitForEvent('download'),p.evaluate(()=>AGUReview.exportData())]);
   A.equal(download.suggestedFilename(),'AGU_Revisao_Inteligente_backup.json');
   const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
   A.equal(exported.schema,'agu-review-backup-v1');A.deepEqual(exported.data.attempts,next.attempts);
   A.deepEqual(exported.data.cards['ri-con-01'],before.cards['ri-con-01']);await download.delete();

   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);A.deepEqual(errors,[]);
   if(process.env.ACERVO004_SKIP_AXE!=='1')await u.scan(p);
   await ctx.close(); console.log('ACERVO004_BROWSER_OK',width);
  }
 }finally{await browser.close();await s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
