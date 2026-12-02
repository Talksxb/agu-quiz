'use strict';
const counts=require('./amb-piloto-001-counts.cjs');
const A=require('node:assert/strict'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const fs=require('node:fs'),crypto=require('node:crypto');
const P=require('node:path'),ROOT=P.resolve(__dirname,'..'),Q=require('../docs/AMB-PILOTO-001/questoes.json');
const CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1';
const rec=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
(async()=>{const url=process.env.AGU_TEST_URL;
const baseline=url?counts.baselineWithPEN05:counts.baseline;
const active=url?counts.activatedPEN05:counts.active;
if(url){
 A.equal(url,'https://talksxb.github.io/agu-quiz/','destino publicado explícito');
 const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 for(const file of ['index.html','revisao-inteligente.js','dados/flashcards-amb-piloto-001.js','dados/questoes-autorais-amb-piloto-001.js']){
  const remote=await fetch(new URL(file+'?amb_piloto='+Date.now(),url),{cache:'no-store',signal:AbortSignal.timeout(20000)});
  A.equal(remote.status,200,file);A.equal(hash(Buffer.from(await remote.arrayBuffer())),hash(fs.readFileSync(P.join(ROOT,file))),file);
 }
}
const server=url?{base:url,close(){}}:await u.server(ROOT), browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
try{
const old=await browser.newPage();await old.route('**/dados/*amb-piloto-001.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));await old.goto(server.base);
const oldCards=await old.evaluate(()=>AGUReview.searchCards()), oldDecks=await old.evaluate(()=>AGUReview.deckList());A.equal(oldCards.length,baseline.cards);A.equal(oldDecks.length,baseline.decks);await old.close();
for(const width of [320,390,1280]){const p=await browser.newPage({viewport:{width,height:880},acceptDownloads:true});
const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(server.base);
A.deepEqual(await p.evaluate(()=>[AGUAuthoredQuestions.count(),AGUReview.deck().flashcards,AGUReview.deckList().length]),[active.questions,active.cards,active.decks]);
A.deepEqual(await p.evaluate(()=>['AMB-03','AMB-06','AMB-08','AMB-11'].map(x=>AGUReview.exactDeck(x).count)),[2,2,2,2]);
A.equal(await p.evaluate(()=>AGUReview.exactDeck('PEN-04').count),8);
A.deepEqual(await p.evaluate(()=>AGUReview.searchCards().filter(x=>!x.id.startsWith('amb-piloto-'))),oldCards);
A.deepEqual(await p.evaluate(()=>AGUReview.deckList().filter(d=>!['AMB-03','AMB-06','AMB-08','AMB-11'].includes(d.code))),oldDecks);
A.equal(await p.evaluate(()=>AGUReview.exactDeck('AMB-0')),null);
await p.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil');});
const legacy=await rec(p,SRS);
for(const q of (width===390?Q:[Q[0]])){
 await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('AMB');await p.locator('#agu-curricular-topic').selectOption(q.reviewCode);
 A.match(await p.locator('#agu-curricular-resources').innerText(),/Flashcards · 2/);
 const entry=await p.evaluate(([code,id])=>AGUAuthoredQuestions.forCode(code).find(x=>x.id===id),[q.reviewCode,q.id]);A.ok(entry);A.doesNotMatch(entry.title,/Lei|LC|art\.\s*[0-9]/);
 await p.getByRole('button',{name:entry.title,exact:true}).press('Enter');
 A.equal(await p.getByText(q.why,{exact:true}).count(),0);
 await p.getByRole('button',{name:q.opts[q.right],exact:true}).press('Space');await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter');
 A.equal((await rec(p,CORE)).answers.at(-1).question,q.id);A.equal((await rec(p,CORE)).answers.at(-1).correct,true);
 A.equal(await p.getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
}
A.deepEqual(await rec(p,SRS),legacy);
const last=(await rec(p,CORE)).answers.at(-1),code=last.curricular_id;
await p.getByRole('button',{name:'Revisar cartões de '+code,exact:true}).press('Enter');
await p.getByRole('button',{name:'Iniciar nova seleção (2)',exact:true}).press('Space');
A.equal((await rec(p,SRS)).librarySession.code,code);
await p.locator('#agu-deck-face').press('Space');A.equal((await rec(p,SRS)).attempts.length,legacy.attempts.length);
await p.locator('#agu-deck-rating-errei').press('Enter');const next=await rec(p,SRS);
A.deepEqual(next.attempts.slice(0,legacy.attempts.length),legacy.attempts);A.equal(next.attempts.length,legacy.attempts.length+1);A.deepEqual(next.cards['ri-con-01'],legacy.cards['ri-con-01']);
A.equal(await p.evaluate(s=>AGUReview.validateBackupObject({schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:s}).length,next),next.attempts.length);
A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);A.deepEqual(errors,[]);await p.close();console.log('AMB-PILOTO-001 OK',width);
}} finally{await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
