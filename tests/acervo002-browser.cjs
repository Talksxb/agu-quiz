'use strict';
const {expected,deckLabel}=require('./amb-piloto-001-counts.cjs');
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),u=require('./aud-ux-browser-utils.cjs'),preview=require('./acervo002-preview.cjs');
const ROOT=path.resolve(__dirname,'..'),IS003=process.env.AGU_ACERVO==='003',LOT=IS003?'003':'002',CODE=IS003?'PEN-04':'PEN-03',TOPIC=IS003?'pen04':'pen03',PREFIX=IS003?'acv003-pen04':'acv001-pen03',OUT=path.join(__dirname,'artifacts-acervo'+LOT),CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1',READER='agu_leitor_juridico_s13_v1',z={AGU_AUTHORED_BACKLOG:[]};z.window=z;vm.runInNewContext(fs.readFileSync(path.join(ROOT,'dados/questoes-autorais-acervo'+LOT+'-'+TOPIC+'.js'),'utf8'),z);const questions=z.AGU_AUTHORED_BACKLOG;
const published=process.env.AGU_TEST_URL?process.env.AGU_TEST_URL.replace(/\/?$/,'/'):null;
let browser,server,projected;const results=[],publishedFiles=[],started=Date.now();
async function verifyPublished(){
 A.equal(published,'https://talksxb.github.io/agu-quiz/','destino público explícito');
 for(const file of [...Object.keys(projected.sourceFiles),'dados/questoes-autorais-acervo002-pen03.js','dados/flashcards-acervo002-pen03.js','dados/questoes-autorais-acervo003-pen04.js','dados/flashcards-acervo003-pen04.js']){
  const response=await fetch(new URL(file+'?acervo002_verify='+Date.now(),published),{cache:'no-store',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});
  A.equal(response.status,200,'HTTP publicado '+file);
  const bytes=Buffer.from(await response.arrayBuffer()),hash=b=>crypto.createHash('sha256').update(b).digest('hex'),actual=hash(bytes);
  A.equal(actual,hash(fs.readFileSync(path.join(ROOT,file))),'bytes publicados '+file);
  publishedFiles.push({file,url:response.url,status:response.status,bytes:bytes.length,sha256:actual,etag:response.headers.get('etag')});
 }
}
const record=(p,key=CORE)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function resources(p){await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('PEN');await p.locator('#agu-curricular-topic').selectOption(CODE)}
async function answer(p,choice,touch=false){const b=p.getByRole('button',{name:choice?'Errado':'Certo',exact:true});if(touch)await b.tap();else await b.press('Space');await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter')}
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});projected=preview();A.equal(projected.mode,'activated-source');A.equal(projected.root,ROOT);server=published?{base:published,close(){}}:await u.server(ROOT);if(published)await verifyPublished();browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 for(const width of [320,360,390,430,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<500,reducedMotion:'reduce',acceptDownloads:true,timezoneId:'America/Sao_Paulo'}),p=await ctx.newPage(),errors=[],scans={};p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-01T15:00:00-03:00'));const navigation=await p.goto(server.base),initialUrl=p.url();A.equal(navigation.status(),200);if(published)A.equal(initialUrl,published);
  A.deepEqual(await p.evaluate(()=>[AGUAuthoredQuestions.count(),AGUReview.deck().flashcards,AGUReview.deckList().length]),[expected.questions,expected.cards,expected.decks]);
  // Histórico sintético criado com ações reais do produto; não usa dados pessoais.
  A.equal(await p.evaluate(()=>AGUAuthoredQuestions.open('bkl-adm26-01')),true);await answer(p,1,width<500);const priorCore=await record(p);
  await p.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil')});const priorReview=await record(p,SRS);
  await resources(p);A.match(await p.locator('#agu-curricular-resources').innerText(),/Flashcards · 8/);A.match(await p.locator('#agu-curricular-resources').innerText(),/Questões autorais · 12/);scans.resources=await u.scan(p);
  const checked=width===390?questions:[questions[0]];
  for(const q of checked){
   const n=(await record(p)).answers.length;await resources(p);await p.getByRole('button',{name:q.title,exact:true}).press('Enter');await p.getByText(q.stem,{exact:true}).waitFor();A.equal(await p.getByText(q.why,{exact:true}).count(),0,'sem gabarito antes da tentativa');A.equal((await record(p)).answers.length,n);await answer(p,q.right,width<500);A.equal((await record(p)).answers.at(-1).question,q.id);A.equal((await record(p)).answers.at(-1).curricular_id,CODE);A.equal((await record(p)).answers.at(-1).correct,true);A.equal(await p.getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
  }
  const core=await record(p);A.deepEqual(core.answers.slice(0,priorCore.answers.length),priorCore.answers);A.deepEqual(core.topic['ADM/Poderes administrativos'],priorCore.topic['ADM/Poderes administrativos']);A.deepEqual(await record(p,SRS),priorReview);scans.feedback=await u.scan(p);
  await p.getByRole('button',{name:'Revisar cartões de '+CODE,exact:true}).press('Enter');A.deepEqual(await record(p,SRS),priorReview);await p.getByRole('button',{name:'Iniciar nova seleção (8)',exact:true}).press('Space');A.equal((await record(p,SRS)).librarySession.code,CODE);A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);
  await p.getByText('Para meu caderno · flashcard',{exact:true}).press('Enter');await p.locator('#agu-deck-notebook-input').fill(IS003?'Registro sintético: distinguir erro inevitável e evitável.':'Registro sintético: distinguir os requisitos dos arts. 24 e 25 do CP.');await p.getByRole('button',{name:'Guardar para meu caderno',exact:true}).press('Enter');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);A.ok(JSON.stringify(await record(p,READER)).includes(PREFIX+'-f001'));
  await p.locator('#agu-deck-face').press('Space');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);await p.getByRole('button',{name:'Ocultar resposta',exact:true}).press('Enter');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);await p.locator('#agu-deck-face').press('Enter');scans.back=await u.scan(p);await p.locator('.agu-deck-session').screenshot({path:path.join(OUT,TOPIC+'-'+width+'.png')});
  if(width<500)await p.locator('#agu-deck-rating-errei').tap();else await p.locator('#agu-deck-rating-errei').press('Enter');let srs=await record(p,SRS);A.equal(srs.cards[PREFIX+'-f001'].due,'2026-12-02');A.equal(srs.cards[PREFIX+'-f001'].seen,1);A.equal(srs.librarySession.index,1);
  await p.getByRole('button',{name:'Pausar e voltar',exact:true}).press('Enter');await p.reload();await p.evaluate(()=>setView('review'));await p.getByRole('button',{name:'Retomar sessão',exact:true}).press('Enter');A.equal((await record(p,SRS)).librarySession.index,1);await p.locator('#agu-deck-face').press('Enter');await p.locator('#agu-deck-rating-lembrei').press('Space');srs=await record(p,SRS);A.equal(srs.cards[PREFIX+'-f002'].due,'2026-12-08');A.equal(srs.cards[PREFIX+'-f002'].seen,1);A.deepEqual(srs.cards['ri-con-01'],priorReview.cards['ri-con-01']);A.deepEqual(srs.attempts.slice(0,priorReview.attempts.length),priorReview.attempts);
  A.deepEqual((await record(p)).answers,core.answers);A.equal(await p.evaluate(s=>AGUReview.validateBackupObject({schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:s}).length,srs),srs.attempts.length);
  await resources(p);const raw=await p.evaluate(()=>JSON.stringify(localStorage));A.equal(await p.evaluate(()=>AGUCurriculum.cards(true,'PEN-0')),false);A.equal(await p.evaluate(()=>JSON.stringify(localStorage)),raw);
  A.equal(await p.evaluate(()=>AGUReview.searchCards().filter(c=>/acv001-pen03-f00[9]|acv001-pen03-f010/.test(c.id)).length),0);
  if(width===1280){
   // Equivalência visual de 200% em área nominal 1280x900: CSS viewport 640x450,
   // DPR 2. As media queries e as coordenadas do axe usam a área útil reduzida.
   const zctx=await browser.newContext({viewport:{width:640,height:450},deviceScaleFactor:2,reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'}),zp=await zctx.newPage();
   await zp.goto(server.base);await resources(zp);A.deepEqual(await zp.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio]),[640,450,2]);scans.zoom200={method:'viewport 640x450 e DPR2, área nominal 1280x900; emulação visual de 200%, sem alegar zoom nativo ou dispositivo físico',...await u.scan(zp)};await zp.screenshot({path:path.join(OUT,TOPIC+'-zoom200.png'),fullPage:true});await zctx.close();
  }
  A.deepEqual(errors,[]);results.push({width,initialUrl,questionsChecked:checked.length,noAnswerBeforeAttempt:true,oldHistoryPreserved:true,voluntaryReview:true,hideWithoutGrading:true,notebookSynthetic:true,reloadResume:true,intervalsDays:[1,7],backupValidated:true,scans});await ctx.close();
 }
 console.log('ACERVO'+LOT+'_BROWSER_OK',JSON.stringify({mode:projected.mode,source:published?'published-url':'repository',url:server.base,widths:results.map(x=>x.width),seconds:(Date.now()-started)/1000,questionAttempts:results.reduce((n,x)=>n+x.questionsChecked,0)}));
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'jornada.json'),JSON.stringify({mode:projected?.mode,source:published?'published-url':'repository',url:server?.base,publishedFiles,sourceFiles:projected?.sourceFiles,ci:{head:process.env.AGU_PR_HEAD_SHA||process.env.GITHUB_SHA||null,base:process.env.AGU_PR_BASE_SHA||null,checkout:process.env.GITHUB_SHA||null},browser:browser?.version(),seconds:(Date.now()-started)/1000,results},null,2));await browser?.close();server?.close();projected?.cleanup()});
