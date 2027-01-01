'use strict';
const A=require('node:assert/strict'), C=require('node:crypto'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), http=require('node:http'), {chromium}=require('playwright');
const restore=require('./tjdft-df001-historico.cjs'), fixture=require('./fixtures/tjdft-df001-projection.json');
const {civ:civil,df2,df3,df6,df7,df8,df9,df10,fin,df4,esp02}=require('./amb-piloto-001-counts.cjs'),restorePayment=require('./civ-pag03-historico.cjs');
const root=path.resolve(__dirname,'..'), read=f=>fs.readFileSync(path.join(root,f)), sha=s=>C.createHash('sha256').update(s).digest('hex');
const data='dados/flashcards-tjdft-df001.js',w={};
vm.runInNewContext(read(data).toString(),{window:w});
const cards=JSON.parse(JSON.stringify(w.AGU_DF001_CARDS)),ids=new Set(cards.map(c=>c.id)),key='agu_quiz_revisao_inteligente_v1';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const part=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''), name=part||'index.html';
  if(name.split('/').some(s=>s.startsWith('.')))return res.writeHead(403).end();
  const historical=req.headers.cookie?.split('; ').includes('df001_historico=1');
  const b=historical&&fixture.files[name]?restore(read(name).toString(),name):read(name);
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(b);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const local='http://127.0.0.1:'+server.address().port+'/', published=process.env.AGU_TJDFT_DF001_URL;
 if(published){
  A.equal(published,'https://talksxb.github.io/agu-quiz/');
  let error;
  for(let tryNo=0;tryNo<15;tryNo++){
   try{
    await Promise.all(Object.entries(fixture.assets).map(async([file,sum])=>{
     const url=new URL(file,published);url.searchParams.set('df001',sum.slice(0,15));
     const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,file);const body=Buffer.from(await r.arrayBuffer());
     const prior=file==='index.html'?require('./aut240-adm03-historico.cjs')(body.toString('utf8'),file):restorePayment(body,file);
     A.equal(sha(prior),sum,file);
    }));error=null;break;
   }catch(e){error=e;await new Promise(r=>setTimeout(r,2500));}
  }
  if(error)throw error;
  console.log('TJDFT_DF001_PAGES_BYTES_OK',Object.keys(fixture.assets).length);
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
 for(const width of [320,390,430,1280]){
  const mobile=width<=430, ctx=await b.newContext({viewport:{width,height:width===320?568:850},isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:process.env.AGU_TJDFT_HEADED_PROXY==='1'});
  try{
   // Use an isolated profile; the prior build is loaded locally in the same synthetic context.
   await ctx.addCookies([{name:'df001_historico',value:'1',url:local}]);
   // CIV-PIL-004 usa o mesmo baralho CIV-19. Retirar só esse lote da
   // jornada histórica DF001 para medir exatamente seus seis temas originais.
   if(civil.formacao)await ctx.route('**/dados/flashcards-civ-formacao.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:''}));
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const info=()=>p.evaluate(()=>({count:AGUReview.deck().flashcards,decks:AGUReview.deckList().length,items:AGUReview.searchCards(),tries:AGUReview.attemptsInfo(),session:AGUReview.deckSession()}));
   await p.goto(local);await p.waitForFunction(()=>typeof AGUReview!=='undefined');
   const previous=await p.evaluate(k=>{
    localStorage.setItem('df001-controle-sintetico','não alterar');
    if(!AGUReview.deckStart('ENAP-TGPFH-01'))throw Error('sessão anterior indisponível');
    AGUReview.reveal();
    if(!AGUReview.rate('lembrei'))throw Error('registro anterior indisponível');
    return localStorage.getItem(k);
   },key);
   const old=await info();A.equal(old.count,fixture.baseline.cards);A.equal(old.tries.length,1);
   if(published){
    const seed=JSON.parse(previous);
    await p.addInitScript(({k,seed})=>{
     if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(seed));
     if(!localStorage.getItem('df001-controle-sintetico'))localStorage.setItem('df001-controle-sintetico','não alterar');
    },{k:key,seed});
   }else await ctx.clearCookies({name:'df001_historico'});
   const base=published||local;
   await p.goto(base);await p.waitForFunction(()=>typeof AGUReview!=='undefined');
   const active=await info();
   A.equal(active.count,old.count+fixture.baseline.deltaCards+esp02.cards+civil.pagIds.length+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.equal(active.decks,old.decks+fixture.baseline.deltaDecks+esp02.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));A.deepEqual(active.items.filter(c=>!esp02.ids.includes(c.id)&&!ids.has(c.id)&&!civil.pagIds.includes(c.id)&&!df2.ids.includes(c.id)&&!df4.ids.includes(c.id)&&!df3.ids.includes(c.id)&&!df6.ids.includes(c.id)&&!df7.ids.includes(c.id)&&!df8.ids.includes(c.id)&&!df9.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)),old.items);
   A.deepEqual(active.items.filter(c=>esp02.ids.includes(c.id)).map(c=>c.id),esp02.ids);
   A.deepEqual(active.items.filter(c=>civil.pagIds.includes(c.id)).map(c=>c.id),civil.pagIds);
   A.deepEqual(active.items.filter(c=>df2.ids.includes(c.id)).map(c=>c.id),df2.ids);
   A.deepEqual(active.items.filter(c=>df4.ids.includes(c.id)).map(c=>c.id),df4.ids);
   A.deepEqual(active.tries,old.tries);A.deepEqual(active.session,old.session);
   A.equal(await p.evaluate(k=>localStorage.getItem(k),key),previous);
   const subjects=width===390?[...new Set(cards.map(c=>c.code))]:['CIV-19','AGU-10'];
   const exercised=[];
   for(const code of subjects){
    await p.goto(base+'?abrir=baralhos&tema='+encodeURIComponent(code));
    await p.getByRole('heading',{name:'Flashcards do tema',exact:true}).waitFor();
    await p.getByRole('button',{name:'Estudar baralho',exact:true}).click();
    const transfer=p.locator('[onclick^="AGUReview.deckDecide(\'novo\'"]');
    if(await transfer.count())await transfer.click();
    const session=(await info()).session;
    A.equal(session.code,code);
    for(const id of session.order){
     const c=cards.find(c=>c.id===id);
     if(c){A.ok(await p.getByText(c.front,{exact:true}).isVisible());A.equal(await p.getByText(c.back,{exact:true}).count(),0);}
     const face=p.locator('#agu-deck-face');
     if(mobile)await face.tap();else await face.press('Enter');
     if(c){
      A.ok(await p.getByText(c.back,{exact:true}).isVisible());
      const detail=p.locator('details').filter({has:p.getByText('Fonte e estado jurídico',{exact:true})});
      await detail.getByText('Fonte e estado jurídico',{exact:true}).click();
      A.equal(await detail.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),c.link);
      A.equal(await detail.getByRole('link',{name:c.curatorialSource.label,exact:true}).getAttribute('href'),c.curatorialSource.url);
      A.match(await detail.innerText(),/Proveniência temática, não fundamento jurídico/);
      if(c.additionalSources.length){
       const more=p.locator('details').filter({has:p.getByText('Outras fontes oficiais',{exact:true})});
       await more.getByText('Outras fontes oficiais',{exact:true}).click();
       A.deepEqual(await more.locator('a').evaluateAll(xs=>xs.map(x=>x.getAttribute('href'))),c.additionalSources.map(s=>s.url));
      }
      exercised.push(id);
     }
     A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
     await p.locator('#agu-deck-rating-lembrei').click();
    }
   }
   await p.reload();
   const after=await info();
   A.deepEqual(after.tries.slice(0,old.tries.length),old.tries);
   A.deepEqual(after.tries.filter(x=>exercised.includes(x.itemId)).map(x=>x.itemId).sort(),exercised.sort());
   A.equal(await p.evaluate(()=>localStorage.getItem('df001-controle-sintetico')),'não alterar');
   A.deepEqual(errors,[]);
   if(width===390)A.deepEqual(exercised,[...ids].sort());
   console.log('TJDFT_DF001_BROWSER_OK',width,exercised.length,old.count,after.count);
  }finally{await ctx.close()}
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
