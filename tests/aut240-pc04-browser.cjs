'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const {rows,d}=require('./aut240-pc04-validacao.cjs'),restore=require('./aut240-pc04-historico.cjs');
const root=path.resolve(__dirname,'..'),ids=new Set(rows.map(q=>q.id)),live=process.env.AGU_AUT240_PC04_URL;
const sha=b=>C.createHash('sha256').update(b).digest('hex'),priorHtml=restore(fs.readFileSync(path.join(root,'index.html'),'utf8'),'index.html');
const civ04=require('./fixtures/civ-formacao04-projection.json');
const overlayTag='<script src="'+civ04.asset+'"></script>';
const hasCivil=fs.readFileSync(path.join(root,'index.html')).includes(overlayTag);
const priorVersion='<script src="revisao-inteligente.js?v=20261213-tjdft-df004"></script>';
const priorCivilOnly=hasCivil?priorHtml.replace(priorVersion,overlayTag+'\n<script src="revisao-inteligente.js?v='+civ04.version+'"></script>'):priorHtml;
const {df3,df6,df7,df8,df9,df10,fin,esp02}=require('./amb-piloto-001-counts.cjs');
const priorWithCivilBase=[df8,df9,df10,fin,df7,df6,df3].filter(lot=>lot.cards).reduce((html,lot)=>html.replace(overlayTag,overlayTag+'\n<script src="'+lot.asset+'"></script>'),priorCivilOnly);
const priorWithCivil=esp02.questions?['questoes-autorais','flashcards'].reduce((html,kind)=>{
 const prior='<script src="dados/'+kind+'-esp-ia01a.js"></script>',current='<script src="dados/'+kind+'-esp-ia02.js"></script>';
 A.equal(html.split(prior).length,2);A.ok(!html.includes(current));
 const result=html.replace(prior,prior+'\n'+current);A.equal(result.split(current).length,2);return result;
},priorWithCivilBase):priorWithCivilBase;
if(df3.cards)A.equal(priorWithCivil.split(df3.asset).length,2,'conservar DF-003 na comparação isolada');
if(hasCivil)A.equal(priorWithCivil.split(overlayTag).length,2,'overlay posterior não altera o delta de questões');
const key='agu_quiz_mvp1_2026',srs='agu_quiz_revisao_inteligente_v1';
const get=p=>p.evaluate(([key,srs])=>({ Q, cards:AGUReview.searchCards(), decks:AGUReview.deckList(), official:AGUCurrentQuestions.items,
 state:JSON.parse(localStorage.getItem(key)||'{}'), review:localStorage.getItem(srs) }),[key,srs]);
