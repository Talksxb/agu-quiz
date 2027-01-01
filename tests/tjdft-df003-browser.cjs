'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), h=require('node:crypto'), path=require('node:path'), http=require('node:http'), {chromium}=require('playwright');
const {df6,df7,df8,df9,df10,fin,esp02}=require('./amb-piloto-001-counts.cjs');
const B=path.resolve(__dirname,'..'), f=require('./fixtures/tjdft-df003-projection.json'), undo=require('./tjdft-df003-historico.cjs');
const asset=fs.readFileSync(path.join(B,f.asset));
const wire={};require('node:vm').runInNewContext(asset.toString(),{window:wire});
const C=Array.from(wire.AGU_DF003_CARDS);A.equal(C.length,8); const published=process.env.AGU_DF003_PAGES;
const ids=C.map(x=>x.id), titles={'PC-25':'Recursos: preparo, apelação e agravos','PC-26':'Relevância federal no recurso especial','PC-27':'Precedentes e efeitos da afetação'};
const names={'PC-25':'pc-volume-4-pc-25','PC-26':'pc-volume-4-pc-26','PC-27':'pc-volume-4-pc-27'};
const marks=['.html','.js','.css','.json','.svg','.md'];
const mime={'html':'text/html','js':'application/javascript','css':'text/css','json':'application/json','md':'text/plain','svg':'image/svg+xml'};
const BASE=Object.fromEntries(['index.html','revisao-inteligente.js'].map(f=>[f,fs.readFileSync(path.join(B,f),'utf8')]));
const one=(s,a,b)=>{A.equal(s.split(a).length,2,a);return s.replace(a,()=>b);};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1');
 const name=u.pathname.slice(1)||'index.html';
 const f=path.resolve(B,name);
 if(!f.startsWith(B+path.sep)||!marks.includes(path.extname(f)))return res.writeHead(404).end();
 const draft=req.headers.cookie?.includes('dfpreview=yes');
 try{
  const original=fs.readFileSync(f),body=!draft&&Object.hasOwn(BASE,name)?undo(original,name):original;
  res.writeHead(200,{'content-type':(mime[path.extname(f).slice(1)]??'application/octet-stream')+'; charset=utf-8','cache-control':'no-store'}).end(body);
 }catch(e){console.error(e.message);res.writeHead(404).end();}
});
const key='agu_quiz_revisao_inteligente_v1', read=p=>p.evaluate(k=>({cards:AGUReview.searchCards(),decks:AGUReview.deckList().map(d=>d.code),count:AGUReview.deck().flashcards,store:localStorage.getItem(k),session:AGUReview.deckSession()}),key);
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
 if(published){A.equal(published,'https://talksxb.github.io/agu-quiz/');for(const name of ['index.html','revisao-inteligente.js',f.asset]){const r=await fetch(new URL(name+'?df003='+Date.now(),published),{cache:'no-store',signal:AbortSignal.timeout(20000)});A.equal(r.status,200,name);A.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync(path.join(B,name)),name);}}
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  for(const w of [320,390,430,1280]){
   const ctx=await browser.newContext({viewport:{width:w,height:w<600?810:900},isMobile:w<600,hasTouch:w<600});
   await ctx.route('**/*',r=>[url,published].filter(Boolean).some(a=>r.request().url().startsWith(a))?r.continue():r.abort());
   const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack||e.message));
   await p.goto(url+'?abrir=baralhos&tema=ENAP-TGPFH-01');
   await p.getByRole('button',{name:'Estudar baralho',exact:true}).click();
   await p.locator('#agu-deck-face').click(); await p.locator('#agu-deck-rating-lembrei').click();
   const base=await read(p); console.log("BASE",base.count,base.decks.length,base.cards.filter(c=>c.code in titles).map(c=>c.id)); A.equal(base.count,285); A.equal(base.decks.length,67);
   A.equal(base.cards.filter(c=>c.code in titles).length,0);
   await ctx.addCookies([{name:'dfpreview',value:'yes',url}]);
   if(published)await p.addInitScript(({k,b})=>{if(!localStorage.getItem(k))localStorage.setItem(k,b);},{k:key,b:base.store});
   const active=published||url;
   await p.goto(active+'?abrir=baralhos&tema=PC-25');
   const demo=await read(p); A.equal(demo.count,293+esp02.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.equal(demo.decks.length,70+esp02.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
   A.deepEqual(demo.cards.filter(c=>!esp02.ids.includes(c.id)&&!ids.includes(c.id)&&!df6.ids.includes(c.id)&&!df7.ids.includes(c.id)&&!df8.ids.includes(c.id)&&!df9.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)),base.cards);
   A.deepEqual(demo.cards.filter(c=>esp02.ids.includes(c.id)).map(c=>c.id),esp02.ids);
   A.deepEqual(demo.cards.filter(c=>ids.includes(c.id)).map(c=>c.id),ids);
   A.equal(demo.store,base.store);A.deepEqual(demo.session,base.session);
   for(const [code,title] of Object.entries(titles)){
    await p.goto(active+'?abrir=baralhos&tema='+code);
    const tile=p.locator('article.agu-deck-tile');A.equal(await tile.getByRole('heading').innerText(),title);
    await tile.getByRole('button',{name:'Estudar baralho',exact:true}).click();
    const fresh=p.locator('[onclick^="AGUReview.deckDecide(\'novo\'"]');if(await fresh.count())await fresh.click();
    const group=C.filter(c=>c.code===code);A.deepEqual((await read(p)).session.order,group.map(c=>c.id));
    for(const card of group){
     const face=p.locator('#agu-deck-face');
     A.ok(await face.getByText(card.front,{exact:true}).isVisible());
     A.equal(await p.getByText(card.back,{exact:true}).count(),0);
     await face.click();
     A.ok(await p.getByRole('group',{name:'Verso do cartão'}).getByText(card.back,{exact:true}).isVisible());
     const details=p.locator('details').filter({has:p.getByText('Fonte e estado jurídico',{exact:true})});
     await details.locator('summary').click();
     A.equal(await details.getByRole('link',{name:'Consultar fonte oficial'}).getAttribute('href'),card.link);
     for(const s of card.curatorialSources)A.equal(await details.getByRole('link',{name:s.label,exact:true}).getAttribute('href'),s.url);
     A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
     await p.locator('#agu-deck-rating-lembrei').click();
    }
   }
   const final=await read(p), store=JSON.parse(final.store),old=JSON.parse(base.store);
   for(const a of old.attempts)A.ok(store.attempts.some(b=>JSON.stringify(a)===JSON.stringify(b)));
   A.equal(store.attempts.length,old.attempts.length+8);
   await p.reload();A.equal((await read(p)).store,final.store);
   A.deepEqual(errors,[]);
   console.log('DF003_BROWSER_OK',w,base.count,'->',demo.count,base.decks.length,'->',demo.decks.length,'8 fontes, histórico antigo e novo preservados');
   await ctx.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
