'use strict';
const A=require('node:assert/strict'), C=require('node:crypto'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), http=require('node:http'), {chromium}=require('playwright');
const restore=require('./tjdft-df002-historico.cjs'),restore4=require('./tjdft-df004-historico.cjs'),fixture=require('./fixtures/tjdft-df002-projection.json');
const root=path.resolve(__dirname,'..'), read=f=>fs.readFileSync(path.join(root,f)), sha=s=>C.createHash('sha256').update(s).digest('hex');
const data='dados/flashcards-tjdft-df002.js',w={};
vm.runInNewContext(read(data).toString(),{window:w});
const cards=JSON.parse(JSON.stringify(w.AGU_DF002_CARDS)),ids=new Set(cards.map(c=>c.id)),key='agu_quiz_revisao_inteligente_v1';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const part=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''), name=part||'index.html';
  if(name.split('/').some(s=>s.startsWith('.'))||!/^[-a-zA-Z0-9_/.]+$/.test(name))return res.writeHead(403).end();
  const historical=req.headers.cookie?.split('; ').includes('df002_historico=1');
  const b=historical&&fixture.files[name]?restore(read(name).toString(),name):restore4(read(name),name);
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'}).end(b);
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const local='http://127.0.0.1:'+server.address().port+'/', published=process.env.AGU_TJDFT_DF002_URL;
 if(published){
  A.equal(published,'https://talksxb.github.io/agu-quiz/');
  let error;
  for(let tryNo=0;tryNo<15;tryNo++){
   try{
    await Promise.all(Object.entries({...fixture.assets,...Object.fromEntries(Object.entries(fixture.files).map(([file,m])=>[file,m.after]))}).map(async([file,sum])=>{
     const url=new URL(file,published);url.searchParams.set('df002',sum.slice(0,15));
     const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,file);const body=Buffer.from(await r.arrayBuffer());
     A.equal(sha(require('./lei13303-historico.cjs')(body,file)),sum,file);
    }));error=null;break;
   }catch(e){error=e;await new Promise(r=>setTimeout(r,2500));}
  }
  if(error)throw error;
  console.log('TJDFT_DF002_PAGES_BYTES_OK',Object.keys(fixture.assets).length+Object.keys(fixture.files).length);
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
 if(!published){
  const incomplete=await b.newPage(),bad=read(data).toString('utf8')+'window.AGU_DF002_CARDS.pop();';
  try{
   await incomplete.route('**/'+data,r=>r.fulfill({status:200,contentType:'application/javascript',body:bad}));
   await incomplete.goto(local);
   A.equal(await incomplete.evaluate(()=>AGUReview.deck().flashcards),fixture.baseline.cards,'lote incompleto não aparece');
   A.equal(await incomplete.evaluate(()=>AGUReview.deckList().length),fixture.baseline.decks);
  }finally{await incomplete.close()}
 }
 for(const width of [320,390,430,1280]){
  const mobile=width<=430, ctx=await b.newContext({viewport:{width,height:width===320?568:850},isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:process.env.AGU_TJDFT_HEADED_PROXY==='1'});
  try{
   // Use an isolated profile; the prior build is loaded locally in the same synthetic context.
   await ctx.addCookies([{name:'df002_historico',value:'1',url:local}]);
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   const info=()=>p.evaluate(()=>({count:AGUReview.deck().flashcards,decks:AGUReview.deckList().length,items:AGUReview.searchCards(),tries:AGUReview.attemptsInfo(),session:AGUReview.deckSession()}));
   await p.goto(local);await p.waitForFunction(()=>typeof AGUReview!=='undefined');
   const previous=await p.evaluate(k=>{
    localStorage.setItem('df002-controle-sintetico','não alterar');
    if(!AGUReview.deckStart('ENAP-TGPFH-01'))throw Error('sessão anterior indisponível');
    AGUReview.reveal();
    if(!AGUReview.rate('lembrei'))throw Error('registro anterior indisponível');
    return localStorage.getItem(k);
   },key);
   const old=await info();A.equal(old.count,fixture.baseline.cards);A.equal(old.decks,fixture.baseline.decks);A.equal(old.tries.length,1);
   if(published){
    const seed=JSON.parse(previous);
    await p.addInitScript(({k,seed})=>{
     if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(seed));
     if(!localStorage.getItem('df002-controle-sintetico'))localStorage.setItem('df002-controle-sintetico','não alterar');
    },{k:key,seed});
   }else await ctx.clearCookies({name:'df002_historico'});
   if(published){
    await p.route('**/index.html*',async r=>{const x=await r.fetch();await r.fulfill({response:x,body:restore4(await x.body(),'index.html')});});
    await p.route('**/revisao-inteligente.js*',async r=>{const x=await r.fetch();await r.fulfill({response:x,body:restore4(await x.body(),'revisao-inteligente.js')});});
    await p.route(url=>url.origin===new URL(published).origin&&url.pathname===new URL(published).pathname,async r=>{const x=await r.fetch();await r.fulfill({response:x,body:restore4(await x.body(),'index.html')});});
   }
   const base=published||local;
   await p.goto(base);await p.waitForFunction(()=>typeof AGUReview!=='undefined');
   const active=await info();
   A.equal(active.count,old.count+fixture.baseline.deltaCards);A.equal(active.decks,old.decks+fixture.baseline.deltaDecks);A.deepEqual(active.items.filter(c=>!ids.has(c.id)),old.items);
   A.deepEqual(active.items.filter(c=>ids.has(c.id)).map(c=>c.id),[...ids]);
   A.deepEqual(active.tries,old.tries);A.deepEqual(active.session,old.session);
   A.equal(await p.evaluate(k=>localStorage.getItem(k),key),previous);
   const subjects=width===390?[...new Set(cards.map(c=>c.code))]:(width===320?['PEN-25']:width===430?['PEN-19']:['PEN-26']);
   const exercised=[];
   for(const code of subjects){
    await p.goto(base+'?abrir=baralhos&tema='+encodeURIComponent(code));
    await p.getByRole('heading',{name:'Flashcards do tema',exact:true}).waitFor();
    const tile=p.locator('article.agu-deck-tile');
    A.equal(await tile.locator('h3,h2').first().innerText(),fixture.titles[code]);
    A.match(await tile.innerText(),/^Direito Penal\b/);
    A.equal(await tile.locator('.agu-deck-code').isVisible(),false);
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
   A.equal(await p.evaluate(()=>localStorage.getItem('df002-controle-sintetico')),'não alterar');
   A.deepEqual(errors,[]);
   A.deepEqual(exercised,cards.filter(c=>subjects.includes(c.code)).map(c=>c.id).sort());
   console.log('TJDFT_DF002_BROWSER_OK',width,exercised.length,old.count,after.count);
  }finally{await ctx.close()}
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
