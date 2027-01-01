'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const restore=require('./flash-materias-historico.cjs');
const root=path.join(__dirname,'..');
const {df2,df3,df6,df7,df8,df9,df10,fin,df4,civ,esp02}=require('./amb-piloto-001-counts.cjs');
const payment=require('./fixtures/civ-pag03-projection.json');
const civ04Ids=new Set(civ.formacao?Object.keys(require('./fixtures/civ-formacao04-projection.json').cardRoutes):[]);
const serve=(req,res)=>{
 const parts=new URL(req.url,'http://127.0.0.1').pathname.match(/^\/(novo|antes)\/(.*)$/);
 if(!parts)return res.writeHead(404).end();
 const pathname=path.resolve(root,decodeURIComponent(parts[2]||'index.html'));
 const type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'}[path.extname(pathname)];
 if(!pathname.startsWith(root+path.sep)||!type||!fs.existsSync(pathname)||!fs.statSync(pathname).isFile())return res.writeHead(404).end();
 const bytes=fs.readFileSync(pathname);
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(parts[1]==='antes'?restore(bytes,path.relative(root,pathname)):bytes);
};
const catalog=page=>page.evaluate(()=>({
 cards:AGUReview.searchCards(),decks:AGUReview.deckList().map(d=>({code:d.code,discipline:d.discipline,ids:d.cards.map(c=>c.id),name:d.name}))
}));
const stored=page=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>key!=='agu_ultimo_estudo_v1')));
const noId=s=>!/\b(?:ADM|AMB|CON|CIV|PC|PEN|ELE|TRAB|SEG|EMP|TRIB|AGU|ESP-IA|ENAP-(?:TGPFH|DIG|DH))-\d{2,3}[A-Za-z]?\b/.test(s);
const open=async(page,url)=>{const r=await page.goto(url,{waitUntil:'domcontentloaded'});A.equal(r.status(),200);};
const library=async(page,url)=>{
 await open(page,url);
 await page.getByRole('button',{name:'Biblioteca Inteligente',exact:true}).click();
 await page.getByRole('button',{name:'Flashcards e revisões',exact:true}).click();
};
const choose=async(page,term)=>{
 const i=page.locator('#agu-deck-filter-topic');
 await i.fill(term);await i.dispatchEvent('change');
};
async function run(){
 const requested=process.env.AGU_TEST_URL;
 const server=requested?null:http.createServer(serve);
 if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const local=server?'http://127.0.0.1:'+server.address().port+'/':null;
 const base=requested?requested.replace(/\/?$/,'/'):local+'novo/';
 const b=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  let before;
  if(server) {
   const old=await b.newPage();try{
    await library(old,local+'antes/');
    before=await catalog(old);A.equal(before.cards.length,262);A.equal(before.decks.length,60);
    const bare=old.locator('.agu-deck-tile').filter({has:old.locator('.agu-deck-code:text-is("AMB-03")')});
    A.equal(await bare.locator('h3').innerText(),'Assunto AMB-03','baseline reproduz a lacuna anterior');
   }finally{await old.close()}
  }
  for(const [width,height] of [[320,568],[390,844],[430,900],[1280,850]]){
   const c=await b.newContext({viewport:{width,height},hasTouch:width<600,reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});
   try{
    const p=await c.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
    const js=p.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/revisao-inteligente.js'));
    await open(p,base+'?abrir=baralhos&tema=PC-16');
    A.deepEqual(await (await js).body(),fs.readFileSync(path.join(root,'revisao-inteligente.js')));
    const deck=p.locator('.agu-deck-grid .agu-deck-tile');
    A.equal(await deck.count(),1);
    A.match(await deck.innerText(),/^Direito Processual Civil\s+Tutela provisória e Fazenda Pública/);
    A(noId(await deck.innerText()));
    A.equal(await deck.locator('.agu-deck-code').isVisible(),false);
    A.equal(await deck.locator('.agu-deck-code').textContent(),'PC-16');
    A.equal(await p.getByRole('link',{name:'Ler o capítulo',exact:true}).count(),1);
    A.equal(await p.getByRole('link',{name:'Praticar questões',exact:true}).count(),1);
    const current=await catalog(p),civil=current.decks.find(d=>d.code==='CIV-18');
    A.equal(current.cards.length,262+esp02.cards+df2.cards+df4.cards+df3.cards+(df6.cards+df7.cards+df8.cards+df9.cards+df10.cards+fin.cards)+civ04Ids.size);A.equal(current.decks.length,60+esp02.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
    A.equal(civil.name,'Direito Civil');
    A.deepEqual(current.cards.filter(card=>payment.ids.includes(card.id)).map(card=>card.id),payment.ids);
    A.equal(civil.ids.filter(id=>payment.ids.includes(id)).length,9);
    A.deepEqual(current.cards.filter(c=>df2.ids.includes(c.id)).map(c=>c.id),df2.ids);
    A.deepEqual(current.cards.filter(c=>df4.ids.includes(c.id)).map(c=>c.id),df4.ids);
    A.deepEqual(current.cards.filter(c=>esp02.ids.includes(c.id)).map(c=>c.id),esp02.ids);
    if(before)A.deepEqual({cards:current.cards.filter(c=>!esp02.ids.includes(c.id)&&!df2.ids.includes(c.id)&&!df4.ids.includes(c.id)&&!df3.ids.includes(c.id)&&!df6.ids.includes(c.id)&&!df7.ids.includes(c.id)&&!df8.ids.includes(c.id)&&!df9.ids.includes(c.id)&&!df10.ids.includes(c.id)&&!fin.ids.includes(c.id)&&!civ04Ids.has(c.id)),decks:current.decks.filter(d=>!esp02.newTopics.includes(d.code)&&!df2.topics.includes(d.code)&&!df4.topics.includes(d.code)&&!df3.topics.includes(d.code)&&!df6.newTopics.includes(d.code)&&!df7.newTopics.includes(d.code)&&!df8.newTopics.includes(d.code)&&!df10.newTopics.includes(d.code)&&!fin.newTopics.includes(d.code)).map(d=>({...d,ids:d.ids.filter(id=>!civ04Ids.has(id)&&!df6.ids.includes(id)&&!df7.ids.includes(id)&&!df8.ids.includes(id)&&!df9.ids.includes(id)&&!df10.ids.includes(id)&&!fin.ids.includes(id))}))},before,'cartões, matrículas e todos os IDs anteriores iguais');
    A.deepEqual(await stored(p),{});
    A.equal(await p.evaluate(()=>AGUReview.deckSession()),null);
    const start=p.getByRole('button',{name:'Estudar baralho',exact:true});
    await p.keyboard.press('Tab');A(await start.evaluate(el=>document.activeElement===el));
    await p.keyboard.press('Enter');
    const session=p.locator('.agu-deck-session-head');
    A.match(await session.innerText(),/^Direito Processual Civil\s+Tutela provisória e Fazenda Pública/);
    A(noId(await session.innerText()));
    A.equal(await p.evaluate(()=>AGUReview.deckSession().code),'PC-16');
    A.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),0);
    await p.locator('#agu-deck-face').press('Enter');
    A.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),0);
    await p.locator('#agu-deck-rating-lembrei').press('Enter');
    const recorded=await stored(p);
    const id=await p.evaluate(()=>AGUReview.attemptsInfo()[0].itemId);
    A.equal(id,'pc16-piloto-f001');
    await p.reload({waitUntil:'domcontentloaded'});
    A.deepEqual(await stored(p),recorded,'reload não escreve progresso nem a agenda');
    A.match(await p.locator('.agu-deck-resume b').innerText(),/Sessão interrompida · Direito Processual Civil · Tutela provisória e Fazenda Pública/);
    await p.locator('#agu-deck-resume').press('Enter');
    A.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),1);
    A.equal(await p.locator('#agu-deck-rating-lembrei').count(),0,'sem reavaliação ao retomar');
    await library(p,base);
    const bySubject=p.locator('.agu-deck-grid .agu-deck-tile');
    A.equal(await bySubject.count(),60+esp02.decks+df2.decks+df4.decks+df3.decks+(df6.decks+df7.decks+df8.decks+df9.decks+df10.decks+fin.decks));
    const titles=await bySubject.allInnerTexts();
    A(titles.every(noId));
    A(titles.some(t=>/^Direito Civil\s+Obrigações: mora, modalidades, transmissão e pagamento/.test(t)),'título de Civil III íntegro');
    A(titles.some(t=>/^Direito Ambiental\s+Competências e cooperação ambiental/.test(t)));
    A(titles.some(t=>/^Direito Constitucional\s+Poder constituinte: reforma da Constituição/.test(t)));
    A(titles.some(t=>/^Especializações · IA e Contratos\s+Fundamentos de IA/.test(t)));
    await p.locator('#agu-deck-filter-discipline').selectOption('AMB');
    A((await bySubject.allInnerTexts()).every(s=>s.startsWith('Direito Ambiental')));
    await choose(p,'cooperação ambiental');A.equal(await bySubject.count(),1);
    A.equal(await bySubject.locator('.agu-deck-code').textContent(),'AMB-03');
    await choose(p,'AMB-03');A.equal(await bySubject.count(),1);
    const select=p.locator('#agu-card-list');
    const labels=await select.locator('optgroup').evaluateAll(xs=>xs.map(e=>e.label));
    A(labels.every(noId));A(labels.some(x=>x==='Direito Ambiental · Competências e cooperação ambiental'));
    A(labels.includes('Direito Processual Civil · Tutela provisória e Fazenda Pública'));
    A(labels.includes('Direito Civil · Obrigações: mora, modalidades, transmissão e pagamento'));
    await p.getByText(/Encontrar cartão por disciplina e tópico/).click();
    await select.selectOption(id);
    await p.getByRole('button',{name:'Estudar cartão',exact:true}).press('Enter');
    A.match(await p.locator('#agu-review-active .note').innerText(),/^Direito Processual Civil · Tutela provisória e Fazenda Pública · Flashcard autoral/);
    A(noId(await p.locator('#agu-review-active .note').innerText()));
    const history=p.locator('.agu-catalog').filter({hasText:'Histórico e exportação'});
    await history.locator('summary').click();
    A.match(await history.innerText(),/Direito Processual Civil · Tutela provisória e Fazenda Pública · lembrei/);
    A(noId(await history.innerText()));
    A.deepEqual(await p.evaluate(()=>AGUReview.attemptsInfo().map(x=>x.itemId)),[id]);
    A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'não amplia largura');
    A.deepEqual(errors,[]);
    console.log('FLASH_MATERIAS_BROWSER_OK',width,requested?'Pages':'local');
   }finally{await c.close()}
  }
 }finally{await b.close();server?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
