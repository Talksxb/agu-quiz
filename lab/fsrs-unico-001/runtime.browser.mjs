import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=fileURLToPath(new URL('../../',import.meta.url)),require=createRequire(new URL('../../index.html',import.meta.url));
const {chromium}=require('playwright');
const KEY='agu_quiz_revisao_inteligente_v1',VIG='agu_gov_003_treino_vigente_v1',ID='metodo-con-v1-fecha003-cand-01';
const server=createServer((req,res)=>{try{let p=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!p.startsWith(root))throw Error('outside');const b=readFileSync(p);res.writeHead(200,{'content-type':({'.html':'text/html;charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json'})[extname(p)]||'application/octet-stream','cache-control':'no-store'});res.end(b)}catch{res.writeHead(404);res.end('missing')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const open=async(c,path='')=>{const p=await c.newPage();p.on('dialog',d=>d.dismiss());await p.goto(url+path);await p.waitForFunction(()=>window.AGUFSRS?.ready===true);return p};
const raw=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
const rate=(p,grade)=>p.evaluate(async({id,grade})=>{AGUReview.select(id);AGUReview.reveal();await AGUReview.rate(grade)}, {id:ID,grade});
try{
 const c=await browser.newContext({timezoneId:'America/Sao_Paulo',viewport:{width:390,height:850}}),p=await open(c),stale=await open(c);
 const previous=await raw(p,KEY);
 await rate(p,'errei');
 const first=await raw(p,KEY);assert.notEqual(first,previous);
 const state=JSON.parse(first),a=state.attempts.at(-1);
 assert.equal(a.itemId,ID);assert.equal(a.fsrsV1.model,'FSRS-6');assert.equal(Date.parse(a.fsrsV1.dueAt)-Date.parse(a.at),600000);
 assert.equal(await p.evaluate(id=>AGUReview.fsrsProjection(id).status,ID),'scheduled');
 await rate(stale,'facil');assert.equal(await raw(p,KEY),first,'stale candidate tab cannot overwrite');
 const bundle=await p.evaluate(()=>AGUBackup20.capture());assert.equal(bundle.items[KEY],first);
 const restored=await browser.newContext({timezoneId:'America/Sao_Paulo'}),q=await open(restored);
 await q.evaluate(b=>AGUBackup20.restore(b),bundle);await q.reload();await q.waitForFunction(()=>AGUFSRS.ready);
 assert.equal(await raw(q,KEY),first);assert.equal(await q.evaluate(id=>AGUReview.fsrsProjection(id).dueAt,ID),a.fsrsV1.dueAt);
 const old=await browser.newContext({timezoneId:'America/Sao_Paulo'}),oldpage=await open(old);
 const legacy=JSON.parse(first);delete legacy.attempts[0].fsrsV1;
 await oldpage.evaluate(({key,value})=>localStorage.setItem(key,value),{key:KEY,value:JSON.stringify(legacy)});
 await oldpage.reload();await oldpage.waitForFunction(()=>AGUFSRS.ready);
 assert.equal(await oldpage.evaluate(id=>AGUReview.fsrsProjection(id).status,ID),'needs_reassessment');
 await rate(oldpage,'lembrei');const recovered=JSON.parse(await raw(oldpage,KEY));assert.deepEqual(recovered.attempts[0],legacy.attempts[0]);assert.equal(recovered.attempts.length,2);assert.equal(recovered.attempts[1].fsrsV1.epoch,recovered.attempts[1].id);
 const vig=await open(c,'questoes-vigentes.html');await vig.locator('#vig-form input').first().check();await vig.locator('#vig-submit').click();
 await vig.waitForFunction(k=>!!JSON.parse(localStorage.getItem(k)||'null')?.attempts?.length,VIG);
 const v=JSON.parse(await raw(vig,VIG)).attempts.at(-1);assert.equal(v.fsrsV1.model,'FSRS-6');
 await p.reload();await p.waitForFunction(()=>AGUFSRS.ready);
 const projection=await p.evaluate(id=>AGUPlannerContext().reviews.find(x=>x.id===id),v.question);assert.equal(projection.due,v.fsrsV1.dueAt);
 assert.equal(await raw(p,KEY),first);
 // Explicitly practice an already-published but editorially pending item.
 // It retains assessment and session history without pretending to have an FSRS schedule.
 await p.evaluate(async()=>{AGUReview.select('trab002-flc-001');AGUReview.reveal();await AGUReview.rate('errei')});
 const pendingRaw=await raw(p,KEY),pendingState=JSON.parse(pendingRaw),pending=pendingState.attempts.at(-1);
 assert.equal(pending.itemId,'trab002-flc-001');assert.equal(pending.fsrsExcludedV1,true);assert.equal(pending.due,null);assert.equal(pending.fsrsV1,undefined);
 assert.equal(await p.evaluate(()=>AGUReview.fsrsProjection('trab002-flc-001').status),'excluded');
 assert.deepEqual(pendingState.attempts.slice(0,state.attempts.length),state.attempts);
 const partial={schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:pendingState};
 assert.equal(await p.evaluate(b=>AGUReview.validateBackupObject(b).length,partial),pendingState.attempts.length);
 const bad=structuredClone(partial);bad.data.attempts[0].rating='facil';
 assert.equal(await p.evaluate(b=>{try{AGUReview.mergeBackupObject(b);return false}catch{return true}},bad),true);
 assert.equal(await raw(p,KEY),pendingRaw);
 // Native S20 validator over an explicit three-way plan. No overwrite of the active source.
 const planResult=await p.evaluate(async({ancestor,root,at})=>{
  const {plan,recoveryExport}=await import('./lab/fsrs-unico-001/reconcile.mjs');
  const empty=AGUSimulado.empty(),r=plan({s20:AGUBackup20,simAPI:AGUSimulado,ancestor,root,pilot:ancestor,simAncestor:empty,simRoot:empty,simIncoming:empty,at});
  return {status:r.status,bundle:r.bundle,recovered:r.status==='ready'?recoveryExport(r,'root').bundle:null};
 },{ancestor:bundle,root:await p.evaluate(()=>AGUBackup20.capture()),at:new Date().toISOString()});
 assert.equal(planResult.status,'ready');assert.equal(planResult.bundle.items[KEY],pendingRaw);assert.equal(planResult.recovered.items[KEY],pendingRaw);
 assert.equal(await raw(p,KEY),pendingRaw);
 // Native validated generation migration, in the existing synthetic origin.
 const migration=await p.evaluate(async({ancestor,at})=>{
  const {generationStore,KEY}=await import('./lab/fsrs-unico-001/generation.mjs');
  const empty=AGUSimulado.empty(),api=generationStore({storage:localStorage,locks:navigator.locks,s20:AGUBackup20,simAPI:AGUSimulado});
  const prep=await api.prepare({ancestor,simAncestor:empty,at});
  if(prep.status!=='ready')throw Error(JSON.stringify(prep.conflicts));
  const g=await api.activate(prep,prep.recovery);
  return {g,key:KEY,raw:localStorage.getItem(KEY),recovery:prep.recovery};
 },{ancestor:bundle,at:new Date().toISOString()});
 assert.equal(migration.g.items[KEY],pendingRaw);
 // A separate document deliberately executes the old physical write path.
 const legacyTab=await c.newPage();await legacyTab.goto(url+'?abrir=backup');
 await legacyTab.evaluate(({key,value})=>localStorage.setItem(key,value),{key:KEY,value:first});
 assert.equal(await raw(p,migration.key),migration.raw);
 const exported=await p.evaluate(async at=>{
  const {generationStore}=await import('./lab/fsrs-unico-001/generation.mjs');
  const api=generationStore({storage:localStorage,locks:navigator.locks,s20:AGUBackup20,simAPI:AGUSimulado});
  if(!api.inspect().legacyChanged)throw Error('legacy mutation not detected');
  return api.exportCurrent(at);
 },new Date().toISOString());
 assert.equal(exported.bundle.items[KEY],pendingRaw);
 const isolated=await browser.newContext({timezoneId:'America/Sao_Paulo'}),dest=await open(isolated);
 await dest.evaluate(async raw=>{
  const {generationStore}=await import('./lab/fsrs-unico-001/generation.mjs');
  await generationStore({storage:localStorage,locks:navigator.locks,s20:AGUBackup20,simAPI:AGUSimulado}).restoreMissing(raw);
 },exported.generationRaw);
 assert.equal(await raw(dest,migration.key),migration.raw);
 await isolated.close();await legacyTab.close();
 console.log('FSRS_UNICO_GENERATION_CHROMIUM_OK');
 console.log('FSRS_UNICO_ROOT_CHROMIUM_OK',JSON.stringify({nativeReview:true,staleTab:true,s20NativeRestore:true,legacyReassessment:true,currentQuestion:true,plannerProjection:true,pendingNoFakeSchedule:true,partialBackupConflictBlocked:true,nativeS20ReconcilePreview:true}));
 await c.close();await restored.close();await old.close();
}finally{await browser.close();await new Promise(r=>server.close(r))}
