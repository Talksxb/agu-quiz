'use strict';
const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),{server}=require(path.join(root,'tests/aud-ux-browser-utils.cjs'));
const rows=require('./aut240-adm07-validacao.cjs').split(fs.readFileSync(path.join(root,'dados/questoes-autorais-enap-piso-pp.js'),'utf8')).rows,ids=new Set(rows.map(r=>r.id)),topic=rows[0].topic;
const script='dados/questoes-autorais-enap-piso-pp.js',asset=fs.readFileSync(path.join(root,script),'utf8');
const get=p=>p.evaluate(()=>({bank:Q,official:AGUCurrentQuestions.items,flash:AGUReview.searchCards(),srs:localStorage.getItem('agu_quiz_revisao_inteligente_v1'),attempts:JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers||[] }));
(async()=>{
 const live=process.env.AGU_ADM07_PAGES;
 const srv=live?{base:live,close(){}}:await server(root);
 if(live){A.equal(live,'https://talksxb.github.io/agu-quiz/');const resp=await fetch(new URL(script,live),{cache:'no-store'});A.equal(resp.status,200);A.deepEqual(Buffer.from(await resp.arrayBuffer()),Buffer.from(asset));}
 const l=new URL('index.html?'+new URLSearchParams({abrir:'praticar',tema:topic}),srv.base).href;
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
 for(const width of [320,390,430,1280]){
  const p=await b.newPage({viewport:{width,height:width===320?568:840},hasTouch:width<600});const errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.route(new URL(script,srv.base).href,r=>r.fulfill({status:200,contentType:'application/javascript',body:require('./aut240-adm07-validacao.cjs').split(asset).legacy}));
  await p.goto(l); await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
  await p.evaluate(()=>{if(!AGUReview.deckStart('CON-06'))throw Error('baralho ausente');AGUReview.reveal();if(!AGUReview.rate('lembrei'))throw Error('registro anterior ausente')});
  await p.locator('.option').first().click();await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter');
  const prior=await get(p);A.equal(prior.attempts.length,1);A.ok(prior.srs);
  const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  A.ok(rows.every(r=>!prior.bank.some(q=>q.id===r.id||norm(q.stem)===norm(r.stem))));
  if(width===320)for(const q of prior.bank.filter(q=>q.topic===topic||q.curricularIds?.includes('ADM-25')))console.log('COVERED',q.id,q.stem);
  await p.unroute(new URL(script,srv.base).href);
  await p.goto(l);await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
  A.equal(await p.locator('#praticar-disc').inputValue(),'ADM');A.equal(await p.locator('#qtopic').inputValue(),topic);
  const curr=await get(p);A.deepEqual(curr.bank.filter(q=>!ids.has(q.id)),prior.bank);A.deepEqual(curr.bank.filter(q=>ids.has(q.id)),rows);
  A.deepEqual([curr.official,curr.flash,curr.srs,curr.attempts],[prior.official,prior.flash,prior.srs,prior.attempts]);
  for(const [i,q] of rows.entries()){
   A.ok(await p.evaluate(id=>AGUAuthoredQuestions.forCode('ADM-25').some(x=>x.id===id)&&AGUAuthoredQuestions.open(id,true),q.id));
   A.equal(await p.locator('.question-title').innerText(),q.stem);
   A.deepEqual(await p.locator('.options button').allInnerTexts(),q.opts.map((o,j)=>String.fromCharCode(65+j)+'. '+o));
   const form=p.getByRole('button',{name:'Conferir resposta',exact:true});
   A.equal(await form.isEnabled(),false);A.equal(await p.locator('.feedback').count(),0);
   const chosen=i%2===0?(q.right+1)%5:q.right;
   const opt=p.locator('.option').nth(chosen);if(width<600)await opt.tap();else await opt.press('Space');
   A.equal(await p.locator('.feedback').count(),0);await form.press('Enter');
   A.equal(await p.locator('#praticar-fato-decisivo').innerText(),(chosen===q.right?'Você acertou. ':'Resposta incorreta. ')+'A correta é '+String.fromCharCode(65+q.right)+'.');
   if(chosen!==q.right)A.ok(await p.getByText("Por que "+"ABCDE"[chosen]+" não funciona:",{exact:true}).isVisible());
   A.equal(await p.locator('.feedback').getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
   const a=(await get(p)).attempts.at(-1);A.deepEqual([a.question,a.curricular_id,a.selected,a.correct],[q.id,'ADM-25',chosen,chosen===q.right]);A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  const after=await get(p);await p.reload();const saved=await get(p);
  A.equal(saved.attempts.length,5);A.deepEqual(saved.attempts,after.attempts);A.deepEqual(saved.attempts[0],prior.attempts[0]);A.deepEqual([saved.official,saved.flash,saved.srs],[prior.official,prior.flash,prior.srs]);A.deepEqual(errors,[]);await p.close();
  console.log('AUT240_ADM07_BROWSER_OK',width,prior.bank.length,saved.bank.length,'4 questões/5 tentativas');
 }
 }finally{await b.close();await srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
