'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),P=require('node:path'),vm=require('node:vm');
const u=require('./aud-ux-browser-utils.cjs'),{chromium}=require('playwright');
const R=P.resolve(__dirname,'..'),{rows,activeFiles,evidence}=require('./enap-piso-validacao.cjs');
const {civ,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp01a,esp01aFiles,esp02,esp02Files}=require('./amb-piloto-001-counts.cjs');
const oldAut240=require('./aut240-lote02-validacao.cjs'),adm=require('./aut240-adm03-validacao.cjs'),pc04=require('./aut240-pc04-validacao.cjs');
const aut240={rows:[...oldAut240.rows,...adm.rows,...pc04.rows],activeFiles:[...oldAut240.activeFiles,...adm.activeFiles,...pc04.activeFiles]},aut240Ids=new Set(aut240.rows.map(q=>q.id));
const complementIds=(k,n)=>Array.from({length:n},(_,i)=>'ESP-IA-01A-'+k+String(i+1).padStart(2,'0'));
const ids02=(k,n)=>Array.from({length:n},(_,i)=>'ESP-IA-002-'+k+String(i+1).padStart(2,'0'));
const compQ=[...complementIds('Q',esp01a.questions),...ids02('Q',esp02.questions)],compF=[...complementIds('F',esp01a.cards),...ids02('F',esp02.cards)];
const isActualCompQ=q=>q.id.startsWith('ESP-IA-01A-')||q.reviewCode==='ESP-IA-01A'||q.reviewCode==='ESP-IA-002'||q.id.startsWith('ESP-IA-002-');
const isActualCompF=x=>x.id.startsWith('ESP-IA-01A-')||x.code==='ESP-IA-01A'||x.code==='ESP-IA-002'||x.id.startsWith('ESP-IA-002-');
const known=new Set(rows.map(q=>q.id)),label={CIV:'Direito Civil',DIG:'Direito Digital',DH:'Direitos Humanos',PP:'Políticas Públicas',FH:'Formação Humanística',CON:'Direito Constitucional'};
const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
(async()=>{
 const live=process.env.AGU_ENAP_PISO_URL;
 const host=live?{base:live,close(){}}:await u.server(R),url=new URL('index.html?abrir=praticar',host.base).href;
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox'],...(live&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const safe=async p=>await p.evaluate(()=>({Q,store:localStorage.getItem('agu_quiz_mvp1_2026'),decks:AGUReview.deckList(),cards:AGUReview.searchCards(),count:AGUReview.deck().flashcards}));
 try{
  const base=await browser.newPage({ignoreHTTPSErrors:!!live});
  if(live)for(const asset of ['index.html',...activeFiles,...aut240.activeFiles,...(esp01a.questions?esp01aFiles:[]),...(esp02.questions?esp02Files:[]),...(df.cards?['dados/flashcards-tjdft-df001.js']:[]),...(df2.cards?[df2.asset]:[]),...(df4.cards?[df4.asset]:[])]){
   const target=new URL(asset,host.base);target.searchParams.set('checkPiso',Date.now());
   const r=await base.request.get(target.href);a.equal(r.status(),200,asset);a.deepEqual(await r.body(),fs.readFileSync(P.join(R,asset)),asset);
  }
  for(const file of [...activeFiles,...aut240.activeFiles])await base.route('**/'+file,r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
  await base.goto(url);const orig=await safe(base);
  const aQ=orig.Q.filter(isActualCompQ),aF=orig.cards.filter(isActualCompF);
  a.deepEqual(aQ.map(q=>q.id),compQ);a.deepEqual(aF.map(c=>c.id),compF);
  a.ok(aQ.every(q=>q.complementary===true&&q.notOfficial===true&&q.curricularIds.length===0));
  a.ok(aF.every(c=>['ESP-IA-01A','ESP-IA-002'].includes(c.code)));
  a.equal(orig.Q.filter(q=>!isActualCompQ(q)).length,168);
  const civ04Ids=civ.formacao?Object.keys(require('./fixtures/civ-formacao04-projection.json').cardRoutes):[];
  a.deepEqual(orig.cards.filter(c=>civ04Ids.includes(c.id)).map(c=>[c.id,c.code]),civ04Ids.map(id=>[id,'CIV-19']));
  const civilIds=[...Array.from({length:civ.mora},(_,i)=>'fc-civ-mora-001-0'+(i+1)),...civ.pagIds];
  const actualCivil=orig.cards.filter(c=>c.id.startsWith('fc-civ-mora-001-')||civ.pagIds.includes(c.id));
  a.deepEqual(actualCivil.map(c=>c.id),civilIds);a.ok(actualCivil.every(c=>c.code==='CIV-18'));
  const isDf=c=>c.id.startsWith('tjdft-df-cand-');
  a.deepEqual(orig.cards.filter(isDf).map(c=>c.id),df.ids);
  a.deepEqual(orig.cards.filter(c=>df2.ids.includes(c.id)).map(c=>c.id),df2.ids);
  a.deepEqual(orig.cards.filter(c=>df4.ids.includes(c.id)).map(c=>c.id),df4.ids);
  a.equal(orig.cards.filter(c=>!isActualCompF(c)&&!civilIds.includes(c.id)&&!civ04Ids.includes(c.id)&&!isDf(c)&&!df2.ids.includes(c.id)&&!df4.ids.includes(c.id)&&!df3.ids.includes(c.id)&&!df6.ids.includes(c.id)&&!df7.ids.includes(c.id)&&!df8.ids.includes(c.id)&&!df9.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)).length,228);
  a.equal(orig.count,228+esp01a.cards+esp02.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
  a.equal(orig.decks.filter(d=>d.code==='ESP-IA-01A').length,esp01a.decks);a.equal(orig.decks.filter(d=>d.code==='ESP-IA-002').length,esp02.decks);
  await base.close();
  a.equal(new Set(rows.map(q=>norm(q.stem))).size,rows.length);
  a.equal(rows.filter(q=>orig.Q.some(o=>norm(o.stem)===norm(q.stem))).length,0,'sem sombra literal no banco publicado');
  for(const width of [320,390,1280]){
   const p=await browser.newPage({viewport:{width,height:810},hasTouch:width<=430,isMobile:width<=430,ignoreHTTPSErrors:!!live}); p.setDefaultTimeout(10000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const actual=await safe(p);a.equal(actual.Q.length,168+rows.length+esp01a.questions+esp02.questions+aut240.rows.length);a.deepEqual(actual.Q.filter(q=>aut240Ids.has(q.id)),aut240.rows);a.deepEqual(actual.Q.filter(q=>!known.has(q.id)&&!aut240Ids.has(q.id)),orig.Q);a.deepEqual(actual.decks,orig.decks);a.deepEqual(actual.cards,orig.cards);a.equal(actual.count,orig.count);a.equal(actual.store,orig.store);
   a.equal(new Set(actual.Q.map(q=>q.id)).size,actual.Q.length);
   await p.evaluate(()=>AGUReview.deckStart('CON-06'));
   const legacyReview=await p.evaluate(()=>AGUReview.deckSession());a.equal(legacyReview.code,'CON-06');
   await p.selectOption('#praticar-disc','ADM');
   await p.selectOption('#qtopic','ADM/Atos administrativos');
   await p.locator('.option').first().click();await p.getByRole('button',{name:'Conferir resposta'}).click();
   const first=await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')).answers[0]);a.ok(first.question);
   let tested=0;
   for(const [d,name] of Object.entries(label)){
    const inp=p.locator('#praticar-disc');await inp.selectOption(d);
    a.equal(await inp.locator('option:checked').textContent(),name);
    const topics=[...new Set(rows.filter(q=>q.topic.startsWith(d+'/')).map(q=>q.topic))];
    for(const topic of topics){
     await p.selectOption('#qtopic',topic);
     const qs=rows.filter(q=>q.topic===topic);
     for(const q of width===390?qs:qs.slice(0,1)){
      a.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id),q.id),true);
      await p.getByText(q.stem,{exact:true}).waitFor();
      a.equal(await p.locator('.feedback').count(),0);
      await p.locator('.option').nth(q.right).click();await p.getByRole('button',{name:'Conferir resposta'}).click();
      await p.locator('.feedback').getByText(q.why,{exact:true}).first().waitFor();
      a.equal(await p.locator('.feedback a').first().getAttribute('href'),q.source.url);
      const last=await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')).answers.at(-1));
      a.deepEqual([last.question,last.correct],[q.id,true]);tested++;
     }
    }
   }
   for(const id of Object.keys(evidence)){
    const q=orig.Q.find(x=>x.id===id);a.ok(q);
    await p.evaluate(({topic,id})=>startQuiz(topic,id),q);
    await p.getByText(q.stem,{exact:true}).waitFor();a.equal(await p.locator('.feedback').count(),0);
    await p.locator('.option').nth(q.right).click();await p.getByRole('button',{name:'Conferir resposta'}).click();
    a.equal(await p.locator('.feedback a').first().getAttribute('href'),evidence[id].url);tested++;
   }
   await p.reload();
   const after=await safe(p),saved=JSON.parse(after.store);
   a.deepEqual(saved.answers[0],first);a.equal(saved.answers.length,1+tested);
   a.deepEqual(await p.evaluate(()=>AGUReview.deckSession()),legacyReview);a.deepEqual(after.cards,orig.cards);a.equal(after.count,orig.count);
   a.deepEqual(errors,[]);a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   console.log('ENAP_PISO_BROWSER_OK',width,'tested',tested,'bank',after.Q.length,'cards',228+esp01a.cards+esp02.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   await p.close();
  }
 }finally{await browser.close();host.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
