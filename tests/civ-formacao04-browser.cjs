'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const C=require('node:crypto'),f=require('./fixtures/civ-formacao04-projection.json'),restore=require('./civ-formacao04-historico.cjs');
const base=path.resolve(__dirname,'..'),sha=b=>C.createHash('sha256').update(b).digest('hex');
const type={'.json':'application/json','.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml'};
const remote=process.env.AGU_CIV_FORMACAO04_URL;
if(remote)A.equal(remote,'https://talksxb.github.io/agu-quiz/');
const read=file=>fs.readFileSync(path.join(base,file));
const window={};require('node:vm').runInNewContext(read(f.asset).toString(),{window});
const cards=Array.from(window.AGU_CIV_FORMACAO_CARDS),ids=cards.map(x=>x.id);
A.equal(sha(read(f.asset)),f.assetSha256);
const maps=f,newMethod=require('../livros/metodo/civ-volume-3.json');
const oldMethod=JSON.parse(restore(read('livros/metodo/civ-volume-3.json'),'livros/metodo/civ-volume-3.json'));
const exactAssets={...Object.fromEntries(Object.entries(f.files).map(([p,e])=>[p,e.after])),[f.asset]:f.assetSha256};
const liveIndex=require('./lei9469-integral-historico.cjs').projectedSha(read('index.html'),'index.html');
if(liveIndex) exactAssets['index.html']=liveIndex;
const liveBooks=require('./lei9469-integral-historico.cjs').projectedSha(read('livros-agu.html'),'livros-agu.html');
if(liveBooks) exactAssets['livros-agu.html']=liveBooks;
// ESP-IA-002: o método ativo foi ampliado; autentique o delta completo antes
// de aceitar o hash publicado. O snapshot CIV04 anterior continua obrigatório.
const methodFile='metodo-agu.js',methodLive=read(methodFile);
const espMethod=require('./fixtures/esp-ia-002-projection.json').files[methodFile];
const undoEsp=require('./esp-ia-002-historico.cjs');
const espActive=read('index.html').includes('<script src="dados/flashcards-esp-ia02.js"></script>');
function authenticateEspMethod(source){
 A.equal(sha(source),espMethod.after,'ESP-IA-002: entrada exata '+methodFile);
 const predecessor=undoEsp(source,methodFile);
 A.equal(sha(predecessor),espMethod.before,'ESP-IA-002: predecessor exato '+methodFile);
 A.equal(sha(predecessor),f.files[methodFile].after,'CIV04: método histórico autenticado');
 return sha(source);
}
if(espActive){
 exactAssets[methodFile]=authenticateEspMethod(methodLive);
 A.throws(()=>authenticateEspMethod(Buffer.concat([methodLive,Buffer.from('\n')])),/ESP-IA-002: entrada exata/);
 A.throws(()=>authenticateEspMethod(Buffer.from(methodLive.toString('utf8').replaceAll('esp-ia-02','esp-ia-XX').replaceAll('ESP-IA-002','ESP-IA-XXX'))),/ESP-IA-002: entrada exata/);
}else A.equal(sha(methodLive),f.files[methodFile].after,'CIV04: método legado exato');

const reviewLive=read('revisao-inteligente.js');
const reviewBeforeDf3=require('./tjdft-df003-historico.cjs')(reviewLive,'revisao-inteligente.js');
A.equal(sha(reviewBeforeDf3),f.files['revisao-inteligente.js'].after,'CIV04: revisão histórica autenticada');
exactAssets['revisao-inteligente.js']=sha(reviewLive);

