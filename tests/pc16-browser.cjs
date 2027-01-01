'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),P=require('node:path'),ROOT=P.resolve(__dirname,'..');
const z={AGU_AUTHORED_BACKLOG:[]};z.window=z;
const files=['index.html','revisao-inteligente.js','dados/questoes-autorais-pc16.js','dados/flashcards-pc16.js'];
for(const f of files.slice(2))vm.runInNewContext(fs.readFileSync(P.join(ROOT,f),'utf8'),z);
const CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1',CODE='PC-16';
const rec=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const all=()=>{const cs=AGUReview.searchCards();if(cs.length!==AGUReview.deck().flashcards)throw Error('Contador da Biblioteca diverge da lista');return [Q,cs,AGUReview.deckList()]};
const heading='Tutela provisória e Fazenda Pública';
const choice=(q,i)=>q.type==='mc'?String.fromCharCode(65+i)+'. '+q.opts[i]:q.opts[i];
const ele=fs.existsSync(P.join(ROOT,'dados/questoes-autorais-ele001.js'));
const enap=fs.readFileSync(P.join(ROOT,'index.html'),'utf8').includes('flashcards-enap-tgpfh01.js');
const enapQ=fs.readFileSync(P.join(ROOT,'index.html'),'utf8').includes('questoes-autorais-enap-tgpfh01.js')?10:0;
const {civ,esp,esp01a,esp02,adm,tg,fc001,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,piso,aut240}=require('./amb-piloto-001-counts.cjs'),plusLaterLots=xs=>xs.map((n,i)=>n+[esp.questions+esp01a.questions+esp02.questions+adm+tg.questions+piso+aut240,esp.cards+esp01a.cards+esp02.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards),esp.decks+esp01a.decks+esp02.decks+tg.decks+fc001.decks+df.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks)][i]);
const rootCount=plusLaterLots(ele?[120+enapQ,146+(enap?8:0),43+(enap?1:0)]:[108,134,37]),priorCount=plusLaterLots(ele?[112+enapQ,136+(enap?8:0),42+(enap?1:0)]:[100,124,36]);
async function curriculum(p){
 await p.getByRole('button',{name:'Biblioteca Inteligente',exact:true}).press('Enter');
 await p.getByText('Organização por disciplina e currículo',{exact:true}).press('Enter');
 await p.getByRole('button',{name:'Currículo',exact:true}).press('Enter');
 await p.locator('#agu-curricular-discipline').selectOption('PC');
 await p.locator('#agu-curricular-topic').selectOption(CODE);
}
(async()=>{
 const url=process.env.AGU_TEST_URL;
 if(url){
  A.equal(url,'https://talksxb.github.io/agu-quiz/');
  const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
  for(const f of files){const r=await fetch(new URL(f+'?pc16='+Date.now(),url),{cache:'no-store',signal:AbortSignal.timeout(20000)});A.equal(r.status,200,f);A.equal(hash(Buffer.from(await r.arrayBuffer())),hash(fs.readFileSync(P.join(ROOT,f))),f);}
 }
 const s=url?{base:url,close(){}}:await u.server(ROOT);
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{
  const old=await browser.newPage();await old.route('**/dados/*-pc16.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));await old.goto(s.base);
  const legacy=await old.evaluate(all);A.deepEqual(legacy[1].filter(c=>c.id.startsWith('tjdft-df-cand-')).map(c=>c.id),df.ids);A.deepEqual(legacy.map(a=>a.length),priorCount);await old.close();
  for(const width of [320,390,1280]){
   const cfg={viewport:{width,height:900},hasTouch:width<430,acceptDownloads:true,reducedMotion:'reduce'};
   const ctx=await browser.newContext(cfg),p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   A.equal((await p.goto(s.base)).status(),200);
   const active=await p.evaluate(all);A.deepEqual(active.map(a=>a.length),rootCount);
   A.deepEqual(active.map((rows,i)=>rows.filter(x=>i===2?x.code!==CODE:!x.id.toLowerCase().startsWith('pc16-'))),legacy);
   await p.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil');});
   const oldReviews=await rec(p,SRS);
   for(const q of z.AGU_AUTHORED_BACKLOG){
    await curriculum(p);
    const resources=p.locator('#agu-curricular-resources');
    A.match(await resources.innerText(),/Flashcards · 10/);A.match(await resources.innerText(),/Questões autorais · 8/);
    const button=resources.getByRole('button',{name:q.title,exact:true});await button.press('Enter');
    A.equal(await p.locator('#qtopic').evaluate(x=>x===document.activeElement),true);
    await p.getByText(q.stem,{exact:true}).waitFor();
    const grading=p.getByRole('button',{name:'Conferir resposta',exact:true});
    A.equal(await grading.isEnabled(),false);
    A.equal(await p.getByText(q.why,{exact:true}).count(),0);
    A.equal(await p.getByText('Outras fontes oficiais',{exact:true}).count(),0);
    A.deepEqual(await p.locator('.options button').allTextContents(),Array.from(q.opts,(_,i)=>choice(q,i)));
    for(const i of (q.type==='mc'?[(q.right+1)%5,q.right]:[q.right])){
     const pick=p.getByRole('button',{name:choice(q,i),exact:true});
     if(width===390)await pick.tap();else await pick.press('Space');
     A.equal(await p.getByText(q.why,{exact:true}).count(),0);await grading.press('Enter');
     const answer=(await rec(p,CORE)).answers.at(-1);
     A.deepEqual([answer.question,answer.curricular_id,answer.selected,answer.correct],[q.id,CODE,i,i===q.right]);
     await p.locator('.feedback').getByText(q.why,{exact:true}).first().waitFor();
     A.equal(await p.locator('.feedback a').first().getAttribute('href'),q.source.url);
     if(q.evidence.additionalSources.length){
      await p.getByText('Outras fontes oficiais',{exact:true}).press('Enter');
      for(const f of q.evidence.additionalSources)A.equal(await p.getByRole('link',{name:f.label,exact:true}).getAttribute('href'),f.url);
     }
     if(i!==q.right){await curriculum(p);await resources.getByRole('button',{name:q.title,exact:true}).press('Enter');}
    }
   }
   A.deepEqual(await rec(p,SRS),oldReviews);
   await p.getByRole('button',{name:'Revisar cartões de PC-16',exact:true}).press('Enter');
   await p.getByRole('button',{name:'Iniciar nova seleção (10)',exact:true}).press('Space');
   for(let i=0;i<10;i++){
    const session=await p.evaluate(()=>AGUReview.deckSession()),id=session.order[session.index],c=z.AGU_PC16_CARDS.find(x=>x.id===id);A.ok(c);
    await p.getByText(c.front,{exact:true}).waitFor();
    A.equal(await p.getByText(c.back,{exact:true}).count(),0);
    const b=p.locator('#agu-deck-face');if(width===390)await b.tap();else await b.press('Space');
    A.equal((await rec(p,SRS)).attempts.length,oldReviews.attempts.length+i);
    await p.getByText(c.back,{exact:true}).waitFor();
    const extra=p.getByText('Outras fontes oficiais',{exact:true});
    if(c.additionalSources.length){
     await extra.press('Enter');for(const f of c.additionalSources)A.equal(await p.getByRole('link',{name:f.label,exact:true}).getAttribute('href'),f.url);
    }else A.equal(await extra.count(),0);
    await p.getByText('Fonte e estado jurídico',{exact:true}).press('Enter');
    A.equal(await p.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),c.link);
    await p.locator('#agu-deck-rating-'+(i%2?'errei':'lembrei')).press('Enter');
    const latest=await rec(p,SRS);A.equal(latest.attempts.at(-1).itemId,id);A.equal(latest.attempts.at(-1).code,CODE);
    if(i===0){await p.getByRole('button',{name:'Pausar e voltar',exact:true}).press('Enter');await p.reload();await p.evaluate(()=>setView('review'));await p.getByRole('button',{name:'Retomar sessão',exact:true}).press('Enter');A.equal((await rec(p,SRS)).librarySession.index,1);}
   }
   await p.getByRole('heading',{name:'Baralho concluído',exact:true}).waitFor();
   A.equal(await p.getByRole('heading',{name:heading,exact:true}).count(),0);
   const final=await rec(p,SRS);
   A.deepEqual(final.attempts.slice(0,oldReviews.attempts.length),oldReviews.attempts);
   A.deepEqual(final.cards['ri-con-01'],oldReviews.cards['ri-con-01']);
   A.deepEqual(final.attempts.slice(-10).map(x=>x.itemId).sort(),Array.from(z.AGU_PC16_CARDS,x=>x.id).sort());
   const bundle=await p.evaluate(()=>AGUBackup20.capture());
   A.deepEqual(JSON.parse(bundle.items[CORE]),await rec(p,CORE));A.deepEqual(JSON.parse(bundle.items[SRS]),final);
   const restored=await browser.newContext(cfg),rp=await restored.newPage();await rp.goto(s.base);
   await rp.evaluate(b=>AGUBackup20.importMissing(b),bundle);await rp.reload();
   A.deepEqual(await rec(rp,CORE),JSON.parse(bundle.items[CORE]));A.deepEqual(await rec(rp,SRS),final);
   await restored.close();A.deepEqual(errors,[]);A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await ctx.close();console.log('PC16_CHROMIUM_OK: todos os 18, teclado/toque, alternativas, fontes, histórico e backup — '+width);
  }
 }finally{await browser.close();await s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
