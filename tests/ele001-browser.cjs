'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),project=require('./ele001-legado.cjs'),fixtures=require('./fixtures/ele001-projection.json');
const root=path.resolve(__dirname,'..'),zip={AGU_AUTHORED_BACKLOG:[]};zip.window=zip;
for(const f of Object.keys(require('./fixtures/ele001-release.json')))vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),zip);
const piso=require('./enap-piso-validacao.cjs').rows,pisoIds=new Set(piso.map(x=>x.id));
const aut240=[...require('./aut240-lote02-validacao.cjs').rows,...require('./aut240-adm03-validacao.cjs').rows,...require('./aut240-pc04-validacao.cjs').rows],autIds=new Set(aut240.map(x=>x.id));
const {civ,df,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp01a,esp01aFiles,esp02,esp02Files}=require('./amb-piloto-001-counts.cjs');
const complement={AGU_AUTHORED_BACKLOG:[]};complement.window=complement;
if(esp01a.questions)for(const file of esp01aFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),complement);
if(esp02.questions)for(const file of esp02Files)vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),complement);
const compQs=JSON.parse(JSON.stringify(complement.AGU_AUTHORED_BACKLOG)),compFs=JSON.parse(JSON.stringify([...(complement.AGU_ESP_IA01A_CARDS||[]),...(complement.AGU_ESP_IA02_CARDS||[])]));
const compQIds=new Set(compQs.map(x=>x.id)),compFIds=new Set(compFs.map(x=>x.id));
A.equal(compQIds.size,esp01a.questions+esp02.questions);A.equal(compFIds.size,esp01a.cards+esp02.cards);
const q=zip.AGU_AUTHORED_BACKLOG,f=zip.AGU_ELE001_CARDS;
const snapshot=()=>({q:Array.from(Q),c:AGUReview.searchCards(),d:AGUReview.deckList().map(x=>x.code)});
(async()=>{
 const s=await u.server(root),browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{
  const previous=await browser.newPage();
  for(const file of Object.keys(fixtures))await previous.route(url=>((url.pathname==='/'&&file==='index.html')||url.pathname==='/'+file)&&url.origin===new URL(s.base).origin,r=>r.fulfill({status:200,contentType:file.endsWith('html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8',body:project(file,fs.readFileSync(path.join(root,file),'utf8'))}));
  await previous.goto(s.base);const base=await previous.evaluate(snapshot);await previous.close();
  for(const width of [390,1280]){
   const p=await browser.newPage({viewport:{width,height:900},hasTouch:width===390}),errors=[];p.on('pageerror',e=>errors.push(e.message));
   A.equal((await p.goto(s.base)).status(),200);
   const now=await p.evaluate(snapshot);
   const enapQActive=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/questoes-autorais-enap-tgpfh01.js"></script>');
   const qenv={AGU_AUTHORED_BACKLOG:[]};qenv.window=qenv;
   if(enapQActive)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/questoes-autorais-enap-tgpfh01.js'),'utf8'),qenv);
   const newQ=JSON.parse(JSON.stringify(qenv.AGU_AUTHORED_BACKLOG));const qIds=new Set(newQ.map(x=>x.id));
   A.equal(qIds.size,enapQActive?10:0);
   A.deepEqual(now.q.filter(x=>qIds.has(x.id)),newQ);
   const esp=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/questoes-autorais-esp-ia01.js"></script>')?require('./esp-ia-001-validacao.cjs'):{questions:[],cards:[]};
   const espQ=new Set(esp.questions.map(x=>x.id)),espF=new Set(esp.cards.map(x=>x.id));
   A.deepEqual(now.q.filter(x=>espQ.has(x.id)),esp.questions);
   const admActive=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/questoes-autorais-adm-spr01.js"></script>');
   const admRows=admActive?require('./adm-spr01-validacao.cjs').rows:[];
   const admIds=new Set(admRows.map(x=>x.id));
   A.deepEqual(now.q.filter(x=>admIds.has(x.id)),admRows);
   const tgEnabled=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/questoes-autorais-enap-tgpfh02.js"></script>');
   const tg=tgEnabled?require('./enap-tgpfh02-validacao.cjs'):{qs:[],cs:[]};
   const tgQ=new Set(tg.qs.map(x=>x.id)),tgF=new Set(tg.cs.map(x=>x.id));
   A.deepEqual(now.q.filter(x=>tgQ.has(x.id)),tg.qs);
   A.deepEqual(now.q.filter(x=>pisoIds.has(x.id)),piso);
   A.deepEqual(now.q.filter(x=>autIds.has(x.id)),aut240);
   A.deepEqual(now.q.filter(x=>compQIds.has(x.id)),compQs);
   A.deepEqual(now.q.filter(x=>!compQIds.has(x.id)&&!autIds.has(x.id)&&!pisoIds.has(x.id)&&!tgQ.has(x.id)&&!x.id.startsWith('ELE-LIV-')&&!qIds.has(x.id)&&!espQ.has(x.id)&&!admIds.has(x.id)),base.q);
   // A projeção histórica restitui também o lote ENAP posterior. Validar separadamente o delta exato, sem relaxar a comparação dos registros antigos.
   const enapFile=path.join(root,'dados/flashcards-enap-tgpfh01.js');
   const enapActive=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/flashcards-enap-tgpfh01.js"></script>');
   const enapEnv={window:{}};if(enapActive)vm.runInNewContext(fs.readFileSync(enapFile,'utf8'),enapEnv);
   const enap=Array.from(enapEnv.window.AGU_ENAP_TGPFH01_CARDS||[]);
   const enapIds=new Set(enap.map(x=>x.id));
   A.equal(enapIds.size,enapActive?8:0);
   A.deepEqual(now.c.filter(x=>enapIds.has(x.id)).map(x=>({id:x.id,code:x.code,front:x.front,back:x.back,source:x.source,validation:x.validation,origin:x.origin})),enap.map(x=>({id:x.id,code:x.code,front:x.front,back:x.back,source:x.source,validation:x.validation,origin:x.origin})));
   const fields=x=>({id:x.id,code:x.code,front:x.front,back:x.back,source:x.source,validation:x.validation,origin:x.origin});
   A.deepEqual(now.c.filter(x=>espF.has(x.id)).map(fields),esp.cards.map(fields));
   A.deepEqual(now.c.filter(x=>compFIds.has(x.id)).map(fields),compFs.map(fields));
   A.deepEqual(now.c.filter(x=>tgF.has(x.id)).map(fields),tg.cs.map(fields));
   const fcActive=fs.readFileSync(path.join(root,'index.html'),'utf8').includes('<script src="dados/flashcards-fc-acelerado-001.js"></script>');
   const fc=fcActive?require('./fc-acelerado001-validacao.cjs'):{cards:[],decks:{}};
   const fcIds=new Set(fc.cards.map(x=>x.id)),fcDecks=new Set(Object.keys(fc.decks));
   A.deepEqual(now.c.filter(x=>fcIds.has(x.id)).map(fields),fc.cards.map(fields));
   const civil={};civil.window=civil;
   if(civ.cards)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/flashcards-civ-mora-leitura.js'),'utf8'),civil);
   if(civ.pagIds.length)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/flashcards-civ-pag03.js'),'utf8'),civil);
   if(civ.formacao)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/flashcards-civ-formacao.js'),'utf8'),civil);
   const civRows=[...(civil.AGU_CIV_MORA_CARDS||[]),...(civil.AGU_CIV_PAG03_CARDS||[]),...(civil.AGU_CIV_FORMACAO_CARDS||[])],civIds=new Set(civRows.map(x=>x.id));
   A.equal(civIds.size,civ.cards);
   A.deepEqual(now.c.filter(x=>civIds.has(x.id)).map(fields),civRows.map(x=>fields({...x,origin:x.origin||"flashcard_autoral"})));
   const direitoFacil={window:{}};
   if(df.cards)vm.runInNewContext(fs.readFileSync(path.join(root,'dados/flashcards-tjdft-df001.js'),'utf8'),direitoFacil);
   const dfRows=Array.from(direitoFacil.window.AGU_DF001_CARDS||[]);
   const dfIds=new Set(df.ids),dfDecks=new Set(dfRows.map(x=>x.code).filter(code=>!base.d.includes(code)));
   A.deepEqual(dfRows.map(x=>x.id),df.ids);A.equal(dfDecks.size,df.decks);
   A.deepEqual(now.c.filter(x=>dfIds.has(x.id)).map(fields),dfRows.map(fields));
   if(df2.cards)vm.runInNewContext(fs.readFileSync(path.join(root,df2.asset),'utf8'),direitoFacil);
   const df2Rows=Array.from(direitoFacil.window.AGU_DF002_CARDS||[]);
   A.deepEqual(df2Rows.map(x=>x.id),df2.ids);A.deepEqual(now.c.filter(x=>df2.ids.includes(x.id)).map(fields),df2Rows.map(fields));
   if(df4.cards)vm.runInNewContext(fs.readFileSync(path.join(root,df4.asset),'utf8'),direitoFacil);
   const df4Rows=Array.from(direitoFacil.window.AGU_DF004_CARDS||[]);
   A.deepEqual(df4Rows.map(x=>x.id),df4.ids);A.deepEqual(now.c.filter(x=>df4.ids.includes(x.id)).map(fields),df4Rows.map(fields));
   A.ok(df4.topics.every(code=>!base.d.includes(code)));
   A.ok(df2.topics.every(code=>!base.d.includes(code)));
   A.deepEqual(now.c.filter(x=>!dfIds.has(x.id)&&!df2.ids.includes(x.id)&&!df4.ids.includes(x.id)&&!df3.ids.includes(x.id)&&!df6.ids.includes(x.id)&&!df7.ids.includes(x.id)&&!df8.ids.includes(x.id)&&!df9.ids.includes(x.id)&&!df10.ids.includes(x.id)&&!fin.ids.includes(x.id)&&!compFIds.has(x.id)&&!civIds.has(x.id)&&!fcIds.has(x.id)&&!tgF.has(x.id)&&!x.id.startsWith('ELE-LIV-')&&!enapIds.has(x.id)&&!espF.has(x.id)),base.c);
   A.deepEqual(now.d.filter(x=>!dfDecks.has(x)&&!df2.topics.includes(x)&&!df4.topics.includes(x)&&!df3.topics.includes(x)&&!df6.newTopics.includes(x)&&!df7.newTopics.includes(x)&&!df8.newTopics.includes(x)&&!df10.newTopics.includes(x)&&!fin.newTopics.includes(x)&&!(esp01a.decks&&x==='ESP-IA-01A')&&!(esp02.decks&&x==='ESP-IA-002')&&!fcDecks.has(x)&&!/^ELE-0[1-6]$/.test(x)&&!(enapActive&&x==='ENAP-TGPFH-01')&&!(espF.size&&x==='ESP-IA-01')&&!(tgF.size&&x==='ENAP-TGPFH-02')),base.d);
   A.equal(now.q.length-base.q.length,12+qIds.size+espQ.size+admIds.size+tgQ.size+pisoIds.size+autIds.size+compQIds.size);A.equal(now.c.length-base.c.length,12+enapIds.size+espF.size+tgF.size+fcIds.size+compFIds.size+civIds.size+df.ids.length+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.equal(now.d.length-base.d.length,6+(enapActive?1:0)+(espF.size?1:0)+(tgF.size?1:0)+fcDecks.size+esp01a.decks+esp02.decks+df.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
   for(const item of q){
    await p.evaluate(()=>setView('curriculum'));
    await p.locator('#agu-curricular-discipline').selectOption('ELE');
    await p.locator('#agu-curricular-topic').selectOption(item.reviewCode);
    const view=p.locator('#agu-curricular-resources');
    A.match(await view.innerText(),/Flashcards · 2/);A.match(await view.innerText(),/Questões autorais · 2/);
    await view.getByRole('button',{name:item.title,exact:true}).press('Enter');
    await p.getByText(item.stem,{exact:true}).waitFor();
    A.equal(await p.locator('.options button').count(),item.opts.length);
    const feedback=p.getByRole('button',{name:'Conferir resposta',exact:true});
    A.equal(await feedback.isEnabled(),false);
    A.equal(await p.getByText(item.why,{exact:true}).count(),0);
    const option=p.locator('.options button').nth(item.right);
    if(width===390)await option.tap();else await option.press('Space');
    A.equal(await p.getByText(item.why,{exact:true}).count(),0);
    await feedback.press('Enter');await p.locator('.feedback').getByText(item.why,{exact:true}).first().waitFor();
    A.equal(await p.locator('.feedback a').first().getAttribute('href'),item.source.url);
   }
   for(const code of [...new Set(f.map(x=>x.code))]){
    await p.evaluate(code=>{setView('review');AGUReview.deckStart(code)},code);
    for(let i=0;i<2;i++){
     const id=await p.evaluate(()=>{const d=AGUReview.deckSession();return d.order[d.index]});
     const card=f.find(x=>x.id===id);A.ok(card);
     await p.getByText(card.front,{exact:true}).waitFor();
     A.equal(await p.getByText(card.back,{exact:true}).count(),0);
     const face=p.locator('#agu-deck-face');if(width===390)await face.tap();else await face.press('Space');
     await p.getByText(card.back,{exact:true}).waitFor();
     await p.locator('#agu-deck-rating-lembrei').press('Enter');
    }
   }
   A.deepEqual(errors,[]);await p.close();
  }
  console.log('ELE001_BROWSER_OK (390 e 1280; 24 recursos, legenda, gabarito, fonte, catálogo antigo idêntico)');
 }finally{await browser.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