const entry=async(p,q,old=false)=>{
 const form=p.getByRole('button',{name:'Conferir resposta',exact:true});
 if(old){
  await p.selectOption('#praticar-disc','ADM');await p.selectOption('#qtopic','ADM/Atos administrativos');
 }else{
  A.equal(await p.evaluate(([code,id])=>AGUAuthoredQuestions.forCode(code).some(x=>x.id===id),[q.curricularIds[0],q.id]),true);
  A.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id,true),q.id),true);
  A.equal(await p.locator('.question-title').innerText(),q.stem);
  A.deepEqual(await p.locator('.options button').allInnerTexts(),q.opts.map((a,i)=>String.fromCharCode(65+i)+'. '+a));
 }
 return form;
};
(async()=>{
 A.equal(rows.length,d.baseline.delta);A.equal(sha(priorHtml),d.index.before);
 const srv=live?{base:live,close(){}}:await u.server(root);
 if(live){
  A.equal(live,'https://talksxb.github.io/agu-quiz/');
  const html=fs.readFileSync(path.join(root,'index.html'));
  A.equal(sha(require('./leitor-aa02-historico.cjs')(html,'index.html')),d.index.after);
  const expected={'index.html':sha(html),[d.path]:d.scriptSha256};
  let last;
  for(let i=0;i<12;i++){
   try{
    for(const [f,h] of Object.entries(expected)){
     const r=await fetch(new URL(f+'?aut240pc04='+h.slice(0,15),live),{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,f);A.equal(sha(Buffer.from(await r.arrayBuffer())),h,f);
    }
    last=null;break;
   }catch(e){last=e;await new Promise(r=>setTimeout(r,2500));}
  }
  if(last)throw last;
  console.log('AUT240_PC04_PAGES_BYTES_OK 2');
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  const url=new URL('index.html?'+new URLSearchParams({abrir:'praticar',tema:d.topic}),srv.base).href;
  for(const width of [320,390,430,1280]){
   const mobile=width<=430;
   const p=await b.newPage({viewport:{width,height:width===320?568:840},isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:process.env.AGU_AUT240_PC04_PROXY==='1'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   // Apenas o predecessor autenticado usa uma sobreposição. O candidato vem da URL de teste real.
   const prior=r=>r.fulfill({body:priorWithCivil,contentType:'text/html;charset=utf-8'});
   await p.route(url,prior);A.equal((await p.goto(url)).status(),200);
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   const baseline=await get(p);const {dh05Count:dh05,ppPartCount,adm07Count}=require('./enap-piso-validacao.cjs');
   A.equal(baseline.Q.filter(q=>q.reviewCode==='AUT240-DH05').length,dh05);
   A.equal(baseline.Q.length,d.baseline.runtime+esp02.questions+dh05+ppPartCount+adm07Count);
   A.equal(baseline.Q.filter(q=>q.type==='mc'||q.type==='ce').length,d.baseline.objective+esp02.questions+dh05+ppPartCount+adm07Count);
   A.equal(baseline.Q.filter(q=>ids.has(q.id)).length,0);
   A.equal(baseline.Q.filter(q=>/^AUT240-(PP|CIV|DIG|ADM)-\d{3}$/.test(q.id)).length,d.baseline.series+adm07Count);
   A.deepEqual(baseline.Q.filter(q=>q.reviewCode==="AUT240-ADM07").map(q=>q.id),adm07Count?require("./aut240-adm07-validacao.cjs").d.ids:[]);
   await p.evaluate(()=>{if(!AGUReview.deckStart('CON-06'))throw Error('sem baralho anterior');AGUReview.reveal();if(!AGUReview.rate('lembrei'))throw Error('sem tentativa SRS anterior')});
   const oldEntry=await entry(p,null,true);
   await p.locator('.option').first().click();await oldEntry.press('Enter');
   const seed=await get(p),old=seed.state.answers[0];A.ok(old.question&&!ids.has(old.question));A.ok(seed.review);
   await p.unroute(url,prior);A.equal((await p.goto(url)).status(),200);
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   A.equal(await p.locator('#praticar-disc').inputValue(),'PC');A.equal(await p.locator('#qtopic').inputValue(),d.topic);
   const actual=await get(p);
   A.deepEqual(actual.Q.filter(x=>!ids.has(x.id)),baseline.Q);
   A.deepEqual(actual.Q.filter(x=>ids.has(x.id)),rows);
   A.equal(new Set(actual.Q.map(q=>q.id)).size,baseline.Q.length+rows.length);
   A.deepEqual([actual.official,actual.cards,actual.decks],[seed.official,seed.cards,seed.decks]);
   A.deepEqual(actual.state.answers,seed.state.answers);A.equal(actual.review,seed.review);
   for(const q of rows){
    const form=await entry(p,q);
    A.equal(await p.locator('.feedback').count(),0);A.equal(await form.isEnabled(),false);
    const chosen=(q.id==='AUT240-PC-004'||q===rows[0])?(q.right+1)%5:q.right;
    const btn=p.locator('.option').nth(chosen);if(mobile)await btn.tap();else await btn.press('Space');
    A.equal(await p.locator('.feedback').count(),0);
    await form.press('Enter');
    A.equal(await p.locator('#praticar-fato-decisivo').innerText(),(chosen===q.right?'Você acertou. ':'Resposta incorreta. ')+'A correta é '+String.fromCharCode(65+q.right)+'.');
    A.ok(await p.locator('.feedback').getByText(q.why,{exact:true}).isVisible());
    if(chosen!==q.right)A.ok(await p.getByText('Por que '+String.fromCharCode(65+chosen)+' não funciona:',{exact:true}).isVisible());
    A.equal(await p.locator('.feedback').getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
    const attempt=(await get(p)).state.answers.at(-1);
    A.deepEqual([attempt.question,attempt.curricular_id,attempt.selected,attempt.correct],[q.id,q.curricularIds[0],chosen,chosen===q.right]);
    A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
   const recorded=(await get(p)).state.answers;A.equal(recorded.length,1+rows.length);A.deepEqual(recorded[0],old);
   await p.reload();const ending=await get(p);
   A.deepEqual(ending.state.answers,recorded);
   A.equal(ending.review,seed.review);A.deepEqual([ending.official,ending.cards,ending.decks],[seed.official,seed.cards,seed.decks]);
   A.deepEqual(errors,[]);await p.close();
   console.log('AUT240_PC04_BROWSER_OK',width,baseline.Q.length,ending.Q.length,ending.cards.length,rows.length);
  }
 }finally{await b.close();await srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
