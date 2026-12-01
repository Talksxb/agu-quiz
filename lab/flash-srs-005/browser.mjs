import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import path from 'node:path';
const ROOT=process.cwd(),OUT=process.env.SRS_OUT,{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const map={'/':'pilot-index.html','/revisao-inteligente.js':'native-review.js','/backup-local-s20.js':'native-s20.js','/__pilot.js':'pilot.js','/__srs_boot.js':'srs-bootstrap.js','/__srs_mount.js':'srs-mount.js','/estudo-integrado.js':'native-study.js','/__srs_migration.js':'profile-migration.mjs','/__srs005_ui.js':'ui.mjs'};
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 const legacy=u.pathname.startsWith('/__legacy/')?u.pathname.slice('/__legacy'.length):null;
 const f=legacy?path.resolve(ROOT,'.'+legacy):map[u.pathname]?path.join(OUT,map[u.pathname]):path.resolve(ROOT,'.'+u.pathname);
 if(!map[u.pathname]&&!f.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
 try{if(!statSync(f).isFile())throw Error();res.writeHead(200,{'cache-control':'no-store','content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',KEY='agu_quiz_revisao_inteligente_v1',at='2026-11-30T15:00:00.000Z',later='2026-11-30T15:10:00.000Z';
const keys=['agu_quiz_mvp1_2026',KEY,'agu_quiz_planejamento_semanal_v1','agu_caderno_contextual_s15_v1','agu_estudo_integrado_s16_v1','agu_leitor_juridico_s13_v1','agu_consolidacao_s17_v1','agu_quiz_curriculo_repo_v1','agu_quiz_mapeamento_questoes_v1'];
const axe=path.resolve(process.env.SRS_AXE);
let browser;const results=[];
async function boot(p){
 // Freeze only Date, not timers: axe and accessibility/UI tasks require a live event loop.
 await p.clock.setFixedTime(new Date(at));await p.goto(url);await ready(p);
}
const milestone=(scope,stage)=>console.log('FLASH_SRS_005_STAGE',scope,stage);
async function bounded(p,label,fn,ms=25000){let timer;try{return await Promise.race([fn(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Real-time deadline: '+label)),ms)})]);}catch(e){console.error('FLASH_SRS_005_FAILURE',label,e);try{await p.screenshot({path:path.join(OUT,'005-failure-'+label.replace(/[^a-zA-Z0-9-]/g,'-')+'.png'),timeout:5000});}catch{}throw e;}finally{clearTimeout(timer);}}
async function ready(p){await p.locator('#srs-pilot-status').waitFor();await p.waitForFunction(()=>window.__srsReady===true);}
const snap=p=>p.evaluate(()=>AGUBackup20.capture());
async function rejects(p,expr,arg){assert.equal(await p.evaluate(expr,arg),true);}
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [320,360,390,768,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Sao_Paulo',hasTouch:width<500});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  p.setDefaultTimeout(15000);p.on('console',m=>{if(m.type()==='error')console.error('browser',width,m.text());});
  milestone(width,'boot');await bounded(p,width+'-boot',()=>boot(p));
  assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));
  await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('FSRS ativo'));
  await p.evaluate(()=>setView('review'));
  milestone(width,'panel');const panel=p.locator('#srs005-heading');
  await panel.waitFor();assert.ok((await p.locator('.srs005-panel').first().innerText()).includes('não mede domínio'));
  const q=await p.evaluate(()=>AGUReview.pilotRefresh());
  assert.equal(q.newCount,0);assert.ok(q.slots<=6);assert.ok(q.entries.length>=5);
  assert.equal(await p.evaluate(()=>AGUReview.deckShortStart(true)),true);
  const first=await p.evaluate(()=>AGUReview.deckSession().order[0]);
  const before=await snap(p);
  await p.evaluate(()=>AGUReview.rate('facil'));
  assert.deepEqual((await snap(p)).items,before.items);
  assert.equal(await p.locator('[data-srs005-preview]').count(),0);
  milestone(width,'reveal');const face=p.locator('#agu-deck-face');await face.focus();
  if(width<500)await face.tap();else await face.press('Space');
  await p.locator('[data-srs005-preview] li').first().waitFor();
  assert.equal(await p.locator('[data-srs005-preview] li').count(),4);
  if(width>=500)assert.equal(await p.evaluate(()=>document.activeElement.id),'agu-deck-rating-errei');
  const previewBefore=await snap(p);
  const shown=await p.evaluate(id=>AGUReview.pilotPreview(id),first);
  assert.equal(shown.estimates.errei.due,later);
  assert.deepEqual((await snap(p)).items,previewBefore.items);
  milestone(width,'axe');await p.addScriptTag({path:axe});
  const violations=await bounded(p,width+'-axe',()=>p.evaluate(async()=> (await axe.run(document.querySelector('.srs005-feedback'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id)));
  assert.deepEqual(violations,[]);
  milestone(width,'zoom');await p.evaluate(()=>{document.documentElement.style.zoom='2'});
  const reflow=await p.evaluate(()=>{
   const viewport=document.documentElement.clientWidth*Number(getComputedStyle(document.documentElement).zoom||1);
   const visibleWidth=Math.min(innerWidth,viewport);
   window.scrollTo(0,window.scrollY);
   const panels=[...document.querySelectorAll('.srs005-panel')];
   const geometry=panels.map(e=>{
    const r=e.getBoundingClientRect();
    const content=[...e.querySelectorAll('h2,p,dt,dd,li')].flatMap(n=>{const range=document.createRange();range.selectNodeContents(n);return [...range.getClientRects()].map(x=>({left:x.left,right:x.right}));});
    return {left:r.left,right:r.right,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,textFits:content.every(x=>x.left>=-2&&x.right<=visibleWidth+2)};
   });
   return {visibleWidth,geometry,ok:panels.length>=2&&geometry.every(g=>g.left>=-2&&g.right<=visibleWidth+2&&g.scrollWidth<=g.clientWidth+2&&g.textFits)};
  });
  console.log('FLASH_SRS_005_REFLOW',width,JSON.stringify(reflow));
  assert.equal(reflow.ok,true,'Panel/text exceeds actual viewport: '+JSON.stringify(reflow));
  await p.locator('.srs005-panel').first().evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));
  await p.screenshot({path:path.join(OUT,'005-zoom-'+width+'.png'),animations:'disabled'});
  await p.locator('.srs005-feedback').evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));
  await p.screenshot({path:path.join(OUT,'005-feedback-zoom-'+width+'.png'),animations:'disabled'});
  await p.evaluate(()=>{document.documentElement.style.zoom='1'});
  milestone(width,'rate');await p.locator('#agu-deck-rating-errei').focus();await p.locator('#agu-deck-rating-errei').press('Enter');
  await p.waitForFunction(id=>AGUReview.reviewInfo(id).seen===1,first);
  assert.equal((await p.evaluate(id=>AGUReview.reviewInfo(id),first)).dueAt,later);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'agu-deck-face');
  const saved=await p.evaluate(()=>AGUReview.deckSession());
  assert.equal(Object.keys(saved.ratings).length,1);
  milestone(width,'resume');await p.evaluate(()=>AGUReview.deckPause(true));await p.reload();await ready(p);await p.evaluate(()=>setView('review'));
  assert.equal(await p.evaluate(()=>AGUReview.deckResume(true)),true);
  assert.deepEqual(await p.evaluate(()=>AGUReview.deckSession().ratings),saved.ratings);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'agu-deck-face');
  const after=await p.evaluate(()=>AGUReview.pilotRefresh());
  assert.equal(after.newCount,1);assert.equal(after.usedSeconds,45);
  milestone(width,'due');await p.clock.setFixedTime(new Date(later));
  const overdue=await p.evaluate(()=>AGUReview.pilotRefresh());
  assert.equal(overdue.slots,0);assert.equal(overdue.entries[0].id,first);
  assert.deepEqual(errors,[]);
  results.push({width,defaultDisabled:true,unrevealedNoRating:true,fourPreviews:true,previewReadOnly:true,actualMatchesPreview:true,keyboardFocus:true,touchEmulated:width<500,zoom200CssReflow:true,zoomViewportGeometry:reflow,axeFeedbackViolations:violations,sessionResume:true,loadAccounting:true,duePriority:true});
  console.log('FLASH_SRS_005_UX_OK',width);
  await ctx.close();
 }
 milestone('profile','legacy-fixture');
 // Real legacy app generates the five historically tested categories.
 // Four extra categories are populated with explicitly synthetic structural fixtures; no personal data.
 const originCtx=await browser.newContext({timezoneId:'America/Sao_Paulo'}),origin=await originCtx.newPage();
 await origin.clock.setFixedTime(new Date(at));await origin.goto(url+'__legacy/index.html');
 const base=await origin.evaluate(()=>{
  const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];
  AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');AGULegal.notebookSaveStudy('Hipótese sintética de homologação');
  const n=AGUCaderno.create({deviceId:s.deviceId,title:'Registro sintético',content:'Distinção sintética',type:'hipotese',stage:'hipotese'});AGUStudy.attachNote(n.id);AGUStudy.finish();AGUPlanner.ensure();
  const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  put('agu_quiz_mvp1_2026',{version:1,topic:{'SINTETICO':{state:'Em investigação'}},answers:[{id:'synthetic-answer',question:'synthetic-question',topic:'SINTETICO',date:new Date().toISOString(),correct:null}],sessions:[{id:'synthetic-session',topic:'SINTETICO',started:new Date().toISOString(),minutes:1,mode:'revisao'}],reviews:[{topic:'SINTETICO',due:new Date().toISOString(),stage:0}],notebook:[{id:'synthetic-note',title:'Hipótese sintética',topic:'SINTETICO',date:new Date().toISOString(),summary:'Não certifica domínio',revisions:[]}]});
  put('agu_consolidacao_s17_v1',{query:'sintético',filter:'todos',status:'todos',size:100});
  const disciplinas=[],itens=[];
  for(let d=0;d<14;d++){const codigo='SINT'+String.fromCharCode(65+d),count=d<6?30:29;disciplinas.push({codigo,quantidade_posicoes:count,nome:'Disciplina sintética'});for(let i=1;i<=count;i++)itens.push({id:codigo+'-'+String(i).padStart(2,'0'),disciplina_codigo:codigo,titulo_operacional:'Item sintético '+i});}
  // 6*30+8*29=412.
  put('agu_quiz_curriculo_repo_v1',{versao:'SINTETICA-005',certificacao:'PENDENTE',disciplinas,itens});
  put('agu_quiz_mapeamento_questoes_v1',{'synthetic-question':itens[0].id});
  return AGUBackup20.capture();
 });
 for(const k of keys)assert.ok(base.items[k],k);
 milestone('profile','migration');const destCtx=await browser.newContext({timezoneId:'America/Sao_Paulo'}),dest=await destCtx.newPage();
 await boot(dest);
 const empty=await snap(dest);
 await rejects(dest,b=>{const x=structuredClone(b);x.version=99;try{__srsMigrate(x);return false}catch{return true}},base);
 await rejects(dest,b=>{const x=structuredClone(b);x.items['agu_quiz_curriculo_repo_v1']='{';try{__srsMigrate(x);return false}catch{return true}},base);
 assert.deepEqual((await snap(dest)).items,empty.items);
 // Fail a complementary storage insertion after earlier categories were written.
 await rejects(dest,b=>{const s=__srsStorage,write=s.setItem;s.setItem=function(k,v){if(k==='agu_caderno_contextual_s15_v1')throw new DOMException('synthetic quota','QuotaExceededError');return write.call(this,k,v)};try{__srsMigrate(b);return false}catch{return true}finally{s.setItem=write}},base);
 assert.deepEqual((await snap(dest)).items,empty.items);
 await dest.evaluate(b=>__srsMigrate(b),base);await dest.reload();await ready(dest);
 assert.deepEqual((await snap(dest)).items,base.items);
 assert.equal(await dest.evaluate(b=>__srsMigrate(b).added,base),0);
 const tab=await destCtx.newPage();await tab.goto(url);await ready(tab);
 assert.equal(await tab.locator('#srs-pilot-toggle').isDisabled(),true);
 await rejects(tab,b=>{try{__srsMigrate(b);return false}catch{return true}},base);
 await tab.close();
 await dest.locator('#srs-pilot-toggle').click();await dest.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('FSRS ativo'));
 const newCard=await dest.evaluate(async()=> (await AGUReview.pilotRefresh()).entries.find(x=>x.mode==='pilot-new')?.id);
 assert.ok(newCard);await dest.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},newCard);
 assert.equal(await dest.evaluate(()=>AGUReview.rate('facil')),true);
 await dest.locator('#srs-pilot-toggle').click();await dest.waitForFunction(()=>document.getElementById('srs-pilot-status').textContent.includes('agenda legada'));
 const pilot=await dest.evaluate(()=>__srsRollbackExport());
 const bad=JSON.parse(pilot.items[KEY]);bad.flashSrsPilotV1.schema=99;
 await rejects(dest,data=>{try{AGUReview.mergeBackupObject({schema:'agu-review-backup-v1',data});return false}catch{return true}},bad);
 const badFull=structuredClone(pilot);badFull.items[KEY]=JSON.stringify(bad);
 await rejects(dest,b=>{try{AGUBackup20.restore(b);return false}catch{return true}},badFull);
 assert.deepEqual((await snap(dest)).items,pilot.items);
 const origin2=await origin.evaluate(excluded=>{
  const st=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>x.id!==excluded&&!st.cards[x.id]);
  AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');return AGUBackup20.capture();
 },newCard);
 milestone('profile','return');const plan=await dest.evaluate(({base,pilot,origin2})=>__srsPlanReturn(base,pilot,origin2),{base,pilot,origin2});
 assert.equal(plan.status,'ready',JSON.stringify(plan.conflicts));
 assert.equal(JSON.parse(plan.bundle.items[KEY]).attempts.length,3);
 for(const k of keys.filter(k=>k!==KEY))assert.equal(plan.bundle.items[k],base.items[k],k);
 const returnedCtx=await browser.newContext({timezoneId:'America/Sao_Paulo'}),returned=await returnedCtx.newPage();await boot(returned);
 await returned.evaluate(b=>__srsMigrate(b),plan.bundle);await returned.reload();await ready(returned);
 assert.deepEqual((await snap(returned)).items,plan.bundle.items);
 assert.deepEqual((await snap(origin)).items,origin2.items);
 assert.deepEqual((await snap(dest)).items,pilot.items);
 writeFileSync(path.join(OUT,'005-results.json'),JSON.stringify({results,profile:{historicalCategories:keys,actualCategories:Object.keys(base.items),nativeCategories:5,structuralFixtureCategories:4,quotaRollback:true,invalidVersionRejected:true,corruptionRejected:true,fullAndSpecificIncompatibleRejected:true,secondTabRejected:true,idempotent:true,divergentReturn:true,attemptsPreserved:3,postReturnReload:true,originalsUnchanged:true},limitations:['loopback only','CSS zoom and Chromium emulation, not physical Android or assistive technology','synthetic structural matrix fixture, not curricular evidence','no causal retention or mastery measurement','no production safety or cross-category atomicity claim']},null,2));
 console.log('FLASH_SRS_005_NINE_CATEGORY_RETURN_OK');
 await returnedCtx.close();await destCtx.close();await originCtx.close();
}catch(e){console.error('FLASH_SRS_005_FATAL',e);writeFileSync(path.join(OUT,'005-incomplete.json'),JSON.stringify({results,error:String(e)},null,2));throw e;}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
