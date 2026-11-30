import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import path from 'node:path';
const ROOT=process.cwd(),OUT=process.env.SRS_OUT,{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const map={'/':'pilot-index.html','/revisao-inteligente.js':'native-review.js','/backup-local-s20.js':'native-s20.js','/__pilot.js':'pilot.js','/__srs_boot.js':'srs-bootstrap.js','/__srs_mount.js':'srs-mount.js','/estudo-integrado.js':'native-study.js','/__srs_migration.js':'profile-migration.mjs'};
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/__old'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Legacy tab</title>');return;}
 const f=map[u.pathname]?path.join(OUT,map[u.pathname]):path.resolve(ROOT,'.'+u.pathname);
 if(!map[u.pathname]&&!f.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
 try{if(!statSync(f).isFile())throw Error();res.writeHead(200,{'cache-control':'no-store','content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',KEY='agu_quiz_revisao_inteligente_v1',STUDY='agu_estudo_integrado_s16_v1',READER='agu_leitor_juridico_s13_v1',at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
let browser;const results=[];
async function ready(p){await p.locator('#srs-pilot-status').waitFor();await p.waitForFunction(()=>window.__srsReady===true);}
async function boot(p){await p.clock.install({time:new Date('2026-11-30T14:59:00.000Z')});await p.clock.pauseAt(new Date(at));await p.goto(url);await ready(p);}
const record=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [390,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Sao_Paulo',hasTouch:width<500}),p=await ctx.newPage(),q=await ctx.newPage(),old=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error('pageerror:',e.message)});p.on('console',m=>{if(m.type()==='error')console.error('browser:',m.text())});p.on('dialog',d=>d.accept());
  await boot(p);await boot(q);await old.goto(url+'__old');
  assert.equal(await p.locator('#srs-pilot-status').innerText(),'Perfil sintético · agenda legada');
  assert.equal(await q.locator('#srs-pilot-toggle').isDisabled(),true);
  await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('FSRS ativo'));
  const queue=await p.evaluate(()=>AGUReview.pilotRefresh());
  const setup=await p.evaluate(ids=>{
   const s=AGUStudy.start('L9784:art12:caput');if(!s)throw Error('missing unit');
   const item=AGUReview.availableForTopic(s.topic).find(x=>ids.includes(x.id));if(!item)throw Error('no eligible integrated card');
   if(!AGUStudy.focus(item.id))throw Error('focus failed');
   if(!AGULegal.notebookSaveStudy('Distinguir delegação e avocação — teste sintético.'))throw Error('notebook failed');
   AGUReview.reveal();return {id:item.id,topic:s.topic,session:s.id};
  },queue.entries.map(x=>x.id));
  const noteBefore=await record(p,READER);
  // Force the complementary Study write to fail after the review commit.
  assert.equal(await p.evaluate(()=>{const s=window.__srsStorage,write=s.setItem;s.setItem=function(k,v){if(k==='agu_estudo_integrado_s16_v1')throw new DOMException('quota injected','QuotaExceededError');return write.call(this,k,v)};window.__restoreWrite=()=>{s.setItem=write};return true}),true);
  assert.equal(await p.evaluate(()=>AGUReview.rate('errei')),true);
  const pending=await record(p,KEY),beforeRecovery=await record(p,STUDY);
  assert.equal(pending.attempts.length,1);assert.equal(pending.attempts[0].integratedSessionId,setup.session);
  assert.equal(beforeRecovery.sessions.find(s=>s.id===setup.session).attemptIds.length,0);
  // Reload with the quota fault still active, injected only by this test route.
  await p.route('**/__srs_boot.js',async route=>{
   const response=await route.fetch(),body=await response.text();
   await route.fulfill({response,body:body+"\n;{const s=window.__srsStorage,write=s.setItem;s.setItem=function(k,v){if(k==='agu_estudo_integrado_s16_v1')throw new DOMException('quota persists after reload','QuotaExceededError');return write.call(this,k,v)};}"});
  });
  await p.reload();await ready(p);
  assert.deepEqual(await record(p,KEY),pending);
  assert.deepEqual(await record(p,STUDY),beforeRecovery);
  assert.equal(await p.evaluate(()=>{try{__srsRecover();return false}catch(e){return e.name==='QuotaExceededError'}}),true);
  assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('vínculo pendente'));
  await p.unroute('**/__srs_boot.js');
  await p.reload();await ready(p); // mount recovers the durable outbox automatically
  assert.deepEqual(await p.evaluate(()=>__srsRecover()),{added:0,unresolved:[]});
  assert.deepEqual(await p.evaluate(()=>__srsRecover()),{added:0,unresolved:[]});
  assert.deepEqual(await record(p,KEY),pending);
  const state=await record(p,KEY),attempt=state.attempts.at(-1),session=await record(p,STUDY);
  assert.equal(attempt.itemId,setup.id);assert.ok(session.sessions.find(s=>s.id===setup.session).attemptIds.includes(attempt.id));
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).dueAt,setup.id),later);
  assert.equal(await p.evaluate(()=>AGUReview.summary().flashDue),0);assert.deepEqual(await record(p,READER),noteBefore);
  const pre=await p.evaluate(()=>AGUBackup20.capture());
  await old.evaluate(({KEY,STUDY,READER})=>{for(const k of [KEY,STUDY,READER])localStorage.setItem(k,'legacy writer');},{KEY,STUDY,READER});
  assert.deepEqual((await p.evaluate(()=>AGUBackup20.capture())).items,pre.items);
  assert.equal(await q.evaluate(k=>{try{localStorage.setItem(k,'conflict');return false}catch{return true}},STUDY),true);
  await p.evaluate(()=>{AGUStudy.finish();setView('dashboard');});
  await p.clock.fastForward(600000);
  // No pilotRefresh here: scheduled callback must update queue as well as due flag.
  await p.waitForFunction(id=>AGUReview.reviewInfo(id).dueNow===true&&AGUReview.summary().flashDue===1,setup.id);
  assert.equal((await p.evaluate(()=>AGUHome.next())).kind,'review');
  const plan=await p.evaluate(()=>AGUPlanner.generate());assert.ok(plan.days.flatMap(d=>d.tasks).some(t=>t.type==='revisao'&&t.topic.startsWith('ADM/')));
  assert.equal(await p.evaluate(()=>{setView('review');return AGUReview.reviewNow()}),true);
  const notes=await p.evaluate(()=>AGUReview.notebookDue());assert.ok(notes.some(n=>n.topic===setup.topic&&n.status==='pendente'));
  assert.equal(await p.evaluate(()=>AGUReview.notebookStatus(AGUReview.notebookDue()[0].id,'anotado')),true);
  await p.evaluate(()=>AGUReview.reveal());assert.equal(await p.evaluate(()=>AGUReview.rate('lembrei')),true);
  const beforeOff=await record(p,KEY);assert.equal(beforeOff.attempts.length,2);
  await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('agenda legada'));
  const off=await record(p,KEY);assert.deepEqual(off.attempts,beforeOff.attempts);assert.deepEqual(off.cards,beforeOff.cards);
  const pack=await p.evaluate(()=>__srsRollbackExport());assert.ok(pack.items[KEY]&&pack.items[STUDY]&&pack.items[READER]);
  const other=await browser.newContext({timezoneId:'America/Sao_Paulo'}),t=await other.newPage();await boot(t);await t.evaluate(pack=>__srsMigrate(pack),pack);
  assert.equal(await t.evaluate(()=>__srsStorage.owner()),false);
  await t.reload();await ready(t);
  assert.equal(await t.evaluate(pack=>__srsMigrate(pack).added,pack),0);
  assert.equal(await t.evaluate(id=>AGUReview.reviewInfo(id).seen,setup.id),2);
  assert.ok(await t.evaluate(id=>AGUStudy.peek().sessions.some(s=>s.id===id),setup.session));
  const conflict=structuredClone(pack);const cs=JSON.parse(conflict.items[KEY]);cs.created='different';conflict.items[KEY]=JSON.stringify(cs);assert.equal(await t.evaluate(pack=>{try{__srsMigrate(pack);return false}catch{return true}},conflict),true);
  assert.deepEqual((await t.evaluate(()=>AGUBackup20.capture())).items,pack.items);
  assert.deepEqual(errors,[]);results.push({width,standaloneEntry:true,defaultDisabled:true,automaticClock:true,integratedAttempt:true,notebookDue:true,homeDue:true,plannerGeneration:true,allCategoryIsolation:true,secondTabDenied:true,rollback:true,s20:true,complementaryQuotaRecovery:true,persistentQuotaAfterReload:true,automaticRecoveryAfterReload:true,idempotentLink:true,migrationReload:true,migrationConflictRejected:true});console.log('FLASH_SRS_004_STANDALONE_OK',width);
  await other.close();await ctx.close();
 }
 writeFileSync(path.join(OUT,'standalone-results.json'),JSON.stringify({results,limitations:['dedicated loopback candidate only','no public deployment','durable attempt link recovery; cross-category writes not atomic','portable isolated copy only; no overwrite of original profile','no physical Android test']},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
