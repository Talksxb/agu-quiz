import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const OUT=path.resolve(process.env.SRS006_OUT),{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const manifest=JSON.parse(readFileSync(path.join(OUT,'manifest.json'),'utf8'));
for(const dir of ['legacy','candidate'])for(const [f,digest] of Object.entries(manifest[dir]))assert.equal(createHash('sha256').update(readFileSync(path.join(OUT,dir,f))).digest('hex'),digest,f);
const server=createServer((req,res)=>{
 try{
  let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(u.endsWith('/'))u+='index.html';
  const f=path.resolve(OUT,'.'+u);
  if(!f.startsWith(OUT+path.sep)||!statSync(f).isFile())throw Error();
  res.writeHead(200,{'cache-control':'no-store','content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/',at='2026-11-30T15:00:00.000Z',KEY='agu_quiz_revisao_inteligente_v1',PREFIX='agu_srs006_isolated_v1:',MARK='agu_srs006_profile_contract',CONTRACT='agu-srs/6-profile-v1';
const result={head:manifest.head,manifestVerified:true,ux:[],coexistence:{}};
let browser;
async function ready(p){await p.waitForFunction(()=>window.__srsReady===true,{},{timeout:20000});}
async function boot(p,route='candidate/'){p.setDefaultTimeout(15000);await p.clock.setFixedTime(new Date(at));await p.goto(url+route);await ready(p);}
async function toggle(p,enabled){await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(on=>document.getElementById('srs-pilot-status').textContent.includes(on?'FSRS ativo':'agenda legada'),enabled);}
const snapshot=p=>p.evaluate(()=>AGUBackup20.capture().items);
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const width of [320,360,390]){
  const ctx=await browser.newContext({viewport:{width,height:900},timezoneId:'America/Sao_Paulo',hasTouch:true});
  const p=await ctx.newPage(),errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))bad.push(r.url())});
  await boot(p);assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));
  await toggle(p,true);await p.evaluate(()=>setView('review'));
  assert.equal(await p.evaluate(()=>AGUReview.deckShortStart(true)),true);
  await p.locator('#agu-deck-face').focus();await p.locator('#agu-deck-face').press('Space');
  await p.locator('[data-srs005-preview] li').first().waitFor();
  assert.equal(await p.locator('[data-srs005-preview] li').count(),4);
  const before=await snapshot(p);
  await p.evaluate(()=>document.documentElement.style.zoom='2');
  await p.locator('.srs005-feedback').evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));
  const geometry=await p.evaluate(()=>{
   const feedback=document.querySelector('.srs005-feedback'),r=feedback.getBoundingClientRect(),limit=innerWidth;
   const walker=document.createTreeWalker(feedback,NodeFilter.SHOW_TEXT);let n,split=[],outside=[];
   while(n=walker.nextNode()){
    for(const m of n.textContent.matchAll(/[\p{L}\p{M}]{3,}/gu)){
     const range=document.createRange();range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);
     const rects=[...range.getClientRects()].filter(x=>x.width>0);
     if(new Set(rects.map(x=>Math.round(x.top))).size>1)split.push(m[0]);
     if(rects.some(x=>x.left < -2||x.right > limit+2))outside.push(m[0]);
    }
   }
   return {width:feedback.clientWidth,left:r.left,right:r.right,split,outside,nav:getComputedStyle(document.querySelector('.side')).position};
  });
  console.log('FLASH_SRS_006_REFLOW',width,JSON.stringify(geometry));
  assert.ok(geometry.width>=110,'insufficient text width');assert.deepEqual(geometry.split,[]);assert.deepEqual(geometry.outside,[]);assert.equal(geometry.nav,'static');assert.ok(geometry.left>=-2&&geometry.right<=width+2);
  await p.screenshot({path:path.join(OUT,'006-feedback-'+width+'.png'),animations:'disabled'});
  await p.locator('#agu-deck-rating-errei').focus();await p.locator('#agu-deck-rating-errei').evaluate(e=>e.scrollIntoView({block:'center'}));
  const focus=await p.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return {id:e.id,visible:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}});
  assert.equal(focus.id,'agu-deck-rating-errei');assert.equal(focus.visible,true);
  assert.deepEqual(await snapshot(p),before);
  await p.screenshot({path:path.join(OUT,'006-focus-'+width+'.png'),animations:'disabled'});
  await p.evaluate(()=>document.documentElement.style.zoom='1');await p.locator('#agu-deck-rating-errei').press('Enter');await p.waitForFunction(()=>AGUReview.deckSession()?.ratings&&Object.keys(AGUReview.deckSession().ratings).length===1);
  assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
  result.ux.push({width,geometry,focus,previewReadOnly:true,rated:true,errors,bad});
  console.log('FLASH_SRS_006_UX_OK',width);
  await ctx.close();
 }
 const ctx=await browser.newContext({timezoneId:'America/Sao_Paulo'}),old=await ctx.newPage(),p=await ctx.newPage();
 await old.clock.setFixedTime(new Date(at));await old.goto(url+'legacy/');
 await old.evaluate(()=>{localStorage.setItem('agu_srs004_isolated_v1:sentinel','older synthetic');const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');AGUStudy.finish();});
 const oldBefore=await snapshot(old);
 await boot(p);assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));assert.equal((await snapshot(p))[KEY],undefined);
 await toggle(p,true);
 const item=await p.evaluate(async()=> (await AGUReview.pilotRefresh()).entries.find(x=>x.mode==='pilot-new').id);
 await p.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},item);assert.equal(await p.evaluate(()=>AGUReview.rate('facil')),true);
 const active=await snapshot(p);assert.equal(JSON.parse(active[KEY]).attempts.length,1);
 assert.deepEqual(await snapshot(old),oldBefore);
 assert.equal(await old.evaluate(()=>localStorage.getItem('agu_srs004_isolated_v1:sentinel')),'older synthetic');
 const second=await ctx.newPage();await boot(second);assert.equal(await second.locator('#srs-pilot-toggle').isDisabled(),true);
 assert.equal(await second.evaluate(()=>{try{__srsStorage.setItem('test','forbidden');return false}catch{return true}}),true);
 await second.close();await toggle(p,false);
 const saved=await snapshot(p);assert.deepEqual(JSON.parse(saved[KEY]).attempts,JSON.parse(active[KEY]).attempts);
 await p.reload();await ready(p);assert.deepEqual(await snapshot(p),saved);
 assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));
 // Legacy writer remains independent even while the candidate is loaded.
 await old.evaluate(()=>{const state=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>!state.cards[x.id]);AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');});
 assert.equal(JSON.parse((await snapshot(old))[KEY]).attempts.length,2);
 assert.deepEqual(await snapshot(p),saved);
 // Simulate incompatible contract arriving while a candidate tab remains open.
 await old.evaluate(({mark})=>localStorage.setItem(mark,'future-incompatible'),{mark:MARK});
 assert.equal(await p.evaluate(()=>{try{__srsStorage.setItem('test','bad');return false}catch{return true}}),true);
 const raw=await old.evaluate(k=>localStorage.getItem(k),PREFIX+KEY);
 await p.reload();await ready(p);assert.equal(await p.locator('#srs-pilot-toggle').isDisabled(),true);
 assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('incompatível'));
 assert.equal(await old.evaluate(k=>localStorage.getItem(k),PREFIX+KEY),raw);
 await p.close();
 await old.evaluate(({mark,contract})=>localStorage.setItem(mark,contract),{mark:MARK,contract:CONTRACT});
 const reopened=await ctx.newPage();await boot(reopened);assert.deepEqual(await snapshot(reopened),saved);
 assert.equal(await old.evaluate(k=>localStorage.getItem(k),PREFIX+KEY),raw);
 result.coexistence={legacyUnchangedByCandidate:true,oldNamespacePreserved:true,independentLaterLegacyAttempt:true,secondTabWriteRejected:true,disabledRetainsAttempts:true,reloadPreserved:true,incompatibleOpenWriterRejected:true,incompatibleReloadRejected:true,compatibleContractReopen:true,originalReviewAttempts:2,candidateReviewAttempts:1};
 await ctx.close();
 const denied=await browser.newContext(),blocked=await denied.newPage();
 await blocked.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
 await blocked.goto(url+'candidate/');await blocked.locator('#gate').waitFor();assert.ok((await blocked.locator('#gate').innerText()).includes('bloqueado'));
 assert.equal(await blocked.evaluate(()=>localStorage.length),0);assert.equal(await blocked.evaluate(()=>typeof window.AGUReview),'undefined');await denied.close();
 result.noWebLocksFailsClosed=true;
 writeFileSync(path.join(OUT,'006-results.json'),JSON.stringify(result,null,2));console.log('FLASH_SRS_006_STATIC_OK');
}catch(e){writeFileSync(path.join(OUT,'006-incomplete.json'),JSON.stringify({...result,error:String(e)},null,2));throw e;}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
