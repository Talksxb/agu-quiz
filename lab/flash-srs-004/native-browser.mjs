import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import path from 'node:path';
const ROOT=process.cwd(),OUT=process.env.SRS_OUT,{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const map={'/revisao-inteligente.js':'native-review.js','/backup-local-s20.js':'native-s20.js','/__pilot.js':'pilot.js','/__storage.js':'storage.js'};
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),f=map[u.pathname]?path.join(OUT,map[u.pathname]):path.resolve(ROOT,'.'+(u.pathname==='/'?'/index.html':u.pathname));
 if(!map[u.pathname]&&!f.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end();}
 try{if(!statSync(f).isFile())throw Error();res.writeHead(200,{'cache-control':'no-store','content-type':{'.js':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',KEY='agu_quiz_revisao_inteligente_v1',PHYSICAL='agu_synthetic_flash_srs_004_v1',at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
let browser;const results=[];
const raw=p=>p.evaluate(k=>localStorage.getItem(k),PHYSICAL);
async function boot(p,time=at){
 await p.clock.setFixedTime(new Date(time));
 // Synchronous initialization before any native script. Same semantics as isolated-storage.mjs.
 await p.addInitScript(({KEY,PHYSICAL})=>{let owned=false;const key=k=>k===KEY?PHYSICAL:k;window.__srsStorage={owner:()=>owned,getItem:k=>localStorage.getItem(key(k)),setItem(k,v){if(!owned)throw Error('read only');localStorage.setItem(key(k),v)},removeItem(k){if(!owned)throw Error('read only');localStorage.removeItem(key(k))}};window.__srsAcquire=()=>new Promise((resolve,reject)=>{navigator.locks.request('agu-synthetic-native-owner-v1',{ifAvailable:true},async l=>{if(!l){resolve(false);return}owned=true;resolve(true);await new Promise(()=>{})}).catch(reject)});},{KEY,PHYSICAL});
 await p.goto(url);
 return p.evaluate(async()=>{const m=await import('/__pilot.js');window.__srsValidate=m.validatePilotBackup;const owner=await __srsAcquire(),pilot=await m.createPilot({storage:__srsStorage,locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:true,hostname:location.hostname});await AGUReview.pilotMount(pilot);return owner;});
}
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [390,1280]){
  const opts={viewport:{width,height:900},timezoneId:'America/Sao_Paulo',hasTouch:width<500},ctx=await browser.newContext(opts),p=await ctx.newPage(),q=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));q.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());q.on('dialog',d=>d.accept());
  assert.equal(await boot(p),true);assert.equal(await boot(q),false);
  assert.equal(await raw(p),null);assert.equal(await p.evaluate(()=>AGUReview.pilotToggle(true)),true);
  const start=await p.evaluate(()=>AGUReview.pilotRefresh()),id=start.entries[0].id;
  assert.equal(start.entries.length,6);
  assert.equal(await q.evaluate(()=>AGUReview.pilotToggle(true)),false);
  // Old version's key cannot overwrite isolated active record.
  const pre=await raw(p);await q.evaluate(k=>localStorage.setItem(k,JSON.stringify({schema:'agu-review-v1',cards:{},attempts:[],oldWriter:true})),KEY);assert.equal(await raw(p),pre);
  await p.evaluate(()=>{setView('review');AGUReview.deckShortStart(true)});
  await p.locator('#agu-deck-face').press('Enter');
  await p.locator('#agu-deck-rating-errei').press('Enter');
  await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).attempts.length===1,PHYSICAL);
  const first=JSON.parse(await raw(p)),a=first.attempts[0];assert.equal(a.itemId,id);assert.equal(first.librarySession.ratings[id],a.id);
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).dueAt,id),later);
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).dueNow,id),false);
  // Native consumers see due status switch at the actual 10 minute boundary.
  await p.clock.setFixedTime(new Date(later));await p.evaluate(()=>AGUReview.pilotRefresh());
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).dueNow,id),true);
  assert.equal(await p.evaluate(()=>AGUReview.summary().flashDue),1);
  const topic=await p.evaluate(id=>AGUReview.reviewInfo(id).code,id);
  const values=await p.evaluate(({id,topic})=>({topic:AGUReview.availableForTopic(topic).find(c=>c.id===id),metrics:AGUReview.disciplineMetrics()[topic.split('-')[0]],home:AGUHome.next(),plan:AGUPlanner.peek(),caderno:AGUCaderno.peek()}),{id,topic});
  assert.equal(values.topic.dueNow,true);assert.ok(values.metrics.due>=1);
  // Native S20 (not wrapper) validates extension, even before any restore writes.
  const pack=await p.evaluate(()=>AGUBackup20.capture());assert.equal(pack.items[KEY],await raw(p));
  const bad=structuredClone(pack),badState=JSON.parse(bad.items[KEY]);badState.flashSrsPilotV1.schema=99;bad.items[KEY]=JSON.stringify(badState);
  assert.equal(await p.evaluate(b=>{try{AGUBackup20.validateBundle(b);return false}catch{return true}},bad),true);
  const other=await browser.newContext(opts),t=await other.newPage();assert.equal(await boot(t,later),true);
  assert.equal(await t.evaluate(b=>{try{AGUBackup20.restore(b);return false}catch{return true}},bad),true);assert.equal(await raw(t),null);
  await t.evaluate(b=>AGUBackup20.restore(b),pack);assert.equal(await raw(t),await raw(p));await t.evaluate(()=>AGUReview.pilotRefresh());
  assert.equal(await t.evaluate(id=>AGUReview.reviewInfo(id).dueNow,id),true);
  assert.equal(await p.evaluate(()=>AGUReview.pilotToggle(false)),true);
  const off=JSON.parse(await raw(p));assert.deepEqual(off.attempts,first.attempts);assert.deepEqual(off.cards,first.cards);assert.deepEqual(off.librarySession,first.librarySession);
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).dueAt??null,id),null);
  assert.deepEqual(errors,[]);results.push({width,nativeRating:true,nativeSession:true,minuteDue:true,nativeS20:true,isolatedLegacyKey:true,secondTabReadOnly:true,rollback:true});console.log('FLASH_SRS_004_NATIVE_OVERLAY_OK',width);
  await other.close();await ctx.close();
 }
 writeFileSync(path.join(OUT,'native-overlay-results.json'),JSON.stringify({results,limitations:['generated isolated native source overlay only','no live production bridge','single writer tab','explicit refresh required for clock changes','integrated/Caderno end-to-end and all native writing routes remain incomplete']},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
