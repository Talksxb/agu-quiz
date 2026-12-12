import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const OUT=path.resolve(process.env.SRSPROD_OUT),{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const manifest=JSON.parse(readFileSync(path.join(OUT,'promotion-manifest.json'),'utf8'));
const SRS=manifest.srsOrigin,LEGACY=manifest.legacyOrigin,at='2026-11-30T15:00:00.000Z',KEY='agu_quiz_revisao_inteligente_v1';
const digest=b=>createHash('sha256').update(b).digest('hex');
for(const [dir,files] of [['legacy',manifest.legacy],...Object.entries(manifest.releases).map(([k,v])=>[k,v.files])])for(const [f,hash] of Object.entries(files))assert.equal(digest(readFileSync(path.join(OUT,dir,f))),hash,dir+'/'+f);
assert.notEqual(manifest.releases.v1.files['srs006/mount.mjs'],manifest.releases.v2.files['srs006/mount.mjs']);
assert.notEqual(manifest.releases.v2.files['srs006/bootstrap.js'],manifest.releases.v3.files['srs006/bootstrap.js']);
assert.equal(manifest.releases.v1.contract,manifest.releases.v2.contract);assert.notEqual(manifest.releases.v2.contract,manifest.releases.v3.contract);
function serve(legacy=false){return createServer((req,res)=>{
 try{
  let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(u.endsWith('/'))u+='index.html';
  // Serve only manifest-approved runtime assets. Never expose evidence or the other profile's app.
  let dir,rel;
  const v=u.match(/^\/(v[123])\/(.+)$/);
  if(legacy){
   // Intentionally expose ONLY the inert entry and loader for the wrong-origin negative probe.
   if(v){if(v[1]!=='v1'||!['index.html','srs006/entry.js'].includes(v[2]))throw Error();dir=v[1];rel=v[2];}
   else{dir='legacy';rel=u.slice(1);if(!Object.hasOwn(manifest.legacy,rel))throw Error();}
  }else{
   if(!v||!Object.hasOwn(manifest.releases[v[1]].files,v[2]))throw Error();dir=v[1];rel=v[2];
  }
  const root=path.join(OUT,dir),f=path.resolve(root,rel);
  if(!f.startsWith(root+path.sep)||!statSync(f).isFile())throw Error();
  res.writeHead(200,{'cache-control':'no-store','referrer-policy':'no-referrer','x-frame-options':'DENY','x-content-type-options':'nosniff','content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));
 }catch{res.writeHead(404);res.end();}
});}
const a=serve(),b=serve(true);
await Promise.all([[a,18881],[b,18882]].map(([s,port])=>new Promise((r,j)=>{s.on('error',j);s.listen(port,'127.0.0.1',r)})));
const report={head:manifest.head,origins:{srs:SRS,legacy:LEGACY},manifestVerified:true,releaseHashesDistinct:true,tests:{},ux:[]};
let browser;
async function landing(p,version){p.setDefaultTimeout(15000);await p.clock.setFixedTime(new Date(at));await p.goto(SRS+'/'+version+'/');await p.locator('#enter').waitFor();}
async function enter(p){await p.locator('#enter').click();await p.waitForFunction(()=>window.__srsReady===true,{},{timeout:20000});}
async function boot(p,v){await landing(p,v);await enter(p);}
async function toggle(p,on){await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(x=>document.getElementById('srs-pilot-status').textContent.includes(x?'FSRS ativo':'agenda legada'),on);}
const items=p=>p.evaluate(()=>AGUBackup20.capture().items);
const raw=p=>p.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})));
const attempts=s=>JSON.parse(s[KEY]).attempts.length;
const nextCard=async p=>p.evaluate(async()=> (await AGUReview.pilotRefresh()).entries.find(e=>e.mode==='pilot-new')?.id);
async function rate(p,id){assert.ok(id);await p.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},id);assert.equal(await p.evaluate(()=>AGUReview.rate('facil')),true);}
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({timezoneId:'America/Sao_Paulo',acceptDownloads:true});
 const old=await ctx.newPage();await old.clock.setFixedTime(new Date(at));await old.goto(LEGACY+'/');
 await old.evaluate(()=>{const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');AGULegal.notebookSaveStudy('Hipótese sintética de homologação');const n=AGUCaderno.create({deviceId:s.deviceId,title:'Registro sintético',content:'Distinção sintética',type:'hipotese',stage:'hipotese'});AGUStudy.attachNote(n.id);AGUStudy.finish();AGUPlanner.ensure();});
 const original=await old.evaluate(()=>AGUBackup20.capture());assert.equal(attempts(original.items),1);
 const originBefore=await raw(old);
 for(const denied of [SRS+'/legacy/index.html',SRS+'/prod-synthetic-export.json',SRS+'/promotion-manifest.json',LEGACY+'/v1/revisao-inteligente.js',LEGACY+'/v2/index.html'])assert.equal((await ctx.request.get(denied)).status(),404,denied);
 const p=await ctx.newPage(),errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(SRS))bad.push(r.url())});
 await landing(p,'v1');assert.deepEqual(await raw(p),{});assert.equal(await p.evaluate(()=>typeof window.AGUReview),'undefined');
 await p.screenshot({path:path.join(OUT,'prod-landing.png')});
 await enter(p);assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));assert.equal((await items(p))[KEY],undefined);
 assert.equal(await p.evaluate(b=>__srsMigrate(b).added,original),Object.keys(original.items).length);
 await boot(p,'v1');assert.deepEqual(await items(p),original.items);
 assert.deepEqual(await raw(old),originBefore);await toggle(p,true);const first=await nextCard(p);await rate(p,first);const v1=await items(p);assert.equal(attempts(v1),2);
 // Actual second release in a different directory, same contract, competes for the same lock.
 const competing=await ctx.newPage();await boot(competing,'v2');assert.ok((await competing.locator('#srs-prod-release').innerText()).includes('v2'));
 assert.equal(await competing.locator('#srs-pilot-toggle').isDisabled(),true);assert.equal(await competing.evaluate(()=>{try{__srsStorage.setItem('blocked','bad');return false}catch{return true}}),true);
 await competing.close();await p.close();
 const upgraded=await ctx.newPage();await boot(upgraded,'v2');assert.ok((await upgraded.locator('#srs-pilot-status').innerText()).includes('FSRS ativo'));assert.deepEqual(await items(upgraded),v1);
 const oldTab=await ctx.newPage();await boot(oldTab,'v1');assert.equal(await oldTab.locator('#srs-pilot-toggle').isDisabled(),true);await oldTab.close();
 const second=await nextCard(upgraded);assert.notEqual(second,first);await rate(upgraded,second);assert.equal(attempts(await items(upgraded)),3);
 // v2 export must reject while active; then deliver actual downloaded current backup.
 await upgraded.locator('#srs-prod-export').click();assert.ok((await upgraded.locator('#srs-pilot-status').innerText()).includes('Exportação bloqueada'));
 await toggle(upgraded,false);
 const v2=await items(upgraded);
 const downloaded=upgraded.waitForEvent('download',{timeout:15000});await upgraded.locator('#srs-prod-export').click();const dl=await downloaded;const file=path.join(OUT,'prod-synthetic-export.json');await dl.saveAs(file);
 const exported=JSON.parse(readFileSync(file,'utf8'));assert.deepEqual(exported.items,v2);assert.equal(attempts(exported.items),3);
 await upgraded.screenshot({path:path.join(OUT,'prod-v2-export.png')});
 // Incompatible real build refuses entry before loading application and preserves storage bytes.
 await upgraded.close();
 const incompatible=await ctx.newPage();await landing(incompatible,'v3');const rawBefore=await raw(incompatible);await incompatible.locator('#enter').click();assert.ok((await incompatible.locator('#gate').innerText()).includes('Versão incompatível'));assert.deepEqual(await raw(incompatible),rawBefore);assert.equal(await incompatible.evaluate(()=>typeof window.AGUReview),'undefined');
 await incompatible.screenshot({path:path.join(OUT,'prod-incompatible.png')});await incompatible.close();
 const rolled=await ctx.newPage();await boot(rolled,'v1');assert.deepEqual(await items(rolled),v2);assert.ok((await rolled.locator('#srs-pilot-status').innerText()).includes('agenda legada'));
 // A real legacy attempt occurs independently on the other origin; no auto-import or overwrite.
 const origin2=await old.evaluate(exclude=>{const state=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>!state.cards[x.id]&&!exclude.includes(x.id));AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');return AGUBackup20.capture();},[first,second]);assert.equal(attempts(origin2.items),2);
 assert.deepEqual(await items(rolled),v2);
 const plan=await rolled.evaluate(({base,pilot,origin})=>__srsPlanReturn(base,pilot,origin),{base:original,pilot:exported,origin:origin2});assert.equal(plan.status,'ready',JSON.stringify(plan.conflicts));assert.equal(attempts(plan.bundle.items),4);
 const fresh=await browser.newContext({timezoneId:'America/Sao_Paulo'}),ret=await fresh.newPage();await boot(ret,'v2');await ret.evaluate(bundle=>__srsMigrate(bundle),plan.bundle);await boot(ret,'v2');assert.deepEqual(await items(ret),plan.bundle.items);assert.deepEqual(await items(rolled),v2);assert.deepEqual(await items(old),origin2.items);await fresh.close();
 // Cross-origin misplacement of identical static bytes must fail before any storage write.
 const wrong=await ctx.newPage();await wrong.goto(LEGACY+'/v1/');assert.ok((await wrong.locator('#gate').innerText()).includes('Bloqueado'));assert.equal(await wrong.locator('#enter').isDisabled(),true);assert.equal(await wrong.evaluate(()=>typeof window.AGUReview),'undefined');assert.deepEqual(await items(old),origin2.items);
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 report.tests={optInNoWrites:true,defaultOff:true,originalMigratedExplicitly:true,distinctOrigins:true,legacyUnchangedByMigration:true,compatibleUpdatePreservesActiveChoice:true,secondReleaseLock:true,olderReleaseLock:true,incompatibleReleaseRejectedBeforeBoot:true,compatibleRollbackBytes:true,activeExportRejected:true,downloadedCurrentS20:true,originDivergentReturnNewProfile:true,attemptsOriginal:2,attemptsCandidate:3,attemptsReturned:4,wrongOriginBlocked:true,distributionBoundary404:true,sourceCategories:Object.keys(original.items),noAutomaticImport:true};
 await ctx.close();
 for(const width of [320,360,390]){
  const c=await browser.newContext({viewport:{width,height:900},hasTouch:true,timezoneId:'America/Sao_Paulo'}),q=await c.newPage();
  await landing(q,'v2');await q.locator('#enter').focus();await q.locator('#enter').press('Enter');await q.waitForFunction(()=>window.__srsReady===true);await toggle(q,true);await q.evaluate(()=>setView('review'));assert.equal(await q.evaluate(()=>AGUReview.deckShortStart(true)),true);await q.locator('#agu-deck-face').tap();await q.locator('[data-srs005-preview] li').first().waitFor();
  await q.evaluate(()=>document.documentElement.style.zoom='2');await q.locator('.srs005-feedback').evaluate(e=>e.scrollIntoView({block:'start'}));
  const g=await q.evaluate(()=>{const e=document.querySelector('.srs005-feedback'),r=e.getBoundingClientRect();return {width:e.clientWidth,left:r.left,right:r.right,overflow:e.scrollWidth>e.clientWidth+2}});assert.ok(g.width>=110&&g.left>=-2&&g.right<=width+2&&!g.overflow);
  await q.screenshot({path:path.join(OUT,'prod-feedback-'+width+'.png')});report.ux.push({width,geometry:g,touch:true,keyboardEntry:true});await c.close();
 }
 const no=await browser.newContext(),blocked=await no.newPage();await blocked.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));await landing(blocked,'v1');assert.equal(await blocked.locator('#enter').isDisabled(),true);assert.deepEqual(await raw(blocked),{});await no.close();
 report.tests.noWebLocksBlocked=true;
 writeFileSync(path.join(OUT,'prod-results.json'),JSON.stringify(report,null,2));console.log('FLASH_SRS_PROD_OK',JSON.stringify(report.tests));
}catch(e){console.error(e);writeFileSync(path.join(OUT,'prod-incomplete.json'),JSON.stringify({...report,error:String(e)},null,2));throw e;}finally{await browser?.close();for(const s of [a,b]){s.closeAllConnections();await new Promise(r=>s.close(r));}}
