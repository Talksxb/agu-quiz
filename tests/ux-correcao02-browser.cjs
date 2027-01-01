'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const project=require('./ux-correcao02-historico.cjs');
const fixture=require('./fixtures/ux-correcao02-projection.json');
const cf=require('./cf88-integral-historico.cjs'),cfIndex=require('./fixtures/cf88-integral-projection.json')['index.html'];
const root=path.resolve(__dirname,'..'),live=process.env.AGU_UX_CORRECAO02_URL;
const payment=require('./civ-pag03-historico.cjs'),paymentFixture=require('./fixtures/civ-pag03-projection.json');
const names=require('./fixtures/flash-materias-projection.json')['index.html'],restoreNames=require('./flash-materias-historico.cjs');
const pc04=require('./aut240-pc04-validacao.cjs'),pcIds=new Set(pc04.rows.map(q=>q.id));
const {esp02,esp02Files}=require('./amb-piloto-001-counts.cjs');
const optionalEsp={AGU_AUTHORED_BACKLOG:[]};optionalEsp.window=optionalEsp;
if(esp02.questions)for(const file of esp02Files)require('node:vm').runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),optionalEsp);
const espQs=JSON.parse(JSON.stringify(optionalEsp.AGU_AUTHORED_BACKLOG)),espFs=JSON.parse(JSON.stringify(optionalEsp.AGU_ESP_IA02_CARDS||[]));
const espQIds=new Set(espQs.map(q=>q.id)),espFIds=new Set(espFs.map(c=>c.id));
A.equal(espQIds.size,esp02.questions);A.equal(espFIds.size,esp02.cards);
const sha=b=>C.createHash('sha256').update(b).digest('hex');
const records=p=>p.evaluate(()=>({
 attempts:JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers||[],
 srs:localStorage.getItem('agu_quiz_revisao_inteligente_v1')
}));
const banks=p=>p.evaluate(()=>({practice:Q,official:AGUCurrentQuestions.items,cards:AGUReview.searchCards()}));
(async()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),before=project(html,'index.html');
 const civ04=require('./fixtures/civ-formacao04-projection.json');
 const withoutCiv04=require('./civ-formacao04-historico.cjs')(html,'index.html');
 const hasCiv04=withoutCiv04!==html;
 if(hasCiv04)A.equal(sha(withoutCiv04),civ04.files['index.html'].before);
 const df2=require('./fixtures/tjdft-df002-projection.json').files['index.html'];
 const withoutEc143=require('./ec143-historico.cjs')(withoutCiv04,'index.html');
 const withoutAa02=require('./leitor-aa02-historico.cjs')(withoutEc143,'index.html');
 const withoutPc04=require('./aut240-pc04-historico.cjs')(html,'index.html');
 const withoutDf4=require('./tjdft-df004-historico.cjs')(withoutPc04,'index.html');
 const withoutLei=require('./lei13303-historico.cjs')(withoutDf4,'index.html');
 const withoutDf2=require('./tjdft-df002-historico.cjs')(withoutLei,'index.html');
 const withoutUpdates=require('./atual-leg-1210-historico.cjs')(withoutDf2,'index.html');
 const withoutResume=require('./retomar01-historico.cjs')(withoutUpdates,'index.html');
 const withoutNames=restoreNames(withoutResume,'index.html'),withoutPayment=payment(withoutNames,'index.html');
 const withoutCf=cf(withoutPayment,'index.html'),expectedAfter=withoutAa02!==html?require('./fixtures/leitor-aa02-projection.json')['index.html'].after:withoutPc04!==html?pc04.d.index.after:withoutDf4!==withoutPc04?require('./fixtures/tjdft-df004-projection.json').files['index.html'].after:withoutLei!==html?require('./fixtures/lei13303-projection.json').files['index.html'].after:withoutDf2!==html?df2.after:withoutUpdates!==withoutDf2?sha(withoutDf2):withoutResume!==html?require('./fixtures/retomar01-projection.json')['index.html'].after:withoutNames!==withoutResume?names.after:withoutPayment===html?(withoutCf===html?fixture.after:cfIndex.after):paymentFixture.files['index.html'].after;
 A.equal(sha(before),fixture.before);A.equal(sha(withoutCf),fixture.after);A.equal(sha(withoutEc143),expectedAfter);
 const expectedLive=require('./lei9469-integral-historico.cjs').projectedSha(html,'index.html')||(hasCiv04?civ04.files['index.html'].after:sha(html)); // Projeções autenticaram cada edição.
 const srv=live?{base:live,close(){}}:await u.server(root);
 if(live){
  A.equal(live,'https://talksxb.github.io/agu-quiz/');
  const url=new URL('index.html?ux_correcao02='+expectedLive.slice(0,20),live);
  const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
  A.equal(r.status,200);A.equal(sha(Buffer.from(await r.arrayBuffer())),expectedLive);
  console.log('UX_CORRECAO02_PAGES_BYTES_OK');
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  const url=new URL('index.html?abrir=praticar',srv.base).href;
  const old=await b.newPage();
  await old.route('**/index.html?abrir=praticar',r=>r.fulfill({body:before,contentType:'text/html;charset=utf-8'}));
  await old.goto(url);
  const baseline=await banks(old);await old.close();
 const {df7:df007,df8,df9,df10,fin}=require('./amb-piloto-001-counts.cjs');
 const added=[...(withoutPayment===html?[]:paymentFixture.ids),...(hasCiv04?Object.keys(civ04.cardRoutes):[]),...(withoutDf2===html?[]:Object.keys(require('./fixtures/tjdft-df002-projection.json').ids)),...(withoutDf4===html?[]:Object.keys(require('./fixtures/tjdft-df004-projection.json').ids)),...(html.includes('dados/flashcards-tjdft-df003.js')?Object.keys(require('./fixtures/tjdft-df003-projection.json').ids):[]),...require('./amb-piloto-001-counts.cjs').df6.ids,...df007.ids,...df8.ids,...df9.ids,...df10.ids,...fin.ids];
  const widths=[320,390,430,1280];
  for(const width of widths){
   const p=await b.newPage({viewport:{width,height:width===320?568:820},isMobile:width<=430,hasTouch:width<=430});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const actual=await banks(p);
   A.deepEqual(actual.cards.filter(x=>added.includes(x.id)).map(x=>x.id),added);
   A.deepEqual(actual.practice.filter(q=>pcIds.has(q.id)),pc04.rows);
   A.deepEqual(actual.practice.filter(q=>espQIds.has(q.id)),espQs);
   A.deepEqual(actual.cards.filter(x=>espFIds.has(x.id)).map(x=>[x.id,x.code,x.front,x.back]),espFs.map(x=>[x.id,x.code,x.front,x.back]));
   A.deepEqual({...actual,practice:actual.practice.filter(q=>!pcIds.has(q.id)&&!espQIds.has(q.id)),cards:actual.cards.filter(x=>!added.includes(x.id)&&!espFIds.has(x.id))},baseline);
   const evidence=await p.evaluate(()=>AGUPractice.catalog(Q,D).map(({code,items})=>({
    code,
    count:items.filter(q=>q.type==='ce'||q.type==='mc').length,
    eligible:items.filter(isPracticeObjective).length,
    sample:items.filter(q=>q.type==='mc'||q.type==='ce').find(q=>q.id!=='AUT240-ADM-001')
   })));
   A.equal(evidence.length,17);A.ok(evidence.every(e=>e.count>0&&e.count===e.eligible&&e.sample));
   const allSamples=evidence.map(x=>x.sample);
   const optional=baseline.practice.find(x=>x.id==='AUT240-ADM-002');
   const samples=width===390?allSamples.concat(optional):[allSamples.find(x=>x.type==='ce'),optional];
   const count=evidence.reduce((n,e)=>n+e.count,0);
   await p.evaluate(()=>AGUReview.deckStart('CON-06'));
   const beforeRecords=await records(p);
   for(const q of samples){
    A.equal(await p.evaluate(({topic,id})=>{startQuiz(topic,id);return current.id},{topic:q.topic,id:q.id}),q.id);
    A.equal(await p.locator('.feedback').count(),0);
    const chosen=q===optional?0:(width===1280?q.right:(q.right+1)%q.opts.length);
    const button=p.locator('.options button').nth(chosen);
    if(width<=430)await button.tap();else await button.press('Space');
    A.equal(await p.locator('.feedback').count(),0);
    await p.getByRole('button',{name:'Conferir resposta'}).press('Enter');
    const result=p.locator('#praticar-fato-decisivo'), text=await result.innerText();
    const key=q.type==='mc'?'A correta é '+String.fromCharCode(65+q.right)+'.':'Gabarito: '+q.opts[q.right]+'.';
    A.equal(text,(chosen===q.right?'Você acertou. ':'Resposta incorreta. ')+key);
    A.equal(await result.evaluate(e=>document.activeElement===e),true);
    A.ok(await result.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<innerHeight&&e.contains(document.elementFromPoint(r.left+4,r.top+r.height/2))}));
    A.ok(await p.locator('.feedback').getByText(q.why,{exact:true}).first().isVisible());
    if(q===optional)A.ok(await p.getByText('Por que A não funciona:',{exact:true}).isVisible());
    if(q.type==='ce')A.equal(await p.locator('.feedback').getByText(/^Por que [A-E] não funciona:/).count(),0);
    const now=await records(p),last=now.attempts.at(-1);
    A.deepEqual([last.question,last.selected,last.correct],[q.id,chosen,chosen===q.right]);
    A.equal(now.srs,beforeRecords.srs);
   }
   const withAttempts=await records(p);
   const draft=baseline.practice.find(q=>q.type==='open'&&!q.opts);
   A.ok(draft);
   await p.evaluate(({id,topic})=>startQuiz(topic,id),draft);
   await p.locator('#openAnswer').fill('Uma resposta aberta para conferir o fluxo sintético de estudo.');
   await p.getByRole('button',{name:'Guardar rascunho sem pontuar'}).click();
   A.equal(await p.locator('#praticar-fato-decisivo').count(),0);
   const after=await records(p);
   A.equal(after.attempts.at(-1).correct,null);
   A.deepEqual(after.attempts.slice(0,-1),withAttempts.attempts);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await p.reload();A.deepEqual(await records(p),after);
   A.deepEqual(errors,[]);
   console.log('UX_CORRECAO02_BROWSER_OK',width,evidence.length,count,samples.length,'sem alteração do banco ou histórico');
   await p.close();
  }
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
