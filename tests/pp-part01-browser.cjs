'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),{server}=require('./aud-ux-browser-utils.cjs');
const {d,split}=require('./pp-part01-validacao.cjs');
const asset=fs.readFileSync(path.join(root,d.asset)),{legacy,rows}=split(asset.toString('utf8'));
const adm=require("./aut240-adm07-validacao.cjs").split(asset.toString("utf8"));
const ids=new Set(rows.map(x=>x.id)),dataKey='agu_quiz_mvp1_2026',revKey='agu_quiz_revisao_inteligente_v1';
assert.equal(ids.size,2);
const get=p=>p.evaluate(([dataKey,revKey])=>({
 questions:Q,official:AGUCurrentQuestions.items,cards:AGUReview.searchCards(),decks:AGUReview.deckList(),
 attempts:JSON.parse(localStorage.getItem(dataKey)||'{}').answers||[],srs:localStorage.getItem(revKey)
}),[dataKey,revKey]);
(async()=>{
 const live=process.env.AGU_PP_PART01_URL;
 const srv=live?{base:live,close(){}}:await server(root);
 const url=new URL('index.html?'+new URLSearchParams({abrir:'praticar',tema:rows[0].topic,v:'pp-part01-verificado'}),srv.base).href;
 const target=new URL(d.asset,srv.base).href;
 const legacyAsset='**/'+d.asset;
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox'],...(live&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 try{
  for(const width of [320,390,430,1280]){
   const mobile=width<=430;
   const p=await b.newPage({viewport:{width,height:width===320?568:840},isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:!!live});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   if(width===320){
    const res=await p.request.get(target+'?validar='+Date.now());
    assert.equal(res.status(),200);assert.deepEqual(await res.body(),asset);
   }
   await p.route(legacyAsset,r=>r.fulfill({status:200,body:legacy+adm.delta,contentType:'application/javascript;charset=utf-8'}));
   await p.goto(url);
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   await p.evaluate(()=>{if(!AGUReview.deckStart('CON-06'))throw Error('baralho anterior ausente');AGUReview.reveal();if(!AGUReview.rate('lembrei'))throw Error('registro anterior ausente')});
   await p.locator('.option').first().click();
   await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter');
   const prior=await get(p),seen=prior.questions.filter(q=>q.topic?.startsWith('PP/')&&['ce','mc'].includes(q.type));
   assert.equal(seen.length,10);assert.equal(prior.attempts.length,1);assert.ok(prior.srs);assert.ok(prior.cards.length>0);
   assert.equal(prior.questions.filter(x=>ids.has(x.id)).length,0);
   const names=new Set(prior.questions.map(q=>q.stem?.normalize('NFC').trim().toLowerCase()));
   assert.ok(rows.every(q=>!names.has(q.stem.normalize('NFC').trim().toLowerCase())));
   await p.unroute(legacyAsset);
   await p.goto(url);
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   assert.equal(await p.locator('#praticar-disc').inputValue(),'PP');
   assert.equal(await p.locator('#qtopic').inputValue(),rows[0].topic);
   const state=await get(p);
   assert.equal(state.questions.filter(q=>q.topic?.startsWith('PP/')&&['ce','mc'].includes(q.type)).length,12);
   assert.deepEqual(state.questions.filter(x=>!ids.has(x.id)),prior.questions);
   assert.deepEqual(state.questions.filter(x=>ids.has(x.id)),rows);
   assert.deepEqual([state.official,state.cards,state.decks,state.attempts,state.srs],[prior.official,prior.cards,prior.decks,prior.attempts,prior.srs]);
   for(const [i,q] of rows.entries()){
    assert.ok(await p.evaluate(([id,code])=>AGUAuthoredQuestions.forCode(code).some(x=>x.id===id)&&AGUAuthoredQuestions.open(id,true),[q.id,q.curricularIds[0]]));
    assert.equal(await p.locator('.question-title').innerText(),q.stem);
    assert.deepEqual(await p.locator('.options button').allInnerTexts(),q.opts.map((o,j)=>String.fromCharCode(65+j)+'. '+o));
    const form=p.getByRole('button',{name:'Conferir resposta',exact:true});
    assert.equal(await form.isEnabled(),false);assert.equal(await p.locator('.feedback').count(),0);
    const chosen=i%2===0?(q.right+1)%5:q.right;
    const opt=p.locator('.option').nth(chosen);if(mobile)await opt.tap();else await opt.press('Space');
    assert.equal(await p.locator('.feedback').count(),0);
    await form.press('Enter');
    assert.equal(await p.locator('#praticar-fato-decisivo').innerText(),(chosen===q.right?'Você acertou. ':'Resposta incorreta. ')+'A correta é '+String.fromCharCode(65+q.right)+'.');
    assert.ok(await p.locator('.feedback').getByText(q.why.split('\n').join(' '),{exact:true}).isVisible());
    if(chosen!==q.right)assert.ok(await p.getByText('Por que '+String.fromCharCode(65+chosen)+' não funciona:',{exact:true}).isVisible());
    assert.equal(await p.locator('.feedback').getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
    const a=(await get(p)).attempts.at(-1);
    assert.deepEqual([a.question,a.curricular_id,a.selected,a.correct],[q.id,q.curricularIds[0],chosen,chosen===q.right]);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
   }
   const after=await get(p);
   await p.reload();const reloaded=await get(p);assert.equal(reloaded.attempts.length,3);assert.deepEqual(reloaded.attempts,after.attempts);
   assert.deepEqual(reloaded.attempts[0],prior.attempts[0]);assert.equal(reloaded.srs,prior.srs);
   assert.deepEqual([reloaded.cards,reloaded.decks,reloaded.official],[prior.cards,prior.decks,prior.official]);
   assert.deepEqual(errors,[]);await p.close();
   console.log('PP_PART01_BROWSER_OK',width,'PP 10→12','banco',prior.questions.length,reloaded.questions.length,'baralhos',prior.decks.length,'cartoes',prior.cards.length,'2 novas/3 tentativas');
  }
 }finally{await b.close();await srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
