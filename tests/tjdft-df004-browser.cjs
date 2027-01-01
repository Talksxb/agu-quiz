'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),http=require('node:http'),{chromium}=require('playwright');
const site=path.resolve(__dirname,'..'),manifest=require('./fixtures/tjdft-df004-projection.json'),restore=require('./tjdft-df004-historico.cjs');
const key='agu_quiz_revisao_inteligente_v1',reader='agu_leitor_juridico_s13_v1',counter='df004-controle-sintetico';
const cardsPath='dados/flashcards-tjdft-df004.js',read=x=>fs.readFileSync(path.join(site,x));
const civ04=require('./fixtures/civ-formacao04-projection.json');
const civ04Active=read('index.html').includes(civ04.asset),civ04Ids=new Set(civ04Active?Object.keys(civ04.cardRoutes):[]);
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex'),w={};
vm.runInNewContext(read(cardsPath).toString('utf8'),{window:w});
const {df3,df6,df7,df8,df9,df10,fin,esp02}=require("./amb-piloto-001-counts.cjs");
const cards=JSON.parse(JSON.stringify(w.AGU_DF004_CARDS)),ids=new Set(cards.map(x=>x.id)),byCode=Object.entries(manifest.titles);
const prior=Object.fromEntries(Object.keys(manifest.files).map(name=>[name,restore(read(name),name)]));
A.equal(digest(read(cardsPath)),manifest.assets[cardsPath]);A.equal(ids.size,6);
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/, '')||'index.html';
  if(name.split('/').some(x=>x.startsWith('.'))||!/^[-a-zA-Z0-9_/.]+$/.test(name))return res.writeHead(403).end();
  const baseline=req.headers.cookie?.split('; ').includes('df004_base=1');
  if(baseline&&name===cardsPath)return res.writeHead(404).end();
  const bytes=baseline&&prior[name]?prior[name]:read(name);
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes);
 }catch{res.writeHead(404).end();}
});
const readState=p=>p.evaluate(({key,reader,counter})=>({
 count:AGUReview.deck().flashcards,
 decks:AGUReview.deckList().map(x=>({code:x.code,title:x.title,ids:x.cards.map(c=>c.id)})),
 visible:AGUReview.searchCards(),
 tries:AGUReview.attemptsInfo(),
 active:AGUReview.deckSession(),
 store:JSON.parse(localStorage.getItem(key)||'null'),
 storeRaw:localStorage.getItem(key),
 readerRaw:localStorage.getItem(reader),
 sentinel:localStorage.getItem(counter)
}),{key,reader,counter});
const beforeProof=async(p,width)=>{
 await p.goto(origin+'?abrir=baralhos&tema=ENAP-TGPFH-01');
 await p.getByRole('heading',{name:'Flashcards do tema',exact:true}).waitFor();
 await p.evaluate(({reader,counter,width})=>{
  localStorage.setItem(reader,JSON.stringify({notes:{'df004-controle-nota':'nota sintética '+width},bookmarks:{'df004-controle-marca':true}}));
  localStorage.setItem(counter,'não substituir '+width);
 },{reader,counter,width});
 await p.getByRole('button',{name:'Estudar baralho',exact:true}).tap();
 await p.locator('#agu-deck-face').tap();
 await p.locator('#agu-deck-rating-lembrei').tap();
 return readState(p);
};
const screenshot=async()=>null;
const bounds=async(locator)=>{
 const b=await locator.boundingBox();A.ok(b&&b.width>=44&&b.height>=44,'alvo tátil menor que 44px');
};
let origin;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 origin='http://127.0.0.1:'+server.address().port+'/';
 const published=process.env.AGU_TJDFT_DF004_URL;
 if(published){
  A.equal(published,'https://talksxb.github.io/agu-quiz/');
  for(const [file,sum] of Object.entries({...manifest.assets,...Object.fromEntries(Object.keys(manifest.files).map(f=>[f,digest(read(f))]))})){
   const u=new URL(file,published);u.searchParams.set('df004',sum.slice(0,15));
   let e;
   for(let retry=0;retry<12;retry++){
    try{
     const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,file);
     const raw=Buffer.from(await r.arrayBuffer());A.equal(digest(raw),sum,file);
     if(manifest.files[file])restore(raw,file);
     e=null;break;
    }catch(err){e=err;await new Promise(r=>setTimeout(r,2000));}
   }
   if(e)throw e;
  }
  console.log('TJDFT_DF004_PAGES_BYTES_OK',Object.keys(manifest.assets).length+Object.keys(manifest.files).length);
 }
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const p=await browser.newPage();
  try{
   await p.route('**/'+cardsPath,route=>route.fulfill({status:200,contentType:'application/javascript',body:read(cardsPath).toString()+'\nwindow.AGU_DF004_CARDS.pop();'}));
   await p.goto(origin);
   A.equal((await readState(p)).count,273+esp02.cards+civ04Ids.size+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));
   A.equal((await readState(p)).decks.length,63+esp02.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
   console.log('DF004_LOTE_INCOMPLETO_BLOQUEADO_OK');
  }finally{await p.close()}
  for(const width of [320,390,430,1280]){
   const mobile=width<=430;
   const ctx=await browser.newContext({viewport:{width,height:width===320?568:width===1280?900:844},isMobile:mobile,hasTouch:true});
   try{
    // Keep normal Chromium HTTP caching on Pages. Browser routing disables the cache.
    if(!published)await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
    await ctx.addCookies([{name:'df004_base',value:'1',url:origin}]);
    const p=await ctx.newPage();p.setDefaultTimeout(9000);
    const errors=[],htmlFailures=[],failedRequests=[];
    const isTestAsset=url=>url.startsWith(origin)||Boolean(published&&url.startsWith(published));
    p.on('pageerror',e=>errors.push(e.stack||e.message));
    p.on('response',r=>{if(isTestAsset(r.url())&&r.status()>=400&&!r.url().endsWith('favicon.ico'))htmlFailures.push([r.status(),r.url()]);});
    p.on('requestfailed',r=>{if(isTestAsset(r.url())&&!r.url().endsWith('favicon.ico'))failedRequests.push([r.failure()?.errorText,r.url()]);});
    const baseline=await beforeProof(p,width);
    A.equal(baseline.count,273);A.equal(baseline.decks.length,63);
    A.equal(baseline.tries.length,1);A.equal(baseline.active.code,'ENAP-TGPFH-01');
    await ctx.clearCookies({name:'df004_base'});
    if(published)await p.addInitScript(({key,reader,counter,b})=>{
     if(!localStorage.getItem(key))localStorage.setItem(key,b.storeRaw);
     if(!localStorage.getItem(reader))localStorage.setItem(reader,b.readerRaw);
     if(!localStorage.getItem(counter))localStorage.setItem(counter,b.sentinel);
    },{key,reader,counter,b:baseline});
    const current=published||origin;
    await p.goto(current);
    const active=await readState(p);
    A.equal(active.count,279+esp02.cards+civ04Ids.size+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.equal(active.decks.length,67+esp02.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
    A.deepEqual(await p.evaluate(()=>{const lei=AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13303');return [lei.articles.length,lei.articles.flatMap(x=>x.clauses).length]}),[98,616]);
    A.deepEqual(active.decks.filter(x=>!esp02.newTopics.includes(x.code)&&!manifest.titles[x.code]&&!df3.topics.includes(x.code)&&!df6.newTopics.includes(x.code)&&!df7.newTopics.includes(x.code)&&!df8.newTopics.includes(x.code)&&!df10.newTopics.includes(x.code)&&!fin.newTopics.includes(x.code)).map(x=>x.code==='CIV-19'&&civ04Active?{...x,title:baseline.decks.find(d=>d.code==='CIV-19').title,ids:x.ids.filter(id=>!civ04Ids.has(id)&&!df9.ids.includes(id)&&!df10.ids.includes(id)&&!fin.ids.includes(id))}:{...x,ids:x.ids.filter(id=>!df6.ids.includes(id)&&!df7.ids.includes(id)&&!df8.ids.includes(id)&&!df9.ids.includes(id)&&!df10.ids.includes(id)&&!fin.ids.includes(id))}),baseline.decks);
    A.deepEqual(active.visible.filter(x=>!esp02.ids.includes(x.id)&&!ids.has(x.id)&&!civ04Ids.has(x.id)&&!df3.ids.includes(x.id)&&!df6.ids.includes(x.id)&&!df7.ids.includes(x.id)&&!df8.ids.includes(x.id)&&!df9.ids.includes(x.id)&&!df10.ids.includes(x.id)&&!fin.ids.includes(x.id)),baseline.visible);
    A.deepEqual(active.visible.filter(x=>esp02.ids.includes(x.id)).map(x=>x.id),esp02.ids);
    A.deepEqual(active.visible.filter(x=>ids.has(x.id)).map(x=>x.id),[...ids]);
    A.equal(active.storeRaw,baseline.storeRaw,'carregamento não reescreve estado existente');
    A.deepEqual(active.active,baseline.active);
    A.equal(active.readerRaw,baseline.readerRaw);
    const exercised=[], acceptedRatings=new Map();
    for(const [code,title] of byCode){
     const topicUrl=current+'?abrir=baralhos&tema='+code;
     await p.goto(topicUrl);
     await p.getByRole('heading',{name:'Flashcards do tema',exact:true}).waitFor();
     const tile=p.locator('article.agu-deck-tile');
     A.equal(await tile.count(),1);
     A.equal(await tile.getByRole('heading').innerText(),title);
     A.equal(await tile.locator('.agu-deck-identity').innerText(),'Direito Civil');
     A.equal(await tile.locator('.agu-deck-code').isVisible(),false);
     const start=tile.getByRole('button',{name:'Estudar baralho',exact:true});
     await bounds(start); if(mobile)await start.tap();else await start.press('Enter');
     const newSelection=p.locator('[onclick^="AGUReview.deckDecide(\'novo\'"]');
     if(await newSelection.count())await newSelection.tap();
     const session=(await readState(p)).active;
     A.equal(session.code,code);
     A.deepEqual(session.order,cards.filter(c=>c.code===code).map(c=>c.id));
     for(const [index,id] of session.order.entries()){
      const c=cards.find(c=>c.id===id);
      const face=p.locator('#agu-deck-face');
      A.ok(await face.getByText(c.front,{exact:true}).isVisible());
      A.equal(await p.getByText(c.back,{exact:true}).count(),0);
      if(index===0&&code==='CIV-13'&&width===320)await screenshot(p,'DF004-320-frente');
      await bounds(face); if(mobile)await face.tap();else await face.press('Enter');
      A.ok(await p.getByRole('group',{name:'Verso do cartão'}).getByText(c.back,{exact:true}).isVisible());
      if(index===0&&code==='CIV-13'){
       const faceBefore=(await readState(p)).active;
       await p.reload();
       A.deepEqual((await readState(p)).active,faceBefore,'posição e face persistem antes de avaliar');
       const resume=p.locator('#agu-deck-resume');
       if(await resume.count())await resume.tap();
       A.ok(await p.getByRole('group',{name:'Verso do cartão'}).getByText(c.back,{exact:true}).isVisible(),'retoma a mesma carta e face');
      }
      const detail=p.locator('details').filter({has:p.getByText('Fonte e estado jurídico',{exact:true})});
      await detail.getByText('Fonte e estado jurídico',{exact:true}).tap();
      A.ok(await detail.getByText(c.source,{exact:false}).isVisible());
      A.equal(await detail.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),c.link);
      A.match(await detail.innerText(),/Proveniência temática, não fundamento jurídico/);
      for(const q of c.curatorialSources)A.equal(await detail.getByRole('link',{name:q.label,exact:true}).getAttribute('href'),q.url);
      const trap=p.locator('details').filter({has:p.getByText('Armadilha de prova',{exact:true})});
      await trap.getByText('Armadilha de prova',{exact:true}).tap();
      A.ok(await trap.getByText(c.trap,{exact:true}).isVisible());
      if(index===0&&code==='CIV-15'&&width===390)await screenshot(p,'DF004-390-verso');
      A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'sem estouro horizontal');
      const grade=['lembrei','errei','dificil','facil'][exercised.length%4];
      const ready=p.locator('#agu-deck-rating-'+grade);
      await bounds(ready);
      if(mobile)await ready.tap();else await ready.press('Enter');
      acceptedRatings.set(id,grade);exercised.push(id);
     }
     A.ok(await p.getByRole('heading',{name:'Baralho concluído',exact:true}).isVisible());
    }
    await p.reload();
    const after=await readState(p);
    A.equal(after.tries.length,7);
    A.deepEqual(after.tries.slice(0,1),baseline.tries);
    A.deepEqual(after.tries.slice(1).map(x=>[x.itemId,x.rating]),[...acceptedRatings]);
    A.deepEqual(Object.fromEntries(Object.entries(after.store.cards).filter(([id])=>!ids.has(id))),baseline.store.cards);
    A.equal(after.readerRaw,baseline.readerRaw);
    A.equal(after.sentinel,baseline.sentinel);
    A.deepEqual([...exercised].sort(),[...ids].sort());A.deepEqual({errors,htmlFailures,failedRequests},{errors:[],htmlFailures:[],failedRequests:[]});
    console.log('DF004_BROWSER_OK',width,'6/6','4 temas','273→279 cartões','63→67 baralhos','histórico, agenda, notas, marcas e retomada preservados');
   }finally{await ctx.close()}
  }
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
