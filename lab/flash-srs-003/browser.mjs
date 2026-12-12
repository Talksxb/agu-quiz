import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.SRS_PLAYWRIGHT);
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const OUT=process.env.SRS_OUT;
const at='2026-11-29T15:00:00.000Z',KEY='agu_quiz_revisao_inteligente_v1';
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 let f=url.pathname==='/__srs_bundle.js'?path.join(OUT,'shadow.js'):path.resolve(ROOT,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(url.pathname!=='/__srs_bundle.js'&&!f.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
 try{if(!statSync(f).isFile())throw Error();res.writeHead(200,{'content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;const results=[];
const snapshot=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const storage=(p,k=KEY)=>p.evaluate(k=>localStorage.getItem(k),k);
const consumer=p=>p.evaluate(()=>({review:AGUReview.summary(),metrics:AGUReview.disciplineMetrics(),topic:AGUReview.availableForTopic('TRAB-04'),home:AGUHome.next(),planner:AGUPlanner.peek(),study:AGUStudy.peek(),caderno:AGUCaderno.peek(),session:AGUReview.deckSession()}));
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [320,390,1280]){
  const opts={viewport:{width,height:900},hasTouch:width<500,timezoneId:'America/Sao_Paulo'},ctx=await browser.newContext(opts),p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.clock.setFixedTime(new Date(at));await p.goto(url);
  assert.equal(await p.evaluate(()=>AGUReview.deck().flashcards),66);
  await p.evaluate(()=>{setView('review');AGUReview.deckStart('TRAB-04',true);});
  await p.locator('#agu-deck-face').press('Enter');
  const initial=await snapshot(p),before=await consumer(p);
  const plans=await p.evaluate(async({at,KEY})=>{
   const mod=await import('/__srs_bundle.js');
   const session=AGUReview.deckSession(),id=session.order[session.index];
   const raw=localStorage.getItem(KEY),item={id,kind:'flashcard'};
   const a=await mod.prepare({raw,item,at,model:'FSRS-6'}),b=await mod.prepare({raw,item,at,model:'FSRS-7'});
   return [a,b];
  },{at,KEY});
  assert.equal(plans[0].status,'ready');assert.equal(plans[1].status,'ready');
  for(const x of plans){assert.equal(Object.keys(x.previews).length,4);assert.equal(x.previews.errei.dueAt,'2026-11-29T15:10:00.000Z');assert.equal(x.previews.errei.legacyDue,'2026-11-30');}
  assert.deepEqual(await snapshot(p),initial);assert.deepEqual(await consumer(p),before);
  // Actual UI evaluation, not a replacement of AGUReview.rate.
  if(width<500)await p.locator('#agu-deck-rating-errei').tap();else await p.locator('#agu-deck-rating-errei').press('Enter');
  const raw=await storage(p),live=JSON.parse(raw),event=live.attempts.at(-1);
  assert.equal(live.attempts.length,1);assert.equal(event.due,'2026-11-30');
  const post=await snapshot(p),observations=await p.evaluate(async({plans,raw,id})=>{
   const mod=await import('/__srs_bundle.js');return plans.map(plan=>mod.observe(plan,raw,id));
  },{plans,raw,id:event.id});
  for(const o of observations){assert.equal(o.status,'observed');assert.equal(o.legacyDue,'2026-11-30');assert.equal(o.shadowDueAt,'2026-11-29T15:10:00.000Z');}
  assert.deepEqual(await snapshot(p),post);
  // A late shadow must not return to the real queue after 10 minutes.
  await p.clock.setFixedTime(new Date('2026-11-29T15:11:00.000Z'));
  assert.equal(await p.evaluate(id=>AGUReview.reviewInfo(id).due,event.itemId),'2026-11-30');
  const deck=await p.evaluate(()=>AGUReview.deckList().find(d=>d.code==='TRAB-04'));assert.equal(deck.future,1);
  await p.getByRole('button',{name:'Pausar e voltar',exact:true}).press('Enter');
  await p.reload();await p.evaluate(()=>setView('review'));
  await p.getByRole('button',{name:'Retomar sessão',exact:true}).press('Enter');
  assert.equal(await p.evaluate(()=>AGUReview.deckSession().index),1);
  // Voluntary Caderno note and the second real rating.
  await p.getByText('Para meu caderno · flashcard',{exact:true}).press('Enter');
  await p.locator('#agu-deck-notebook-input').fill('Distinção jurídica sintética para conferência.');
  await p.getByRole('button',{name:'Guardar para meu caderno',exact:true}).press('Enter');
  await p.locator('#agu-deck-face').press('Enter');
  await p.locator('#agu-deck-rating-lembrei').press('Enter');
  const nextRaw=await storage(p),next=JSON.parse(nextRaw);assert.equal(next.attempts.length,2);assert.deepEqual(next.attempts[0],event);
  const conflict=await p.evaluate(async({plan,raw,id})=>(await import('/__srs_bundle.js')).observe(plan,raw,id),{plan:plans[0],raw:nextRaw,id:event.id});assert.equal(conflict.status,'conflict');
  const discard=await p.evaluate(async({o,raw})=>(await import('/__srs_bundle.js')).discard(o,raw),{o:observations[0],raw:nextRaw});assert.equal(discard.liveRaw,nextRaw);assert.equal(await storage(p),nextRaw);
  // A real integrated study session, with real linkage to the legacy attempt.
  const integrated=await p.evaluate(()=>{
   const s=AGUStudy.start('L9784:art12:caput');if(!s)throw Error('missing fixture unit');
   const id=AGUReview.availableForTopic(s.topic)[0]?.id;if(!id||!AGUStudy.focus(id))throw Error('missing fixture card');
   AGUReview.reveal();AGUReview.rate('lembrei');return {session:AGUStudy.peek(),attempt:AGUReview.attemptsInfo().at(-1)};
  });
  const active=integrated.session.sessions.find(s=>s.id===integrated.session.activeId);assert.ok(active.attemptIds.includes(integrated.attempt.id));assert.equal(active.stage,'revisao');
  const bundle=await p.evaluate(()=>AGUBackup20.capture());
  assert.equal(bundle.items[KEY],await storage(p));
  const other=await browser.newContext(opts),t=await other.newPage();await t.clock.setFixedTime(new Date(at));await t.goto(url);
  const restored=await t.evaluate(bundle=>AGUBackup20.restore(bundle),bundle);assert.ok(restored.added>0);
  for(const [k,v] of Object.entries(bundle.items))assert.equal(await storage(t,k),v);
  await t.reload();assert.equal(await t.evaluate(()=>AGUReview.attemptsInfo().length),3);
  assert.equal(await t.evaluate(()=>AGUStudy.peek().sessions.length),integrated.session.sessions.length);
  const unchanged=await snapshot(t);await t.evaluate(bundle=>AGUBackup20.restore(bundle),bundle);assert.deepEqual(await snapshot(t),unchanged);
  assert.deepEqual(errors,[]);results.push({width,models:plans.map(x=>x.model),attempts:3,restoredCategories:Object.keys(bundle.items).length,shadowWrites:0,conflict:'rejected',pageErrors:errors.length});console.log('FLASH_SRS_003_BROWSER_OK',width);
  await other.close();await ctx.close();
 }
 const b=readFileSync(path.join(OUT,'shadow.js'));writeFileSync(path.join(OUT,'browser-results.json'),JSON.stringify({results,bundleBytes:b.length,bundleSHA256:createHash('sha256').update(b).digest('hex')},null,2)+'\n');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
