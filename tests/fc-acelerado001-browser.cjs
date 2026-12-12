'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const {cards,decks,payload}=require('./fc-acelerado001-validacao.cjs');
const idset=new Set(cards.map(x=>x.id));
const live=process.env.AGU_FC001_URL;
const root=path.resolve(__dirname,'..');
if(live)A.equal(live,'https://talksxb.github.io/agu-quiz/');
const get=p=>p.evaluate(()=>({cards:AGUReview.searchCards(),count:AGUReview.deck().flashcards,s:AGUReview.deckSession(),tries:AGUReview.attemptsInfo(),practice:AGUAuthoredQuestions.count()}));
const nav=async p=>{await p.getByRole('button',{name:'Biblioteca Inteligente',exact:true}).click();await p.getByRole('button',{name:'Flashcards e revisões',exact:true}).click()};
const tile=(p,title)=>p.locator('.agu-deck-tile').filter({has:p.getByRole('heading',{name:title,exact:true})});
async function turn(p,width){const f=p.locator('#agu-deck-face');return width<=430?f.tap():f.press('Enter');}
(async()=>{
 const S=live?{base:live,close(){}}:await u.server(root);
 const B=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox'],...(live&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 try{
 if(live){
  const C=await B.newContext({ignoreHTTPSErrors:true});
  try{
   for(const filename of [payload,'index.html','revisao-inteligente.js','catalogo-disciplinas.js']){
    const url=new URL(filename,live);url.searchParams.set('fc001',Date.now());const r=await C.request.get(url.href,{timeout:15000});A.equal(r.status(),200,filename);A.deepEqual(await r.body(),fs.readFileSync(path.join(root,filename)),filename);
   }
  }finally{await C.close();}
 }
 for(const width of [320,390,1280]){
  const errors=[];const setup=async ctx=>{const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));return p;};
  const opts={viewport:{width,height:850},hasTouch:width<=430,isMobile:width<=430,ignoreHTTPSErrors:!!live};
  const legacy=await B.newContext(opts), p=await setup(legacy);
  const route='**/'+payload;
  await p.route(route,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
  await p.goto(S.base);await nav(p);
  await p.locator('#agu-deck-filter-discipline').selectOption('TGPFH');
  await tile(p,'Fontes, vigência e integração do Direito').getByRole('button',{name:'Estudar baralho',exact:true}).click();await turn(p,width);await p.locator('#agu-deck-rating-lembrei').click();
  const prior=await get(p);A.ok(prior.s?.status==='em_andamento');A.equal(prior.tries.length,1);
  await p.unroute(route);await p.reload();
  const now=await get(p);
  A.equal(now.count,prior.count+49);A.equal(now.count,now.cards.length);A.equal(now.practice,prior.practice);A.deepEqual(now.s,prior.s);A.deepEqual(now.tries,prior.tries);
  A.deepEqual(now.cards.filter(c=>!idset.has(c.id)),prior.cards);
  A.deepEqual(now.cards.filter(c=>idset.has(c.id)).map(({id,code,front,back,source})=>({id,code,front,back,source})),cards.map(({id,code,front,back,source})=>({id,code,front,back,source})));
  await legacy.close();
  for(const [code,d] of Object.entries(decks)){
   const c=await B.newContext(opts), q=await setup(c);
   // Isola apenas os outros dois lotes do mesmo baralho no teste da leva FC-001.
   if(code==='CIV-18')for(const asset of ['flashcards-civ-mora-leitura.js','flashcards-civ-pag03.js'])await q.route('**/'+asset,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
   await q.goto(S.base);await nav(q);
   await q.locator('#agu-deck-filter-discipline').selectOption(d.discipline);
   const el=tile(q,d.title);A.match(await el.innerText(),new RegExp(d.count+' cartões'));
   await el.getByRole('button',{name:'Estudar baralho',exact:true}).click();
   A.deepEqual(await q.evaluate(()=>AGUReview.deckSession().order),d.ids);
   const limit=width===390?d.ids.length:1;
   for(const id of d.ids.slice(0,limit)){
    const x=cards.find(c=>c.id===id);
    A.equal(await q.getByText(x.front,{exact:true}).count(),1);A.equal(await q.getByText(x.back,{exact:true}).count(),0);
    await turn(q,width);A.ok(await q.getByText(x.back,{exact:true}).isVisible());
    await q.getByText('Fonte e estado jurídico',{exact:true}).click();
    A.equal(await q.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),x.link);
    await q.locator('#agu-deck-rating-lembrei').click();
   }
   await q.reload();A.deepEqual((await get(q)).tries.map(t=>[t.itemId,t.rating]),d.ids.slice(0,limit).map(id=>[id,'lembrei']));
   A.ok(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await c.close();
  }
  A.deepEqual(errors,[]);console.log(live?'FC_ACELERADO_001_PAGES_OK':'FC_ACELERADO_001_BROWSER_OK',width,prior.count,now.count,width===390?49:6);
 }
 }finally{await B.close();S.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
