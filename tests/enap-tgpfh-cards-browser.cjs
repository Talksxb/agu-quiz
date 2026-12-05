'use strict';
const A=require('node:assert/strict'), {chromium}=require('playwright'), path=require('node:path'),u=require('./aud-ux-browser-utils.cjs');
const fs=require('node:fs'),vm=require('node:vm');
const rows={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dados/flashcards-enap-tgpfh01.js'),'utf8'),rows);
const CODE='ENAP-TGPFH-01', key='agu_quiz_revisao_inteligente_v1';
const cards=rows.window.AGU_ENAP_TGPFH01_CARDS,ids=Array.from(cards,c=>c.id);
const inspect=p=>p.evaluate(()=>AGUReview.searchCards().map(x=>x.id));
const state=p=>p.evaluate(k=>localStorage.getItem(k),key);
(async()=>{
 const s=await u.server(path.resolve(__dirname,'..')),b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  A.equal(ids.length,8);A.equal(new Set(ids).size,8);
  A.ok(ids.every(id=>!/[f]0[16]$/.test(id)));
  const baseline=await b.newPage();
  await baseline.route('**/flashcards-enap-tgpfh01.js',r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
  await baseline.goto(s.base);
  const old=await inspect(baseline);await baseline.close();A.equal(old.length,146);
  for(const width of [320,390,1280]){
   const p=await b.newPage({viewport:{width,height:840},hasTouch:width<600});
   const e=[];p.on('pageerror',error=>e.push(error.message));
   await p.goto(s.base);
   const active=await inspect(p);A.deepEqual(active.filter(id=>!ids.includes(id)),old);A.equal(new Set(active).size,154);
   A.equal(await p.evaluate(()=>AGUReview.deck().flashcards),154);
   const initial=await state(p);
   await p.evaluate(()=>setView('review'));
   const deck=await p.evaluate(c=>AGUReview.deckList().find(d=>d.code===c),CODE);
   A.equal(deck.title,'Fontes, vigência e integração do Direito');A.equal(deck.discipline,'TGPFH');
   A.deepEqual(deck.cards.map(x=>x.id),ids);A.equal(await state(p),initial);
   A.equal(await p.evaluate(c=>AGUReview.deckStart(c,true),CODE),true);
   for(let i=0;i<cards.length;i++){
    const card=cards[i];await p.getByText(card.front,{exact:true}).waitFor();
    A.equal(await p.getByText(card.back,{exact:true}).count(),0);
    const face=p.locator('#agu-deck-face');
    if(width===390)await face.tap();else await face.press('Enter');
    await p.getByText(card.back,{exact:true}).waitFor();
    await p.getByText('Fonte e estado jurídico',{exact:true}).press('Enter');
    A.equal(await p.getByRole('link',{name:'Consultar fonte oficial',exact:true}).getAttribute('href'),card.link);
    await p.locator('#agu-deck-rating-lembrei').press('Enter');
   }
   let done=JSON.parse(await state(p));A.deepEqual(done.attempts.map(x=>x.itemId),ids);
   await p.reload();A.deepEqual(JSON.parse(await state(p)).attempts,done.attempts);
   A.deepEqual(e,[]);await p.close();
   console.log('ENAP_TGPFH_RUNTIME_OK',width);
  }
 }finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
