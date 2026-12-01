/* BACKLOG-TRAB-003: validação do produto persistido; cópia revertida como controle histórico. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const ROOT=path.resolve(__dirname,'..'), OUT=path.join(__dirname,'artifacts-backlog-trab-003-lab');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8'), git=(...a)=>execFileSync('git',a,{cwd:ROOT,encoding:'utf8',maxBuffer:20*1024*1024}).trim();
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const head=git('rev-parse','HEAD');assert.equal(head,process.env.EXPECTED_HEAD,'checkout must be exact PR head');
const base='035f13392521cb2fd29db1cd3aa2e02a541b4cbf';
const reconciliation=require('./trab003-mobile003-reconciliation.cjs');
const gitFile=(ref,file)=>execFileSync('git',['show',ref+':'+file],{cwd:ROOT,encoding:'utf8',maxBuffer:20*1024*1024});
assert.equal(git('merge-base',base,head),base);
const tracked=execFileSync('git',['ls-tree','-r','-z','HEAD'],{cwd:ROOT,encoding:'utf8',maxBuffer:20*1024*1024}).split('\0').filter(Boolean).map(x=>{const [meta,file]=x.split('\t');const [mode,type,sha]=meta.split(' ');assert.equal(type,'blob');return{mode,sha,file}});
function verifyCheckout(){for(const x of tracked){const f=path.join(ROOT,x.file);const b=x.mode==='120000'?Buffer.from(fs.readlinkSync(f)):fs.readFileSync(f);assert.equal(blob(b),x.sha,'checkout bytes '+x.file)}assert.equal(git('status','--porcelain','--untracked-files=no'),'');}
verifyCheckout();
const sourcePaths=['docs/candidatos/BACKLOG-TRAB-003-A.json','docs/candidatos/BACKLOG-TRAB-003-BC.json'];
const expectedBlobs=['a626b4140a58b16c2f163d71bbada7a0d5aa2124','4fd1f365c39a8710b14ae941dff671e09781250d'];
for(const [i,f] of sourcePaths.entries())assert.equal(blob(fs.readFileSync(path.join(ROOT,f))),expectedBlobs[i],'candidate blob changed; re-review required');
const lots=sourcePaths.map(f=>JSON.parse(read(f))), candidateQuestions=lots.flatMap(x=>x.questions),candidateCards=lots.flatMap(x=>x.cards),vm=require('node:vm'),z={AGU_AUTHORED_BACKLOG:[]};z.window=z;vm.runInNewContext(read('dados/questoes-autorais-backlog-trab003.js'),z);vm.runInNewContext(read('dados/flashcards-trab003.js'),z);const questions=JSON.parse(JSON.stringify(z.AGU_AUTHORED_BACKLOG)),cards=JSON.parse(JSON.stringify(z.AGU_TRAB003_CARDS));const approval=JSON.parse(read('docs/BACKLOG-TRAB-003-aprovacao-recortes.json'));assert.deepEqual(questions.map(q=>[q.id,q.right,q.stem]),candidateQuestions.map(q=>[q.id,q.right,q.stem]));assert.deepEqual(cards.map(c=>c.id),candidateCards.map(c=>c.id));assert.deepEqual(questions.map(q=>[q.id,q.right,q.evidence.ref,q.evidence.url]),approval.questions.map(q=>[q.id,q.right,q.source,q.url]));assert.deepEqual(cards.map(c=>[c.id,c.version,c.link]),approval.cards.map(c=>[c.id,c.version,c.url]));
const codes=Array.from({length:26},(_,i)=>'TRAB-'+String(i+1).padStart(2,'0'));
assert.deepEqual(approval.gate05.rows.map(r=>r.code),codes);for(const r of approval.gate05.rows){const c=cards.find(x=>x.id===r.cardId);assert.equal(c.code,r.code);const n=approval.gate06.rows.find(x=>x.code===r.code);const p=approval.gate07.rows.find(x=>x.code===r.code);const g=approval.gate08.rows.find(x=>x.code===r.code);assert.equal(c.version,g?g.version:p?p.version:n?n.version:r.version);if(n){assert.equal(n.previousVersion,r.version);assert.equal(n.version,r.version+1);assert.equal(n.cardId,r.cardId);}assert.ok(c.caseNote.includes(r.complemento));for(const url of r.fontes)assert.ok(c.caseNote.includes(url));assert.ok(r.residual&&r.status==='complemento_pontual_integrado_residual_aberto');}
assert.equal(approval.gate06.rows.length,26);assert.equal(new Set(approval.gate06.rows.map(r=>r.code)).size,26);for(const r of approval.gate06.rows){const c=cards.find(x=>x.id===r.cardId);assert.equal(c.code,r.code);const p=approval.gate07.rows.find(x=>x.code===r.code);const g=approval.gate08.rows.find(x=>x.code===r.code);assert.equal(c.version,g?g.version:p?p.version:r.version);if(p){assert.equal(p.previousVersion,r.version);assert.equal(p.version,r.version+1);assert.equal(p.cardId,r.cardId);}assert.ok(c.caseNote.includes(r.complemento));for(const url of r.fontes)assert.ok(c.caseNote.includes(url));assert.ok(r.residual&&r.status==='complemento_substantivo_integrado_residual_aberto');}assert.deepEqual(approval.gate06.remainingCodes,codes.filter(code=>!approval.gate06.rows.some(r=>r.code===code)));assert.equal(approval.gate07.rows.length,26);assert.equal(new Set(approval.gate07.rows.map(r=>r.code)).size,26);for(const r of approval.gate07.rows){const c=cards.find(x=>x.id===r.cardId);assert.equal(c.code,r.code);const g=approval.gate08.rows.find(x=>x.code===r.code);assert.equal(c.version,g?g.version:r.version);if(g){assert.equal(g.previousVersion,r.version);assert.equal(g.version,r.version+1);assert.equal(g.cardId,r.cardId);}assert.ok(c.caseNote.includes(r.complemento));for(const url of r.fontes)assert.ok(c.caseNote.includes(url));assert.ok(r.residual&&r.status==='complemento_substantivo_integrado_residual_aberto');}assert.deepEqual(approval.gate07.remainingCodes,codes.filter(code=>!approval.gate07.rows.some(r=>r.code===code)));assert.equal(approval.gate08.rows.length,21);assert.equal(new Set(approval.gate08.rows.map(r=>r.code)).size,21);for(const r of approval.gate08.rows){const c=cards.find(x=>x.id===r.cardId);assert.equal(c.code,r.code);assert.equal(c.version,r.version);assert.ok(c.caseNote.includes(r.complemento));for(const url of r.fontes)assert.ok(c.caseNote.includes(url));assert.ok(r.residual&&r.status==='complemento_substantivo_integrado_residual_aberto');}assert.deepEqual(approval.gate08.remainingCodes,codes.filter(code=>!approval.gate08.rows.some(r=>r.code===code)));assert.equal(questions.length,30);assert.equal(cards.length,27);assert.equal(new Set([...questions,...cards].map(x=>x.id)).size,57);
for(const q of questions){assert.equal(q.curricularIds.length,1);assert.ok(codes.includes(q.curricularIds[0]));assert.equal(q.reviewCode,q.curricularIds[0]);assert.deepEqual(q.opts,['Certo','Errado']);assert.ok([0,1].includes(q.right));assert.ok(q.why.startsWith(q.right?'ERRADO.':'CERTO.'));assert.ok(q.evidence?.limit&&q.evidence?.basis&&/^https:\/\//.test(q.source?.url));}
for(const c of cards){assert.equal(c.notOfficial,true);assert.equal(c.kind,'flashcard');assert.ok(codes.includes(c.code));assert.ok(c.front&&c.back&&c.source&&/^https:\/\//.test(c.link));}
for(const code of codes){assert.ok(questions.some(x=>x.curricularIds[0]===code));assert.ok(cards.some(x=>x.code===code));}
const undo=require('./backlog-trab-003-legado.cjs'),reverse=require('./backlog-trab-002-legado.cjs');const branches=reconciliation.split(read('index.html'));const baselineIndex=branches.mobile,baselineReview=undo(read('revisao-inteligente.js'),'revisao-inteligente.js');assert.equal(undo(read('index.html'),'index.html'),branches.common);assert.equal(baselineIndex,gitFile(base,'index.html'));assert.equal(baselineReview,gitFile(base,'revisao-inteligente.js'));assert.throws(()=>reconciliation.split(read('index.html')+'\n'));assert.equal(reverse(read('index.html'),'index.html'),reverse(baselineIndex,'index.html'));assert.equal(reverse(read('revisao-inteligente.js'),'revisao-inteligente.js'),reverse(baselineReview,'revisao-inteligente.js'));assert.throws(()=>reverse(read('index.html')+'\n','index.html'));assert.throws(()=>reverse(read('revisao-inteligente.js')+'\n','revisao-inteligente.js'));assert.throws(()=>undo(read('index.html')+'\n','index.html'));assert.throws(()=>undo(read('revisao-inteligente.js')+'\n','revisao-inteligente.js'));
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'unique anchor: '+a.slice(0,100));return s.replace(a,()=>b)};
const report={head,base,trackedFiles:tracked.length,checkoutBytesVerified:true,candidateBlobs:expectedBlobs,questions:30,cards:27,ids:26,baselineReversal:true,legalRecorteReviewed:true,legalIntegralCertification:false,published:false,results:[]};
function save(name){fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,name),JSON.stringify(report,null,2)+'\n')}
save('node.json');console.log('TRAB003_INTEGRATED_NODE_OK',JSON.stringify(report));
if(process.argv.includes('--node'))process.exit(0);
assert.ok(process.argv.includes('--browser'));
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'agu-trab003-lab-'));
let browser,oldServer,newServer;
// Controle histórico: checkout dos mesmos bytes com restituição exata do novo delta.
const projection=questions;
function materialize(){for(const x of tracked){const f=path.join(scratch,x.file);fs.mkdirSync(path.dirname(f),{recursive:true});if(x.mode==='120000')fs.symlinkSync(fs.readlinkSync(path.join(ROOT,x.file)),f);else fs.copyFileSync(path.join(ROOT,x.file),f)}fs.writeFileSync(path.join(scratch,'index.html'),baselineIndex);fs.writeFileSync(path.join(scratch,'revisao-inteligente.js'),baselineReview);}
const snapshot=p=>p.evaluate(()=>({q:AGUAuthoredQuestions.count(),questionRows:JSON.parse(JSON.stringify(Q)),cards:AGUReview.deckList().flatMap(d=>d.cards),topics:AGUCurriculum.collect().topics,deckCount:AGUReview.deckList().length}));
const index=xs=>Object.fromEntries(xs.map(x=>[x.id,x]));
const CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1',READER='agu_leitor_juridico_s13_v1';
const record=(p,key)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function answer(p,choice,width){const b=p.getByRole('button',{name:choice?'Errado':'Certo',exact:true});if(width<500)await b.tap();else await b.press('Space');await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter')}
(async()=>{
 materialize();oldServer=await u.server(scratch);newServer=await u.server(ROOT);browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const original=await browser.newContext();const op=await original.newPage();await op.goto(oldServer.base);const baseline=await snapshot(op);assert.equal(baseline.q,60);assert.equal(baseline.cards.length,66);assert.equal(baseline.deckCount,17);await original.close();
 for(const width of [320,360,390,430,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<500,reducedMotion:'reduce',acceptDownloads:true,timezoneId:'America/Sao_Paulo'}),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto(newServer.base);
  const got=await snapshot(p),old=index(baseline.cards),now=index(got.cards);
  assert.equal(got.q,90);assert.equal(got.cards.length,93);assert.equal(got.deckCount,41);assert.deepEqual(got.questionRows.slice(0,baseline.q),baseline.questionRows,'legacy questions byte-for-value preserved');assert.deepEqual(got.questionRows.slice(baseline.q),questions,'integrated authorial content');
  for(const c of baseline.cards)assert.deepEqual(now[c.id],old[c.id],'legacy card '+c.id);
  for(const t of baseline.topics){const next=got.topics.find(x=>x.id===t.id);assert.ok(next);for(const key of ['historical','official','books','laws'])assert.deepEqual(next[key],t[key]);for(const a of t.authored)assert.ok(next.authored.some(q=>q.id===a.id));}
  for(const c of cards)assert.ok(now[c.id]);
  for(const code of codes){const t=got.topics.find(x=>x.id===code);assert.ok(t);const qs=questions.filter(q=>q.curricularIds[0]===code),cs=cards.filter(c=>c.code===code);assert.ok(qs.every(q=>t.authored.some(x=>x.id===q.id)));assert.ok(cs.every(c=>t.cards.some(x=>x.id===c.id)));assert.equal(await p.evaluate(code=>!!AGUReview.exactDeck(code),code),true);}
  for(const c of cards)assert.equal(await p.evaluate(id=>AGUReview.notebookEligibleCard(id)?.id,c.id),c.id);
  await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('TRAB');await p.locator('#agu-curricular-topic').selectOption('TRAB-13');
  const scans={resources:await u.scan(p)};
  const chosen=width===1280?projection:projection.filter(q=>['bkl-trab003-13-02','bkl-trab21-01','bkl-trab003-03-01'].includes(q.id));
  for(const q of chosen){
    assert.equal(await p.evaluate(id=>AGUAuthoredQuestions.open(id,true),q.id),true);
    await p.getByText(q.stem,{exact:true}).waitFor();await answer(p,q.right,width);
    const core=await record(p,CORE),a=core.answers.at(-1);assert.equal(a.question,q.id);assert.equal(a.curricular_id,q.curricularIds[0]);assert.equal(a.correct,true);
    if(q.id==='bkl-trab003-13-02')scans.feedback=await u.scan(p);
  }
  await p.evaluate(()=>{setView('review');AGUReview.deckStart('TRAB-13',true)});
  await p.getByText('Para meu caderno · flashcard',{exact:true}).press('Enter');await p.locator('#agu-deck-notebook-input').fill('Nota sintética: distinguir cronograma geral de cautelar.');await p.getByRole('button',{name:'Guardar para meu caderno',exact:true}).press('Enter');const notebook=await record(p,READER);assert.ok(cards.filter(c=>c.code==='TRAB-13').some(c=>JSON.stringify(notebook).includes(c.id)));assert.equal((await record(p,SRS))?.attempts?.length||0,0);scans.notebook=await u.scan(p);
  await p.locator('#agu-deck-face').press('Enter');scans.revealed=await u.scan(p);
  await p.locator('#agu-deck-rating-lembrei').press('Space');
  const srs=await record(p,SRS);assert.equal(srs.attempts.length,1);
  assert.ok(cards.some(c=>c.id===srs.attempts[0].itemId&&c.code==='TRAB-13'));
  await p.reload();assert.deepEqual(await record(p,SRS),srs);const core=await record(p,CORE);
  await p.goto(newServer.base+'?abrir=backup');const dl=p.waitForEvent('download');await p.getByRole('button',{name:'Exportar cópia completa',exact:true}).click();const bytes=fs.readFileSync(await(await dl).path());const other=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Sao_Paulo'}),rest=await other.newPage();rest.on('dialog',d=>d.accept());await rest.goto(newServer.base+'?abrir=backup');await rest.locator('#agu-s20-backup-file').setInputFiles({name:'trab003-sintetico.json',mimeType:'application/json',buffer:bytes});await rest.waitForFunction(k=>!!localStorage.getItem(k),CORE);assert.deepEqual((await record(rest,CORE)).answers,core.answers);assert.deepEqual((await record(rest,SRS)).cards,srs.cards);assert.deepEqual((await record(rest,SRS)).attempts,srs.attempts);assert.deepEqual(await record(rest,READER),notebook);scans.backup=await u.scan(rest);await other.close();
  assert.deepEqual(errors,[]);report.results.push({width,questionsAnswered:chosen.length,all26ExactIds:true,all57VisibleInIntegratedProduct:true,legacyCardsAndHistoricalPreserved:true,reviewReload:true,notebookAndBackup:true,scans});await ctx.close();
 }
 verifyCheckout();report.browser=browser.version();report.projectionOnly=false;report.status='integrated_branch_passed_not_publication';save('browser.json');
 console.log('TRAB003_INTEGRATED_BROWSER_OK',JSON.stringify({head,widths:report.results.map(x=>x.width),status:report.status}));
})().catch(e=>{report.status='failed';report.error=String(e.stack||e);save('browser.json');console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();oldServer?.close();newServer?.close();fs.rmSync(scratch,{recursive:true,force:true})});
