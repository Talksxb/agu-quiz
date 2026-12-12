import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),{chromium}=require(process.env.SRS_PLAYWRIGHT);
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),OUT=process.env.SRS_OUT;
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),bundle=['/__pilot.js','/__backup_guard.js'].includes(u.pathname);
 const f=bundle?path.join(OUT,u.pathname==='/__pilot.js'?'pilot.js':'backup-guard.js'):path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':u.pathname));
 if(!bundle&&!f.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end();}
 try{if(!statSync(f).isFile())throw Error();res.writeHead(200,{'content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',KEY='agu_quiz_revisao_inteligente_v1',at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
let browser;const results=[];
const raw=p=>p.evaluate(k=>localStorage.getItem(k),KEY);
const boot=async p=>{await p.clock.setFixedTime(new Date(at));await p.goto(url);await p.evaluate(async()=>{const m=await import('/__pilot.js');const g=await import('/__backup_guard.js');window.guardedS20=g.guardS20(AGUBackup20);window.pilot=await m.createPilot({storage:localStorage,locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:true,hostname:location.hostname});});};
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [320,390,1280]){
  const opts={viewport:{width,height:900},hasTouch:width<500,timezoneId:'America/Sao_Paulo'},ctx=await browser.newContext(opts),p=await ctx.newPage(),q=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));q.on('pageerror',e=>errors.push(e.message));
  await boot(p);await boot(q);
  const disabled=await p.evaluate(at=>pilot.inspect(at),at);assert.equal(disabled.enabled,false);assert.equal(await raw(p),disabled.expected);
  await p.evaluate(({at,expected})=>pilot.setEnabled(expected,true,at),{at,expected:disabled.expected});
  const start=await p.evaluate(at=>pilot.inspect(at),at);assert.equal(start.entries.length,6);
  const id=start.entries[0].id,args={expected:start.expected,id,at};
  const invoke=(page)=>page.evaluate(async({expected,id,at})=>{try{return {ok:true,result:await pilot.rate(expected,id,'errei',at)}}catch(e){return {ok:false,error:e.message}}},args);
  const pair=await Promise.all([invoke(p),invoke(q)]);assert.equal(pair.filter(x=>x.ok).length,1);assert.match(pair.find(x=>!x.ok).error,/stale snapshot/);
  const r=pair.find(x=>x.ok).result;assert.equal(r.dueAt,later);assert.equal(r.legacyDue,'2026-12-01');
  const due=await p.evaluate(at=>pilot.inspect(at),later);assert.equal(due.entries.length,1);assert.equal(due.entries[0].id,id);
  // Exercise actual browser quota failure by injecting a failing storage adapter; no product storage modified.
  const quotaBefore=await raw(p);
  const rejected=await p.evaluate(async({id,later,expected})=>{const m=await import('/__pilot.js'),bad=await m.createPilot({storage:{getItem:k=>localStorage.getItem(k),setItem(){throw new DOMException('synthetic quota','QuotaExceededError')}},locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:true,hostname:location.hostname});try{await bad.rate(expected,id,'lembrei',later);return false}catch(e){return e.name==='QuotaExceededError'}},{id,later,expected:quotaBefore});
  assert.equal(rejected,true);assert.equal(await raw(p),quotaBefore);
  const second=await p.evaluate(({id,later,expected})=>pilot.rate(expected,id,'lembrei',later),{id,later,expected:due.expected});
  const active=JSON.parse(await raw(p));assert.equal(active.attempts.length,2);assert.deepEqual(active.attempts[0],r.attempt);
  // S20 transports the complete category, including additive extension, into independent context.
  const bundle=await p.evaluate(()=>guardedS20.capture()),other=await browser.newContext(opts),t=await other.newPage();
  await boot(t);const rejectedBackup=await t.evaluate(({bundle,KEY})=>{const bad=structuredClone(bundle),s=JSON.parse(bad.items[KEY]);s.flashSrsPilotV1.schema=99;bad.items[KEY]=JSON.stringify(s);const prior=localStorage.getItem(KEY);try{guardedS20.restore(bad);return false}catch(e){return /Invalid FSRS/.test(e.message)&&localStorage.getItem(KEY)===prior}},{bundle,KEY});assert.equal(rejectedBackup,true);
  const restored=await t.evaluate(bundle=>guardedS20.restore(bundle),bundle);assert.ok(restored.added>=1);
  assert.equal(await raw(t),await raw(p));const same=await raw(t);await t.evaluate(bundle=>guardedS20.restore(bundle),bundle);assert.equal(await raw(t),same);
  await boot(t);const info=await t.evaluate(id=>({review:AGUReview.reviewInfo(id),attempts:AGUReview.attemptsInfo(),home:AGUHome.next(),planner:AGUPlanner.peek(),study:AGUStudy.peek(),caderno:AGUCaderno.peek(),metrics:AGUReview.disciplineMetrics()}),id);
  assert.equal(info.review.seen,2);assert.equal(info.review.due,second.legacyDue);assert.equal(info.attempts.length,2);
  const replay=await t.evaluate(at=>pilot.inspect(at),later);assert.equal(replay.enabled,true);
  const off=await t.evaluate(({expected,later})=>pilot.setEnabled(expected,false,later),{expected:replay.expected,later});
  assert.deepEqual(JSON.parse(off).attempts,active.attempts);assert.deepEqual(JSON.parse(off).cards,active.cards);
  // Specific review import only merges attempts; must not import pilot agenda.
  const clean=await browser.newContext(opts),u=await clean.newPage();await boot(u);
  const merged=await u.evaluate(data=>AGUReview.mergeBackupObject({schema:'agu-review-backup-v1',data}),active);
  assert.equal(merged.added,2);const partial=JSON.parse(await raw(u));assert.equal(partial.flashSrsPilotV1,undefined);assert.deepEqual(partial.cards,{});
  assert.deepEqual(errors,[]);results.push({width,attempts:2,webLocks:'one winner',quota:'injected rejection',backup:'byte identical',invalidExtension:'rejected before write',specificImport:'attempts only',rollback:'history intact',consumerProjection:'legacy only',pageErrors:errors.length});console.log('FLASH_SRS_004_SYNTHETIC_OK',width);
  await clean.close();await other.close();await ctx.close();
 }
 writeFileSync(path.join(OUT,'pilot-results.json'),JSON.stringify({results,limitations:['synthetic only','cooperating Web Locks writers only','real consumers read legacy projection, not FSRS queue','strict S20 wrapper exercised, native UI not yet wired','no active product bridge']},null,2)+'\n');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
