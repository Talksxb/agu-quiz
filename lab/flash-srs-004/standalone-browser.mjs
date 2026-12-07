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
 const legacyPath=u.pathname.startsWith('/__legacy/')?u.pathname.slice('/__legacy'.length):null;
 const f=legacyPath?path.resolve(ROOT,'.'+legacyPath):map[u.pathname]?path.join(OUT,map[u.pathname]):path.resolve(ROOT,'.'+u.pathname);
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
  // Genuine legacy application (not an invented S20 fixture), isolated context.
  const legacyContext=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Sao_Paulo'}),origin=await legacyContext.newPage(),dest=await legacyContext.newPage();
  await origin.clock.setFixedTime(new Date(at));await origin.goto(url+'__legacy/index.html');
  const base=await origin.evaluate(()=>{
   const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];
   AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');
   AGULegal.notebookSaveStudy('Hipótese legada sintética');
   const n=AGUCaderno.create({deviceId:s.deviceId,title:'Registro legado',content:'Hipótese sintética',type:'hipotese',stage:'hipotese'});AGUStudy.attachNote(n.id);
   AGUStudy.finish();AGUPlanner.ensure();
   return AGUBackup20.capture();
  });
  assert.ok(Object.keys(base.items).length>=5);assert.equal(JSON.parse(base.items[KEY]).attempts.length,1);
  await boot(dest);await dest.evaluate(base=>__srsMigrate(base),base);await dest.reload();await ready(dest);
  assert.deepEqual((await dest.evaluate(()=>AGUBackup20.capture())).items,base.items);
  await dest.locator('#srs-pilot-toggle').click();await dest.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('FSRS ativo'));
  const next=await dest.evaluate(async()=>{const q=await AGUReview.pilotRefresh();return q.entries.find(e=>e.mode==='pilot-new')?.id});
  assert.ok(next);await dest.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},next);
  assert.equal(await dest.evaluate(()=>AGUReview.rate('facil')),true);
  await dest.locator('#srs-pilot-toggle').click();await dest.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('agenda legada'));
  const pilot=await dest.evaluate(()=>__srsRollbackExport());
  const origin2=await origin.evaluate(excluded=>{
   const s=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>x.id!==excluded&&!s.cards[x.id]);
   AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');return AGUBackup20.capture();
  },next);
  assert.equal(JSON.parse(origin2.items[KEY]).attempts.length,2);
  const planReturn=await dest.evaluate(({base,pilot,origin2})=>__srsPlanReturn(base,pilot,origin2),{base,pilot,origin2});
  assert.equal(planReturn.status,'ready',JSON.stringify(planReturn.conflicts));
  const merged=JSON.parse(planReturn.bundle.items[KEY]);
  assert.equal(merged.attempts.length,3);assert.deepEqual(merged.attempts.slice(0,1),JSON.parse(base.items[KEY]).attempts);
  assert.deepEqual(merged.attempts.slice(1,2),JSON.parse(pilot.items[KEY]).attempts.slice(1));
  assert.deepEqual(merged.attempts.slice(2),JSON.parse(origin2.items[KEY]).attempts.slice(1));
  assert.deepEqual((await origin.evaluate(()=>AGUBackup20.capture())).items,origin2.items);
  assert.deepEqual((await dest.evaluate(()=>AGUBackup20.capture())).items,pilot.items);
  const conflictOrigin=structuredClone(origin2),cs2=JSON.parse(conflictOrigin.items[KEY]);cs2.attempts[1].itemId=next;conflictOrigin.items[KEY]=JSON.stringify(cs2);
  const conflictPlan=await dest.evaluate(({base,pilot,conflictOrigin})=>__srsPlanReturn(base,pilot,conflictOrigin),{base,pilot,conflictOrigin});
  assert.equal(conflictPlan.status,'blocked');assert.deepEqual(conflictPlan.sources.origin.items,conflictOrigin.items);
  // One-sided change must also be append-only (actual S20 validation permits an empty attempts array).
  const deleted=structuredClone(base),oldReview=JSON.parse(deleted.items[KEY]);oldReview.attempts=[];deleted.items[KEY]=JSON.stringify(oldReview);
  const deletion=await dest.evaluate(({base,deleted})=>__srsPlanReturn(base,base,deleted),{base,deleted});
  assert.equal(deletion.status,'blocked');assert.deepEqual(deletion.sources.base.items,base.items);assert.deepEqual(deletion.sources.origin.items,deleted.items);
  const removedCard=structuredClone(base),removedReview=JSON.parse(removedCard.items[KEY]);delete removedReview.cards[removedReview.attempts[0].itemId];removedCard.items[KEY]=JSON.stringify(removedReview);
  assert.equal(await dest.evaluate(({base,removedCard})=>__srsPlanReturn(base,base,removedCard).status,{base,removedCard}),'blocked');
  const returnContext=await browser.newContext({timezoneId:'America/Sao_Paulo'}),returned=await returnContext.newPage();await boot(returned);
  await returned.evaluate(bundle=>__srsMigrate(bundle),planReturn.bundle);await returned.reload();await ready(returned);
  assert.deepEqual((await returned.evaluate(()=>AGUBackup20.capture())).items,planReturn.bundle.items);
  assert.equal(await returned.evaluate(()=>AGUReview.attemptsInfo().length),3);
  assert.deepEqual(await returned.evaluate(()=>AGUCaderno.peek().records),JSON.parse(base.items['agu_caderno_contextual_s15_v1']).records);
  // Invalid extension must be rejected by specific import too; valid attempts-only import stays additive.
  const invalid=structuredClone(planReturn.bundle),badReview=JSON.parse(invalid.items[KEY]);badReview.flashSrsPilotV1.schema=99;
  assert.equal(await returned.evaluate(data=>{try{AGUReview.mergeBackupObject({schema:'agu-review-backup-v1',data});return false}catch{return true}},badReview),true);
  assert.deepEqual((await returned.evaluate(()=>AGUBackup20.capture())).items,planReturn.bundle.items);
  Object.assign(results.at(-1),{nativeLegacyMigration:true,legacyCategories:Object.keys(base.items).length,divergentReturn:true,sameCardConflictPreserved:true,unilateralHistoryDeletionRejected:true,unilateralScheduleDeletionRejected:true,postReturnReload:true,incompatibleSpecificImportRejected:true});console.log('FLASH_SRS_004_LEGACY_RETURN_OK',width);
  await returnContext.close();await legacyContext.close();
 }
 writeFileSync(path.join(OUT,'standalone-results.json'),JSON.stringify({results,limitations:['dedicated loopback candidate only','no public deployment','durable attempt link recovery; cross-category writes not atomic','portable isolated copy only; no overwrite of original profile','no physical Android test']},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
