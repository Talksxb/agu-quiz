import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const OUT=path.resolve(process.env.SRSGH_OUT),{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const m=JSON.parse(readFileSync(path.join(OUT,'gh-manifest.json'),'utf8')),url=m.origin+m.legacyPath,at='2026-11-30T15:00:00.000Z',KEY='agu_quiz_revisao_inteligente_v1',FILL='agu_test_quota_fill';
const digest=b=>createHash('sha256').update(b).digest('hex');
for(const [dir,files] of [['legacy',m.legacy],...Object.entries(m.releases).map(([k,v])=>[k,v.files])])for(const [f,h] of Object.entries(files))assert.equal(digest(readFileSync(path.join(OUT,dir,f))),h,dir+'/'+f);
const s=createServer((req,res)=>{
 try{
  let u=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(!u.startsWith(m.legacyPath))throw Error();u=u.slice(m.legacyPath.length);if(!u||u.endsWith('/'))u+='index.html';
  let dir='legacy',rel=u;const v=u.match(/^fsrs\/(v[123])\/(.+)$/);
  if(v){dir=v[1];rel=v[2];if(!Object.hasOwn(m.releases[dir].files,rel))throw Error();}
  else if(!Object.hasOwn(m.legacy,rel))throw Error();
  const root=path.join(OUT,dir),f=path.resolve(root,rel);
  if(!f.startsWith(root+path.sep)||!statSync(f).isFile())throw Error();
  res.writeHead(200,{'cache-control':'no-store','content-type':{'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});res.end(readFileSync(f));
 }catch{res.writeHead(404);res.end();}
});
await new Promise((r,j)=>{s.on('error',j);s.listen(18883,'127.0.0.1',r)});
const report={head:m.head,origin:m.origin,legacyPath:m.legacyPath,manifestVerified:true,tests:{},limitations:['same-origin namespace, not a security boundary','loopback context only; no public Pages deployment','real Chromium localStorage quota in this environment only','legacy lexical inventory plus selected real writer journeys, not proof of all dynamic paths','no guarantee against native clear, other same-origin code or stale noncooperating writers of the same keys']};
let browser;
async function landing(p,v){p.setDefaultTimeout(15000);await p.clock.setFixedTime(new Date(at));await p.goto(url+'fsrs/'+v+'/');await p.locator('#enter').waitFor();}
async function boot(p,v){await landing(p,v);await p.locator('#enter').click();await p.waitForFunction(()=>window.__srsReady===true,{},{timeout:20000});}
async function toggle(p,on){await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(x=>document.getElementById('srs-pilot-status').textContent.includes(x?'FSRS ativo':'agenda legada'),on);}
const items=p=>p.evaluate(()=>AGUBackup20.capture().items);
const raw=p=>p.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})));
const legacyOnly=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!k.startsWith(m.prefix)&&k!==m.marker&&k!==FILL));
const candidateOnly=x=>Object.fromEntries(Object.entries(x).filter(([k])=>k.startsWith(m.prefix)||k===m.marker));
const attempts=x=>JSON.parse(x[KEY]).attempts.length;
const next=async p=>p.evaluate(async()=> (await AGUReview.pilotRefresh()).entries.find(e=>e.mode==='pilot-new')?.id);
async function rate(p,id){assert.ok(id);await p.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},id);return p.evaluate(()=>AGUReview.rate('facil'));}
async function full(p){
 return p.evaluate(key=>{
  // Real Storage quota, not a monkey-patched exception. Binary search largest value.
  let lo=0,hi=16*1024*1024,failed=false;
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);try{localStorage.setItem(key,'x'.repeat(mid));lo=mid;}catch(e){if(e.name!=='QuotaExceededError')throw e;failed=true;hi=mid-1;}}
  if(!failed||lo===0)throw Error('could not reach quota');
  localStorage.setItem(key,'x'.repeat(lo));return lo;
 },FILL);
}
async function seed(old){
 return old.evaluate(()=>{
  const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];
  AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');AGULegal.notebookSaveStudy('Hipótese sintética de homologação');
  const n=AGUCaderno.create({deviceId:s.deviceId,title:'Registro sintético',content:'Distinção sintética',type:'hipotese',stage:'hipotese'});AGUStudy.attachNote(n.id);AGUStudy.finish();AGUPlanner.ensure();
  const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
  put('agu_quiz_mvp1_2026',{version:1,topic:{'SINTETICO':{state:'Em investigação'}},answers:[{id:'synthetic-answer',question:'synthetic-question',topic:'SINTETICO',date:new Date().toISOString(),correct:null}],sessions:[{id:'synthetic-session',topic:'SINTETICO',started:new Date().toISOString(),minutes:1,mode:'revisao'}],reviews:[{topic:'SINTETICO',due:new Date().toISOString(),stage:0}],notebook:[{id:'synthetic-note',title:'Hipótese sintética',topic:'SINTETICO',date:new Date().toISOString(),summary:'Não certifica domínio',revisions:[]}]});
  put('agu_consolidacao_s17_v1',{query:'sintético',filter:'todos',status:'todos',size:100});
  const disciplinas=[],itens=[];
  for(let d=0;d<14;d++){const codigo='SINT'+String.fromCharCode(65+d),count=d<6?30:29;disciplinas.push({codigo,quantidade_posicoes:count,nome:'Disciplina sintética'});for(let i=1;i<=count;i++)itens.push({id:codigo+'-'+String(i).padStart(2,'0'),disciplina_codigo:codigo,titulo_operacional:'Item sintético '+i});}
  put('agu_quiz_curriculo_repo_v1',{versao:'SINTETICA-GH',certificacao:'PENDENTE',disciplinas,itens});put('agu_quiz_mapeamento_questoes_v1',{'synthetic-question':itens[0].id});
  // Non-S20 legacy keys are not migratable; synthetic sentinels test that they remain untouched.
  put('agu_simulados_v1',{sentinel:'legacy only'});put('agu_leitura_lab_v1',[]);put('agu_question_bank_preferences_v1',{n:1,favorites:[]});
  return AGUBackup20.capture();
 });
}
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const ctx=await browser.newContext({timezoneId:'America/Sao_Paulo',acceptDownloads:true});
 const old=await ctx.newPage();await old.clock.setFixedTime(new Date(at));await old.goto(url);
 const base=await seed(old);assert.equal(Object.keys(base.items).length,9);assert.equal(attempts(base.items),1);
 const before=await raw(old),p=await ctx.newPage();p.on('dialog',d=>d.dismiss());
 await landing(p,'v1');assert.deepEqual(await raw(p),before);assert.equal(await p.evaluate(()=>typeof window.AGUReview),'undefined');
 await p.screenshot({path:path.join(OUT,'gh-landing.png')});
 await p.locator('#enter').click();await p.waitForFunction(()=>window.__srsReady===true);
 assert.equal(await p.evaluate(()=>location.origin),await old.evaluate(()=>location.origin));
 assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));assert.deepEqual(await items(p),{});assert.deepEqual(legacyOnly(await raw(old)),before);
 assert.equal(await p.evaluate(()=>{try{localStorage.setItem('agu_simulados_v1','bad');return false}catch{return true}}),true);
 assert.equal(await p.evaluate(()=>{try{localStorage.removeItem('agu_leitura_lab_v1');return false}catch{return true}}),true);
 assert.equal(await p.evaluate(()=>typeof localStorage.clear),'undefined');
 assert.equal(await p.evaluate(()=>localStorage.getItem('agu_question_bank_preferences_v1')),null);
 const capacityBefore=await full(old);const filledCandidate=candidateOnly(await raw(old));
 assert.equal(await p.evaluate(b=>{try{__srsMigrate(b);return false}catch{return true}},base),true);
 assert.deepEqual(await items(p),{});assert.deepEqual(candidateOnly(await raw(old)),filledCandidate);assert.deepEqual(legacyOnly(await raw(old)),before);
 await old.evaluate(k=>localStorage.removeItem(k),FILL);
 assert.equal(await p.evaluate(b=>__srsMigrate(b).added,base),9);await boot(p,'v1');assert.deepEqual(await items(p),base.items);assert.deepEqual(legacyOnly(await raw(old)),before);
 await toggle(p,true);const first=await next(p);assert.equal(await rate(p,first),true);const active=await items(p);assert.equal(attempts(active),2);
 // Legacy and candidate write the same logical category in different physical keys.
 const projectedSecond=await next(p);assert.ok(projectedSecond);
 const legacyNext=await old.evaluate(excluded=>{const st=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>!excluded.includes(x.id)&&!st.cards[x.id]);AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');return c.id;},[first,projectedSecond]);
 assert.equal(attempts(await items(old)),2);assert.deepEqual(await items(p),active);
 const legacyAfter=await raw(old);
 // Real quota pressure from the legacy tab must reject a candidate attempt and leave both histories intact.
 const capacityActive=await full(old);const nextId=await next(p);assert.notEqual(nextId,legacyNext);
 let failed=false;try{failed=(await rate(p,nextId))===false}catch{failed=true}
 assert.ok(failed,'quota evaluation must fail');assert.deepEqual(await items(p),active);assert.deepEqual(legacyOnly(await raw(old)),legacyOnly(legacyAfter));
 await old.evaluate(k=>localStorage.removeItem(k),FILL);
 const other=await ctx.newPage();await boot(other,'v2');assert.equal(await other.locator('#srs-pilot-toggle').isDisabled(),true);assert.equal(await other.evaluate(()=>{try{__srsStorage.setItem('agu_quiz_revisao_inteligente_v1','bad');return false}catch{return true}}),true);await other.close();
 await p.close();const upgraded=await ctx.newPage();await boot(upgraded,'v2');assert.deepEqual(await items(upgraded),active);
 // On reload the same candidate can retry after capacity is restored.
 const second=await next(upgraded);assert.notEqual(second,legacyNext);assert.equal(await rate(upgraded,second),true);assert.equal(attempts(await items(upgraded)),3);
 await upgraded.locator('#srs-prod-export').click();assert.ok((await upgraded.locator('#srs-pilot-status').innerText()).includes('Exportação bloqueada'));
 await toggle(upgraded,false);const pilot=await items(upgraded);
 const dlPromise=upgraded.waitForEvent('download');await upgraded.locator('#srs-prod-export').click();const dl=await dlPromise;await dl.saveAs(path.join(OUT,'gh-synthetic-export.json'));
 const exported=JSON.parse(readFileSync(path.join(OUT,'gh-synthetic-export.json'),'utf8'));assert.deepEqual(exported.items,pilot);assert.equal(Object.keys(pilot).length,9);
 await upgraded.screenshot({path:path.join(OUT,'gh-export.png')});
 // Legacy S20 does not include candidate namespace or non-S20 keys. Existing import must not overwrite.
 const legacyBundle=await old.evaluate(()=>AGUBackup20.capture());assert.equal(Object.keys(legacyBundle.items).length,9);
 assert.equal(await old.evaluate(b=>AGUBackup20.restore(b).added,base),0);assert.deepEqual(await items(upgraded),pilot);
 const plan=await upgraded.evaluate(({base,pilot,origin})=>__srsPlanReturn(base,pilot,origin),{base,pilot:exported,origin:legacyBundle});assert.equal(plan.status,'ready',JSON.stringify(plan.conflicts));assert.equal(attempts(plan.bundle.items),4);
 const conflict=await upgraded.evaluate(({base,pilot,origin,id})=>{const c=structuredClone(origin),r=JSON.parse(c.items['agu_quiz_revisao_inteligente_v1']);r.attempts[r.attempts.length-1].itemId=id;c.items['agu_quiz_revisao_inteligente_v1']=JSON.stringify(r);return __srsPlanReturn(base,pilot,c);},{base,pilot:exported,origin:legacyBundle,id:first});assert.equal(conflict.status,'blocked');assert.deepEqual(await items(upgraded),pilot);
 // Direct secondary pages must be inert, even when visited with a query.
 for(const f of m.releases.v2.handoffs){
  const q=await ctx.newPage();await q.goto(url+'fsrs/v2/'+f+'?test=synthetic');
  assert.ok(await q.locator('#legacy-handoff').count());assert.equal(await q.evaluate(()=>typeof window.AGUReview),'undefined');
  assert.ok((await q.locator('#legacy-handoff').getAttribute('href')).includes('test=synthetic'));
  assert.deepEqual(await raw(q),await raw(old));if(f==='livros-agu.html')await q.screenshot({path:path.join(OUT,'gh-handoff.png')});await q.close();
 }
 const rawStable=await raw(old);await upgraded.close();const incompatible=await ctx.newPage();await landing(incompatible,'v3');await incompatible.locator('#enter').click();assert.ok((await incompatible.locator('#gate').innerText()).includes('Versão incompatível'));assert.deepEqual(await raw(incompatible),rawStable);await incompatible.close();
 const rolled=await ctx.newPage();await boot(rolled,'v1');assert.deepEqual(await items(rolled),pilot);assert.deepEqual(await raw(old),rawStable);
 const fresh=await browser.newContext({timezoneId:'America/Sao_Paulo'}),ret=await fresh.newPage();await boot(ret,'v2');await ret.evaluate(b=>__srsMigrate(b),plan.bundle);await boot(ret,'v2');assert.deepEqual(await items(ret),plan.bundle.items);assert.deepEqual(await raw(old),rawStable);await fresh.close();
 assert.deepEqual(legacyOnly(await raw(old)),legacyOnly(legacyAfter));
 report.tests={sameOrigin:true,entryNoWrites:true,defaultOff:true,nineCategories:Object.keys(base.items),nonS20LegacyKeysPreserved:true,unknownWriteRemoveDenied:true,sharedQuotaMigrationRejected:true,sharedQuotaRatingRejected:true,capacityBefore,capacityActive,quotaRetryAfterReload:true,independentLegacyAttempt:true,concurrentReleaseDenied:true,compatibleUpdate:true,activeExportRejected:true,actualS20Download:true,legacyS20ExcludesCandidate:true,legacyRestoreNoOverwrite:true,standaloneRoutesInert:m.releases.v2.handoffs,incompatibleReleaseRejected:true,compatibleRollback:true,divergentReturnNewProfile:true,sameCardConflictBlocked:true,attemptsLegacy:2,attemptsCandidate:3,attemptsReturned:4};
 await ctx.close();
 // Explicit counterexample: native clear by another same-origin page is NOT protected. Disposable synthetic context only.
 const disposable=await browser.newContext(),x=await disposable.newPage();await x.goto(url);await x.evaluate(({p,k})=>{localStorage.setItem(p+'sentinel','test');localStorage.setItem(k,'test');localStorage.clear();},{p:m.prefix,k:m.marker});assert.deepEqual(await raw(x),{});report.tests.nativeClearCounterexample=true;await disposable.close();
 writeFileSync(path.join(OUT,'gh-results.json'),JSON.stringify(report,null,2));console.log('FLASH_SRS_GH_OK',JSON.stringify(report.tests));
}catch(e){console.error(e);writeFileSync(path.join(OUT,'gh-incomplete.json'),JSON.stringify({...report,error:String(e)},null,2));throw e;}finally{await browser?.close();s.closeAllConnections();await new Promise(r=>s.close(r));}
