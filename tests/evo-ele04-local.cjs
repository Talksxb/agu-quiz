'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
(async()=>{
 const s=await u.server(path.resolve(__dirname,'..')), b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{for(const width of [320,390,1280]){
  const p=await b.newPage({viewport:{width,height:815},hasTouch:width<500});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(s.base+'sessao-enap-constitucional.html');
  assert.equal(await p.getByRole('link',{name:'Pré-campanha',exact:true}).count(),0);
  await p.goto(s.base+'livros-agu.html');
  await p.getByRole('link',{name:'Sessão complementar: pré-campanha'}).click();
  await p.getByRole('heading',{name:/Pré-campanha: quando/}).waitFor();
  assert.match(await p.title(),/Sessão complementar/);
  assert.equal(await p.getByRole('navigation',{name:'Caminhos de estudo'}).getByRole('link').count(),4);
  assert.equal(await p.getByRole('link',{name:/Próxima matéria/}).count(),0);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.getByRole('link',{name:'Ler o capítulo de pré-campanha'}).click();
  await p.locator('#book[data-chapter-id="ele-volume-1"]').waitFor();
  assert.equal(await p.locator('#page').inputValue(),'3');
  await p.goBack();
  await p.getByRole('link',{name:'Praticar agora',exact:true}).click();
  await p.getByText(/Em maio de 2026, em entrevista comum de rádio/).first().waitFor();
  assert.equal(await p.locator('.feedback').count(),0);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers?.length??0),0);
  await p.reload();await p.getByText(/Em maio de 2026, em entrevista comum de rádio/).first().waitFor();
  assert.equal(await p.locator('.feedback').count(),0);
  await p.evaluate(()=>AGUReview.deckStart('CON-06'));const old=await p.evaluate(()=>AGUReview.deckSession());
  assert.equal(old.code,'CON-06');
  await p.goto(s.base+'sessao-eleitoral-precampanha.html');
  await p.getByRole('link',{name:'Revisar e retomar'}).click();
  assert.equal(await p.locator('#agu-deck-filter-topic').inputValue(),'ELE-04');
  assert.equal(await p.locator('.agu-deck-grid .agu-deck-tile').count(),1);
  assert.match(await p.locator('.agu-deck-grid').innerText(),/2 cartões/);
  await p.reload();assert.deepEqual(await p.evaluate(()=>AGUReview.deckSession()),old);
  assert.deepEqual(errors,[]);console.log('ELE04_GARFO_OK',width);
  await p.close();
 }}finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
