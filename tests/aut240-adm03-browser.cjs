'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const {rows,d}=require('./aut240-adm03-validacao.cjs');
const restore=require('./aut240-adm03-historico.cjs');
const pc04=require('./aut240-pc04-validacao.cjs').rows,pcIds=new Set(pc04.map(q=>q.id));
const root=path.resolve(__dirname,'..'),ids=new Set(rows.map(q=>q.id));
const live=process.env.AGU_AUT240_ADM03_URL;
const {civ,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp02}=require('./amb-piloto-001-counts.cjs');
const withPay=s=>{
 if(esp02.questions){
  for(const kind of ['questoes-autorais','flashcards']){
   const prior='<script src="dados/'+kind+'-esp-ia01a.js"></script>',current='<script src="dados/'+kind+'-esp-ia02.js"></script>';
   A.equal(s.split(prior).length,2,'ESP-IA-01A anterior presente');
   A.ok(!s.includes(current),'ESP-IA-002 foi retirado apenas na projeção histórica');
   s=s.replace(prior,prior+'\n'+current);
   A.equal(s.split(current).length,2);
  }
 }
 if(df2.cards&&!s.includes(df2.asset))s=s.replace('<script src="dados/flashcards-tjdft-df001.js"></script>','$&\n<script src="'+df2.asset+'"></script>');
 if(df4.cards&&!s.includes(df4.asset))s=s.replace('<script src="'+df2.asset+'"></script>','$&\n<script src="'+df4.asset+'"></script>');
 if(df3.cards&&!s.includes(df3.asset))s=s.replace('<script src="'+df4.asset+'"></script>','$&\n<script src="'+df3.asset+'"></script>');
 if(df6.cards&&!s.includes(df6.asset))s=s.replace('<script src="'+df3.asset+'"></script>','$&\n<script src="'+df6.asset+'"></script>');
 if(df7.cards&&!s.includes(df7.asset))s=s.replace('<script src="'+df6.asset+'"></script>','$&\n<script src="'+df7.asset+'"></script>');
 if(df8.cards&&!s.includes(df8.asset))s=s.replace('<script src="'+df7.asset+'"></script>','$&\n<script src="'+df8.asset+'"></script>');
 if(df9.cards&&!s.includes(df9.asset))s=s.replace('<script src="'+df8.asset+'"></script>','$&\n<script src="'+df9.asset+'"></script>');
 if(df10.cards&&!s.includes(df10.asset))s=s.replace('<script src="'+df9.asset+'"></script>','$&\n<script src="'+df10.asset+'"></script>');
 if(fin.cards&&!s.includes(fin.asset))s=s.replace('<script src="'+df10.asset+'"></script>','$&\n<script src="'+fin.asset+'"></script>');
 return civ.pagIds.length?s.replace(/(<script src="revisao-inteligente\.js[^"]+"><\/script>)/,'<script src="dados/flashcards-civ-pag03.js"></script>\n$1'):s;
};
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const sha=b=>C.createHash('sha256').update(b).digest('hex');
const state=p=>p.evaluate(()=>({
 questions:Array.from(Q),cards:AGUReview.searchCards(),decks:AGUReview.deckList(),deck:AGUReview.deckSession(),
 official:AGUCurrentQuestions.items,review:localStorage.getItem('agu_quiz_revisao_inteligente_v1'),
 history:JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers||[]
}));
(async()=>{
 A.equal(rows.length,6);
 const srv=live?{base:live,close(){}}:await u.server(root);
 if(live){
  A.equal(live,'https://talksxb.github.io/agu-quiz/');
  let err;
  for(let j=0;j<12;j++){
   try{
    for(const [file,expected] of [['index.html',d.index.after],[d.path,d.scriptSha256]]){
     const target=new URL(file,live);target.searchParams.set('adm03',expected.slice(0,15));
     const r=await fetch(target,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,file);
     const body=Buffer.from(await r.arrayBuffer());
     const projected=file==='index.html'?require('./ux-correcao01-historico.cjs')(body.toString('utf8'),file):body;
     A.equal(sha(projected),expected,file);
    }
    err=null;break;
   }catch(e){err=e;await new Promise(r=>setTimeout(r,2500));}
  }
  if(err)throw err;
  console.log('AUT240_ADM03_PAGES_BYTES_OK 2');
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  const url=new URL('index.html?abrir=praticar&tema='+encodeURIComponent(d.topic),srv.base).href;
  const baseline=await b.newPage();
  let beforeHtml=restore(fs.readFileSync(path.join(root,'index.html'),'utf8'),'index.html');
  if(civ.formacao){
   const f=require('./fixtures/civ-formacao04-projection.json');
   beforeHtml=beforeHtml.replace(/<script src="revisao-inteligente\.js[^"]+"><\/script>/,'<script src="'+f.asset+'"></script>\n<script src="revisao-inteligente.js?v='+f.version+'"></script>');
   A.equal(beforeHtml.split(f.asset).length,2,'conservar o lote Civil na comparação isolada');
  }
  await baseline.route('**/index.html?abrir=praticar&tema=*',r=>r.fulfill({body:withPay(beforeHtml),contentType:'text/html;charset=utf-8'}));
  await baseline.goto(url);await baseline.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
  const old=await state(baseline);await baseline.close();
  const {dh05Count:dh05,ppPartCount,adm07Count}=require('./enap-piso-validacao.cjs');
  A.equal(old.questions.filter(q=>q.reviewCode==='AUT240-DH05').length,dh05);
  A.equal(old.questions.length,248+esp02.questions+dh05+ppPartCount+adm07Count);A.equal(old.cards.length,253+esp02.cards+civ.pagIds.length+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards)+civ.formacao);
  A.equal(old.questions.filter(q=>rows.some(x=>x.id===q.id||normalize(x.stem)===normalize(q.stem))).length,0);
  A.equal(old.questions.filter(q=>/^AUT240-(PP|CIV|DIG)-\d{3}$/.test(q.id)).length,22);
  for(const width of [320,390,430,1280]){
   const p=await b.newPage({viewport:{width,height:820},isMobile:width<=430,hasTouch:width<=430});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   A.equal(await p.locator('#praticar-disc').inputValue(),'ADM');
   A.equal(await p.locator('#qtopic').inputValue(),d.topic);
   const before=await state(p);
   A.equal(before.questions.length,old.questions.length+rows.length+pc04.length);
   A.deepEqual(before.questions.filter(q=>pcIds.has(q.id)),pc04);
   A.deepEqual(before.questions.filter(q=>!ids.has(q.id)&&!pcIds.has(q.id)),old.questions);
   A.deepEqual(before.questions.filter(q=>ids.has(q.id)),rows);
   A.equal(new Set(before.questions.map(q=>q.id)).size,before.questions.length);
   A.deepEqual(before.cards,old.cards);A.deepEqual(before.decks,old.decks);A.deepEqual(before.official,old.official);
   await p.evaluate(()=>AGUReview.deckStart('CON-06'));
   await p.selectOption('#qtopic','ADM/Atos administrativos');
   await p.locator('.option').first().click();await p.getByRole('button',{name:'Conferir resposta'}).click();
   const seed=await state(p),first=seed.history[0];A.ok(first.question&&!ids.has(first.question));
   for(const q of rows){
    await p.selectOption('#praticar-format',q.type);await p.selectOption('#qtopic',q.topic);
    A.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id),q.id),true);
    A.equal(await p.locator('.question-title').innerText(),q.stem);
    A.deepEqual(await p.locator('.options button').allInnerTexts(),q.opts.map((s,i)=>(q.type==='mc'?String.fromCharCode(65+i)+'. ':'')+s));
    A.equal(await p.locator('.feedback').count(),0);
    const chosen=q===rows[0]?(q.right+1)%q.opts.length:q.right;
    const sel=p.locator('.option').nth(chosen);
    if(width<=430)await sel.tap();else await sel.press('Space');
    A.equal(await p.locator('.feedback').count(),0);
    await p.getByRole('button',{name:'Conferir resposta'}).press('Enter');
    const comment=p.locator('.feedback').getByText(q.why,{exact:true}).first();
    const full=p.locator('.feedback').getByText('Ver comentário completo e fonte',{exact:true});
    if(q.id==='AUT240-ADM-001'&&await full.isVisible()){
     A.equal(await comment.isVisible(),false);
     await full.click();
    }
    A.ok(await comment.isVisible());
    const last=(await state(p)).history.at(-1);
    A.deepEqual([last.question,last.selected,last.correct],[q.id,chosen,chosen===q.right]);
    A.ok((await p.locator('.feedback a').evaluateAll(xs=>xs.map(e=>e.getAttribute('href')))).includes(q.source.url));
    A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
   await p.reload();await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   const after=await state(p);A.equal(after.history.length,7);A.deepEqual(after.history[0],first);
   A.deepEqual(after.history.slice(1).map(x=>x.question),rows.map(x=>x.id));A.deepEqual(after.deck,seed.deck);
   A.equal(after.review,seed.review);A.deepEqual(after.cards,old.cards);A.deepEqual(after.official,old.official);A.deepEqual(errors,[]);
   console.log('AUT240_ADM03_BROWSER_OK',width,old.questions.length,after.questions.length,after.cards.length,rows.length);
   await p.close();
  }
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
