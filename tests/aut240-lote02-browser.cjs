'use strict';
const a=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const {rows,activeFiles,d}=require('./aut240-lote02-validacao.cjs');
const project=require('./aut240-lote02-historico.cjs');
const esp=require('./enap-tgpfh-cards-historico.cjs').restoreEspIa01a;
const {civ,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp01a,esp02}=require('./amb-piloto-001-counts.cjs');
const root=path.resolve(__dirname,'..'),norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ids=new Set(rows.map(q=>q.id));
const adm=require('./aut240-adm03-validacao.cjs');
const pc04=require('./aut240-pc04-validacao.cjs').rows,pcIds=new Set(pc04.map(q=>q.id));
const {dh05Count:dh05,ppPartCount,adm07Count}=require('./enap-piso-validacao.cjs');
const labels={CIV:'Direito Civil',DIG:'Direito Digital'};
const get=p=>p.evaluate(()=>({
 q:Array.from(Q),official:JSON.stringify(AGUCurrentQuestions.items), cards:AGUReview.searchCards(), decks:AGUReview.deckList(),
 progress:localStorage.getItem('agu_quiz_mvp1_2026'), count:AGUReview.deck().flashcards
}));
(async()=>{
 const host=await u.server(root),url=new URL('index.html?abrir=praticar',host.base).href;
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
  const legacy=await b.newPage();
  const history=project(esp(index,'index.html'),'index.html');
  a.equal(crypto.createHash('sha256').update(history).digest('hex'),d.baseIndexSha);
  for(const file of activeFiles)await legacy.route('**/'+file,r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
  await legacy.goto(url);await legacy.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
  const base=await get(legacy);a.equal(base.q.filter(q=>q.reviewCode==='AUT240-DH05').length,dh05);a.equal(base.q.length,228+esp01a.questions+esp02.questions+adm.rows.length+pc04.length+dh05+ppPartCount+adm07Count);a.deepEqual(base.q.filter(q=>pcIds.has(q.id)),pc04);a.equal(base.count,228+esp01a.cards+esp02.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
  a.deepEqual(base.cards.filter(x=>x.id.startsWith('tjdft-df-cand-')).map(x=>x.id),df.ids);
  a.equal(base.q.filter(x=>ids.has(x.id)).length,0);a.equal(base.q.filter(x=>rows.some(y=>norm(y.stem)===norm(x.stem))).length,0);
  await legacy.close();
  for(const width of [320,390,430,1280]){
   const p=await b.newPage({viewport:{width,height:820},hasTouch:width<=430,isMobile:width<=430});
   p.setDefaultTimeout(12000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const before=await get(p);a.equal(before.q.length,228+rows.length+esp01a.questions+esp02.questions+adm.rows.length+pc04.length+dh05+ppPartCount+adm07Count);a.equal(before.count,228+esp01a.cards+esp02.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   a.deepEqual(before.q.filter(q=>!ids.has(q.id)),base.q);a.deepEqual(before.q.filter(q=>ids.has(q.id)),rows);
   a.deepEqual(before.cards,base.cards);a.deepEqual(before.decks,base.decks);a.equal(before.official,base.official);a.equal(before.progress,base.progress);
   a.equal(new Set(before.q.map(q=>q.id)).size,before.q.length);
   await p.evaluate(()=>AGUReview.deckStart('CON-06'));
   const legacyCards=await p.evaluate(()=>AGUReview.deckSession());a.equal(legacyCards.code,'CON-06');
   await p.selectOption('#praticar-disc','ADM');await p.selectOption('#qtopic','ADM/Atos administrativos');
   await p.locator('.option').first().click();await p.getByRole('button',{name:'Conferir resposta'}).click();
   const first=JSON.parse((await get(p)).progress).answers[0];a.ok(first.question);
   let tested=0;
   for(const [disc,label] of Object.entries(labels)){
    const per=rows.filter(q=>q.topic.startsWith(disc+'/'));if(!per.length)continue;
    const discPick=p.locator('#praticar-disc');
    await discPick.selectOption(disc);
    a.equal(await discPick.locator('option:checked').textContent(),label);
    for(const mode of ['mc','ce']){
     await p.selectOption('#praticar-format',mode);
     const qs=per.filter(q=>q.type===mode);
     const topics=[...new Set(qs.map(q=>q.topic))];
     for(const topic of topics){
      const data=qs.filter(q=>q.topic===topic);
      const op=p.locator('#qtopic option').filter({hasText:topic.split('/')[1]});
      a.equal(await op.count(),1);
      a.match(await op.textContent(),new RegExp('\\('+data.length+'\\)$'));
      await p.selectOption('#qtopic',topic);
      for(const q of data){
       a.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id),q.id),true);
       a.equal(await p.locator('.question-title').innerText(),q.stem.replace(/\s+/g,' '));
       a.deepEqual(await p.locator('.options button').allInnerTexts(),q.opts.map((o,i)=>(q.type==='mc'?String.fromCharCode(65+i)+'. ':'')+o));
       a.equal(await p.locator('.feedback').count(),0);
       const confirmation=p.getByRole('button',{name:'Conferir resposta'});
       a.equal(await confirmation.isEnabled(),false);
       const choice=p.locator('.option').nth(q.right); if(width<=430)await choice.tap();else await choice.press('Space');
       a.equal(await p.locator('.feedback').count(),0);
       await confirmation.press('Enter');
       await p.locator('.feedback').waitFor();
       a.ok(await p.locator('.feedback').getByText(q.why,{exact:true}).first().isVisible());
       const flinks=await p.locator('.feedback a').evaluateAll(els=>els.map(e=>e.getAttribute('href')));
       a.equal(flinks[0],q.source.url);
       for(const f of q.evidence.additionalSources)a.ok(flinks.includes(f.url));
       const last=JSON.parse((await get(p)).progress).answers.at(-1);
       a.deepEqual([last.question,last.selected,last.correct,last.legalEvidence],[q.id,q.right,true,q.evidence.ref]);tested++;
       a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
     }
    }
    await p.selectOption('#praticar-format','all');
   }
   await p.reload();const after=await get(p);const saved=JSON.parse(after.progress);
   a.equal(tested,rows.length);
   a.deepEqual(saved.answers[0],first);a.equal(saved.answers.length,tested+1);
   a.equal(new Set(saved.answers.slice(1).map(x=>x.question)).size,tested);
   a.deepEqual(after.cards,base.cards);a.deepEqual(after.decks,base.decks);a.equal(after.official,base.official);a.equal(after.count,228+esp01a.cards+esp02.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   a.deepEqual(await p.evaluate(()=>AGUReview.deckSession()),legacyCards);
   a.deepEqual(errors,[]);console.log('AUT240_GATE_OK',width,'questoes',tested,'acervo',after.q.length,'base',base.q.length,'cartoes',after.count,'oficiais',crypto.createHash('sha256').update(after.official).digest('hex'));
   await p.close();
  }
 }finally{await b?.close();host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