const exactLegacy=Object.fromEntries(Object.keys(f.files).map(x=>[x,restore(read(x),x)]));
const s=http.createServer((req,res)=>{
 let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const legacy=rel.startsWith('/legacy-base/');if(legacy)rel=rel.slice('/legacy-base'.length);
 const fPath=path.resolve(base,'.'+(rel==='/'?'/index.html':rel));
 if(!fPath.startsWith(base+path.sep)||rel.split('/').some(x=>x.startsWith('.'))){res.writeHead(404).end();return;}
 const name=path.relative(base,fPath);
 if(legacy&&name===f.asset){res.writeHead(404).end();return;}
 if(legacy&&exactLegacy[name]){
  res.writeHead(200,{'Content-Type':type[path.extname(fPath)]+'; charset=utf-8','Cache-Control':'no-store'}).end(exactLegacy[name]);return;
 }
 fs.readFile(fPath,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':(type[path.extname(fPath)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-store'});res.end(err?'missing':data)});
});
const axeSource=require('axe-core').source;
const L='agu_livros_reader_v1',R='agu_quiz_revisao_inteligente_v1',at='2026-11-20T12:00:00Z',when='2026-12-10',book='civ-volume-3',sect=book+'-cap-04-s06',reader='/livros-agu.html?livro='+book+'&secao=';
const oldOne='fc-civ-001-01';
const existing={schema:'agu-review-v1',created:at,cards:{[oldOne]:{seen:1,stage:0,due:when,errors:1,ease:'errei'}},attempts:[{id:'civ04-control-old',itemId:oldOne,kind:'flashcard',code:'CIV-18',at,rating:'errei',selected:null,correct:null,sourceStatus:'Histórico sintético',due:when,stage:0}],librarySession:{code:'CIV-18',order:[oldOne,'fc-civ-001-02'],index:0,ratings:{},revealed:false,status:'em_andamento',startedAt:at}};
const reading={[book]:{page:32,sectionId:'civ-volume-3-cap-03-s09',done:[0,12],methodEdition:'0.1-piloto',updated:at},'adm-53':{page:2,done:[0],updated:at}};
const seed=([r,l,rs,ls])=>{if(!localStorage.getItem(r))localStorage.setItem(r,JSON.stringify(rs));if(!localStorage.getItem(l))localStorage.setItem(l,JSON.stringify(ls));};
async function run(){
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const local='http://127.0.0.1:'+s.address().port;
 const url=remote?remote.slice(0,-1):local;
 if(remote){
  let last;
  for(let n=0;n<12;n++){
   try{
    await Promise.all(Object.entries(exactAssets).map(async([p,sum])=>{
     const u=new URL(p,remote);u.searchParams.set('civ04',sum.slice(0,15));
     const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,p);A.equal(sha(Buffer.from(await r.arrayBuffer())),sum,p);
    }));last=null;break;
   }catch(e){last=e;await new Promise(r=>setTimeout(r,2000));}
  }
  if(last)throw last;
  console.log('CIV_FORMACAO04_PAGES_BYTES_OK',Object.keys(exactAssets).length);
 }
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,headless:true,args:['--no-sandbox']});

 try{
 const ctrl=await browser.newContext(), q=await ctrl.newPage();
 await ctrl.route('**/*',r=>r.request().url().startsWith(local+'/')?r.continue():r.abort());
 await q.goto(local+'/legacy-base/index.html?abrir=baralhos&tema=CIV-19');
 const historic=await q.evaluate(()=>({cards:AGUReview.searchCards(),count:AGUReview.deck().flashcards,expectedCiv:AGUReview.availableForTopic('CIV-19').map(x=>x.id)}));
 await ctrl.close();
 A.equal(historic.expectedCiv.length,2); A.equal(historic.count,279);
 for(const w of [320,390,430,1280]){
  const c=await browser.newContext({viewport:{width:w,height:820},isMobile:w<600,hasTouch:w<600,reducedMotion:'reduce',ignoreHTTPSErrors:process.env.AGU_CIV_FORMACAO04_PROXY==='1'});
  await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
  await c.addInitScript(seed,[R,L,existing,reading]);
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(10000);
  await p.goto(url+reader+sect,{waitUntil:'domcontentloaded'});
  const flow=p.locator('#'+sect+' .civ04-flow');
  await flow.waitFor();
  A.equal(await p.locator('#page').inputValue(),'39');
  A.equal(await p.locator('#read-full .method-section').count(),40);
  A.equal(await p.locator('#read-full .method-figure').count(),3);
  A.equal(await flow.locator('ol>li').count(),4);
  A.equal(await p.evaluate(()=>document.activeElement.id),sect);
  await p.keyboard.press('Tab');
  A.equal(await p.getByRole('link',{name:'Ir à aplicação no caso do laudo'}).evaluate(e=>e===document.activeElement),true);
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>document.activeElement.textContent==='Aplicação ao caso do laudo');
  const zoom=await p.addStyleTag({content:':root{font-size:200%}#read-full{font-size:40px !important}'});
  const dims=await flow.evaluate(e=>({vw:innerWidth,body:document.documentElement.scrollWidth,flowClient:e.clientWidth,flowScroll:e.scrollWidth,px:parseFloat(getComputedStyle(e).fontSize)}));
  A.equal(dims.vw,w);A.equal(dims.body,w);A.equal(dims.flowClient,dims.flowScroll);A.equal(dims.px,40);
  await zoom.evaluate(e=>e.remove());
  await p.addScriptTag({content:axeSource});
  const axe=await p.evaluate(async id=>(await axe.run(document.querySelector('#'+id+' figure'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id),sect);
  A.deepEqual(axe,[]);
  await p.locator('#mode').selectOption('guided');
  A.equal(await p.locator('#guided-full .civ04-flow li').count(),4);
  await p.locator('#mode').selectOption('integral');
  await p.locator('#'+sect).getByRole('button',{name:'Revisar cartões deste capítulo',exact:true}).press('Enter');
  await p.getByRole('heading',{name:'Revisar · Capítulo 4',exact:true}).waitFor();
  const list=p.locator('#review-list button[data-card-id]'),face=p.locator('#review-face');
  A.deepEqual(await list.evaluateAll(es=>es.map(e=>e.dataset.cardId)),ids);
  A.equal(await face.locator('.feedback').count(),0);
  const links=[],sources=[];
  for(const card of cards){
   const button=list.filter({hasText:card.front});
   await button.press('Enter');
   A.equal(await face.locator('h2').textContent(),card.front);
   A.equal(await face.locator('.feedback').count(),0);
   A.equal((await face.textContent()).includes(card.back),false);
   A.equal(await face.locator('.agu-card-chapter-link').count(),0);
   const show=face.getByRole('button',{name:'Mostrar resposta',exact:true});
   await show.press('Enter');
   A.equal(await face.locator('.feedback p').textContent(),card.back);
   const link=face.getByRole('link',{name:'Ler a seção no Capítulo 4',exact:true});
   const href=await link.getAttribute('href'),dest=maps.cardRoutes[card.id],expected=reader+dest;
   A.equal(href,expected.slice(1));A.equal(await link.getAttribute('target'),'_blank');
   const [opened]=await Promise.all([p.waitForEvent('popup'),link.press('Enter')]);
   await opened.waitForURL(url+expected);
   await opened.waitForFunction(id=>document.activeElement.id===id,dest);
   A.equal(await opened.locator('#page').inputValue(),String(newMethod.sections.find(x=>x.id===dest).page));
   await opened.close();
   const details=face.locator('details').filter({hasText:'Fonte e estado jurídico'});await details.locator('summary').press('Enter');
   const official=details.getByRole('link',{name:'Consultar fonte oficial'});
   A.equal(await official.getAttribute('href'),card.link);A.equal(await official.getAttribute('target'),'_blank');
   A.match(card.link,/^https:\/\/(www\.planalto\.gov\.br|scon\.stj\.jus\.br)\//);
   links.push(dest);sources.push(new URL(card.link).hash);
  }
  await p.getByRole('button',{name:'Voltar à seção lida',exact:true}).press('Enter');
  // Focus moves synchronously; the reader records the visible section in an observer.
  await p.waitForFunction(([id,storage,bookId])=>{
   const saved=JSON.parse(localStorage.getItem(storage))?.[bookId];
   return document.activeElement.id===id && document.querySelector('#page').value==='39' &&
    saved?.page===39 && saved?.sectionId===id;
  },[sect,L,book]);
  await p.reload({waitUntil:'domcontentloaded'});await flow.waitFor();await p.waitForFunction(()=>document.querySelector('#page').value==='39');
  const saved=await p.evaluate(([l,r])=>[JSON.parse(localStorage.getItem(l)),JSON.parse(localStorage.getItem(r))],[L,R]);
  A.deepEqual(saved[0][book].done,reading[book].done);A.deepEqual(saved[0]['adm-53'],reading['adm-53']);A.deepEqual(saved[1],existing);
  // Verify all three legacy review entrypoints are unchanged, with no new cards mixed into them.
  const legacy=[];
  for(const n of [1,2,3]){
   const id=oldMethod.chapterReviewCTAs[n];await p.goto(url+reader+id,{waitUntil:'domcontentloaded'});
   await p.locator('#'+id).getByRole('button',{name:'Revisar cartões deste capítulo',exact:true}).press('Enter');
   await p.getByRole('heading',{name:'Revisar · Capítulo '+n,exact:true}).waitFor();
   const actual=await p.locator('#review-list button[data-card-id]').evaluateAll(x=>x.map(b=>b.dataset.cardId));
   A.deepEqual(actual,oldMethod.reviewCards.filter(x=>x.chapter===n).map(x=>x.cardId));legacy.push(actual.length);
  }
  await p.goto(url+'/index.html?abrir=baralhos&tema=CIV-19');
  await p.getByRole('heading',{name:/Teoria dos contratos: formação, princípios, arras e vícios redibitórios/}).waitFor();
  A.equal(await p.getByRole('button',{name:'Estudar baralho',exact:true}).count(),1);
  const all=await p.evaluate(()=>({cards:AGUReview.searchCards(),count:AGUReview.deck().flashcards,topic:AGUReview.availableForTopic('CIV-19').map(x=>x.id),legacy:AGUReview.deckSession()}));
  const {df3,df6,df7,df8,df9,df10,fin,esp02}=require('./amb-piloto-001-counts.cjs');
  A.equal(all.count,historic.count+6+esp02.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards));A.deepEqual(all.cards.filter(c=>!esp02.ids.includes(c.id)&&!ids.includes(c.id)&&!df3.ids.includes(c.id)&&!df6.ids.includes(c.id)&&!df7.ids.includes(c.id)&&!df8.ids.includes(c.id)&&!df9.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)),historic.cards);
  A.deepEqual(all.cards.filter(c=>esp02.ids.includes(c.id)).map(c=>c.id),esp02.ids);
  A.deepEqual(all.topic.filter(x=>!ids.includes(x)&&!df9.ids.includes(x)),historic.expectedCiv);A.deepEqual(all.topic.filter(x=>df9.ids.includes(x)),df9.ids);A.equal(all.topic.length,8+df9.cards);A.deepEqual(all.legacy,existing.librarySession);
  A.deepEqual(errors,[]);
  await p.goto(url+reader+sect,{waitUntil:'domcontentloaded'});
  await p.locator('#'+sect).getByRole('button',{name:'Revisar cartões deste capítulo',exact:true}).press('Enter');
  await p.getByRole('heading',{name:'Revisar · Capítulo 4',exact:true}).waitFor();
  await list.first().press('Enter');
  await face.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');
  await face.getByRole('button',{name:'Lembrei',exact:true}).click();
  const reviewed=await p.evaluate(([k,id])=>{
   const x=JSON.parse(localStorage.getItem(k));return {attempts:x.attempts,old:x.cards['fc-civ-001-01'],new:x.cards[id]};
  },[R,ids[0]]);
  A.deepEqual(reviewed.old,existing.cards[oldOne]);A.deepEqual(reviewed.attempts[0],existing.attempts[0]);
  A.equal(reviewed.attempts.length,2);A.equal(reviewed.attempts[1].itemId,ids[0]);A.equal(reviewed.new.seen,1);
  await p.reload({waitUntil:'domcontentloaded'});A.equal(await p.evaluate(([k,id])=>JSON.parse(localStorage.getItem(k)).cards[id].seen,[R,ids[0]]),1);
  console.log('CIV_FORMACAO04_BROWSER_OK',w,legacy.join(','),historic.count,'→',all.count,'6 rotas, agenda e avaliação');
  await c.close();
 }
 // The batch fails closed if even one ID is wrong.
 const guard=await browser.newContext(),p=await guard.newPage();
 await p.route('**/flashcards-civ-formacao.js',async r=>{const x=await r.fetch();return r.fulfill({response:x,body:(await x.text()).replace('fc-civ-formacao-001-06','fc-civ-formacao-001-07')});});
 await p.goto(local+'/index.html?abrir=baralhos&tema=CIV-19');
 const guardIds=await p.evaluate(()=>AGUReview.availableForTopic('CIV-19').map(x=>x.id));
 const later=require('./amb-piloto-001-counts.cjs').df9;
 A.deepEqual(guardIds.filter(x=>!later.ids.includes(x)),historic.expectedCiv);A.deepEqual(guardIds.filter(x=>later.ids.includes(x)),later.ids);A.equal(guardIds.length,2+later.cards);
 await guard.close();
 }finally{await browser.close();}

}
run().then(()=>s.close()).catch(e=>{console.error(e);s.close();process.exitCode=1});
