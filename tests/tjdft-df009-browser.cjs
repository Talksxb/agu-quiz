const A=require('node:assert/strict'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), undo=require('./tjdft-df009-historico.cjs'), f=require('./fixtures/tjdft-df009-projection.json');
const wire={};require('node:vm').runInNewContext(fs.readFileSync(path.join(root,f.asset),'utf8'),{window:wire});
const C=Array.from(wire.AGU_DF009_CARDS), published=process.env.AGU_DF009_URL, key='agu_quiz_revisao_inteligente_v1';
const {esp02,df10,fin}=require('./amb-piloto-001-counts.cjs');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const srv=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname, fn=path.join(root,file==='/'?'index.html':file);
 if(!fn.startsWith(root+path.sep)||!fs.existsSync(fn)||!fs.statSync(fn).isFile()){res.writeHead(404).end();return;}
 const name=file==='/'?'index.html':file.slice(1), active=(req.headers.cookie||'').includes('dfpreview=yes');
 res.writeHead(200,{'content-type':(types[path.extname(fn)]||'application/octet-stream')+'; charset=utf-8','cache-control':'no-store'}).end(active?fs.readFileSync(fn):undo(fs.readFileSync(fn),name));
});
(async()=>{
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
if(published){A.equal(published,'https://talksxb.github.io/agu-quiz/');for(const name of ['index.html','revisao-inteligente.js',f.asset]){
 const r=await fetch(new URL(name+'?df009='+Date.now(),published),{cache:'no-store',signal:AbortSignal.timeout(20000)});
 A.equal(r.status,200,name);A.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync(path.join(root,name)),name);
}}
const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
try{
 const bad=await b.newContext();
 try{const p=await bad.newPage();
  await bad.addCookies([{name:'dfpreview',value:'yes',url}]);
  await p.route('**/'+f.asset,r=>r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join(root,f.asset),'utf8')+'window.AGU_DF009_CARDS.pop();'}));
  await p.goto(url);
  A.equal(await p.evaluate(()=>AGUReview.searchCards().some(c=>c.id.startsWith('tjdft-df009-'))),false);
 }finally{await bad.close();}
 for(const width of [320,390,430,1280]){
 const ctx=await b.newContext({viewport:{width,height:830},hasTouch:width<500,isMobile:width<500});
 await ctx.route('**/*',r=>[url,published].filter(Boolean).some(base=>r.request().url().startsWith(base))?r.continue():r.abort());
 const p=await ctx.newPage(), errs=[];p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.stack));
 let active=url; const go=code=>p.goto(active+'?abrir=baralhos&tema='+code);
 const hist=()=>p.evaluate(()=>AGUReview.attemptsInfo());
 await go('ENAP-TGPFH-01');
 await p.getByRole('button',{name:'Estudar baralho',exact:true}).click();
 await p.locator('#agu-deck-face').click();await p.locator('#agu-deck-rating-lembrei').click();
 const old=await hist(), oldCards=await p.evaluate(()=>AGUReview.searchCards());
 const decks=async()=> (await p.evaluate(()=>AGUReview.deckList().map(d=>d.code))).filter(d=>!esp02.newTopics.includes(d)&&!df10.newTopics.includes(d)&&!fin.newTopics.includes(d));
 const oldDecks=await decks();
 A.equal(old.length,1);A.ok(C.every(c=>!oldCards.some(o=>o.id===c.id||o.front.trim()===c.front.trim())));
 const prior=await p.evaluate(k=>localStorage.getItem(k),key);
 if(published){await p.addInitScript(({k,v})=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);},{k:key,v:prior});active=published;}
 else await ctx.addCookies([{name:'dfpreview',value:'yes',url}]);
 await go('CIV-19');
 const allNow=await p.evaluate(()=>AGUReview.searchCards());A.deepEqual(allNow.filter(c=>esp02.ids.includes(c.id)).map(c=>c.id),esp02.ids);
 A.deepEqual(allNow.filter(c=>df10.ids.includes(c.id)).map(c=>c.id),df10.ids);
 A.deepEqual(allNow.filter(c=>fin.ids.includes(c.id)).map(c=>c.id),fin.ids);
 const now=allNow.filter(c=>!esp02.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)), ids=new Set(C.map(c=>c.id));
 A.deepEqual(now.filter(x=>!ids.has(x.id)),oldCards);A.equal(now.length,oldCards.length+3);A.deepEqual(await hist(),old);
 for(const code of ['CIV-19']){
  await go(code);
  const tile=p.locator('article.agu-deck-tile');
  A.equal(await tile.getByRole('heading').innerText(),'Teoria dos contratos: formação, princípios, arras e vícios redibitórios');A.ok(await tile.getByText('Direito Civil',{exact:true}).isVisible());
  await tile.getByRole('button',{name:'Estudar baralho',exact:true}).click();
  const fresh=p.locator('[onclick^="AGUReview.deckDecide(\'novo\'"]');if(await fresh.count())await fresh.click();
  const group=C.filter(c=>c.code===code);
  const order=await p.evaluate(()=>AGUReview.deckSession().order);
  A.ok(group.every(c=>order.includes(c.id)));
  for(const item of order){
   const face=p.locator('#agu-deck-face');const newCard=C.find(c=>c.id===item);
   if(newCard){A.ok(await face.getByText(newCard.front,{exact:true}).isVisible());A.equal(await p.getByText(newCard.back,{exact:true}).count(),0);}
   await face.click();
   if(newCard){
    A.ok(await p.getByRole('group',{name:'Verso do cartão'}).getByText(newCard.back,{exact:true}).isVisible());
    const details=p.locator('details').filter({has:p.getByText('Fonte e estado jurídico',{exact:true})});await details.locator('summary').click();
    A.equal(await details.getByRole('link',{name:'Consultar fonte oficial'}).getAttribute('href'),newCard.link);
    A.equal(await details.getByRole('link',{name:'Direito Fácil · TJDFT'}).getAttribute('href'),newCard.curatorialSources[0].url);
    A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   }
   await p.locator('#agu-deck-rating-lembrei').click();
  }
 }
 const newer=await hist();A.deepEqual(newer.slice(0,old.length),old);A.equal(newer.filter(x=>ids.has(x.itemId)).length,3);
 await p.reload();A.deepEqual(await hist(),newer);A.deepEqual(errs,[]);
 const afterDecks=await decks(), extras=afterDecks.filter(d=>!oldDecks.includes(d));
 A.deepEqual(afterDecks.filter(d=>oldDecks.includes(d)),oldDecks);
 A.deepEqual(new Set(extras),new Set(C.map(c=>c.code).filter(d=>!oldDecks.includes(d))));
 console.log('DF009_BROWSER_OK',width,oldCards.length,'->',now.length,'baralhos',oldDecks.length,'->',afterDecks.length,extras,'3 cartões, links e progresso');await ctx.close();
}}finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);srv.close();process.exitCode=1;});
