import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:https';
import {readFileSync,writeFileSync,statSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
const OUT=path.resolve(process.env.SRSDIST_OUT),SOURCE=path.resolve(process.env.SRSGH_OUT),{chromium}=createRequire(import.meta.url)(process.env.SRS_PLAYWRIGHT);
const m=JSON.parse(readFileSync(path.join(OUT,'dist-manifest.json'),'utf8')),url=m.canonicalOrigin+'/agu-quiz/',at='2026-11-30T15:00:00.000Z',KEY='agu_quiz_revisao_inteligente_v1',FILL='agu_test_quota_fill';
const digest=b=>createHash('sha256').update(b).digest('hex');
const list=(dir,prefix='')=>readdirSync(dir).sort().flatMap(n=>{const f=path.join(dir,n),r=prefix+n;return statSync(f).isDirectory()?list(f,r+'/'):[r]});
assert.deepEqual(list(path.join(OUT,'fsrs')).sort(),Object.keys(m.files).sort());
for(const [f,h] of Object.entries(m.files))assert.equal(digest(readFileSync(path.join(OUT,'fsrs',f))),h,f);
for(const [f,h] of Object.entries(m.legacy))assert.equal(digest(readFileSync(path.join(SOURCE,'legacy',f))),h,f);
const hits=[],report={head:m.head,canonicalOrigin:m.canonicalOrigin,manifestVerified:true,tests:{},limitations:['local HTTPS with test certificate explicitly trusted by test context, not public Pages TLS','logical isolation only; same-origin clear and quota shared','only tested journeys, not every dynamic asset or physical Android']};
let pointer='v2';
const mime={'.js':'application/javascript','.mjs':'application/javascript','.html':'text/html;charset=utf-8','.css':'text/css','.json':'application/json','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer({key:readFileSync(path.join(OUT,'tls-key.pem')),cert:readFileSync(path.join(OUT,'tls-cert.pem'))},(req,res)=>{
 try{
  let u=decodeURIComponent(new URL(req.url,'https://local.invalid').pathname);
  hits.push({host:req.headers.host,path:u,tls:!!req.socket.encrypted});
  if(u==='/agu-quiz/fsrs'||u==='/agu-quiz/fsrs/v1'||u==='/agu-quiz/fsrs/v2'){res.writeHead(308,{location:u+'/'});res.end();return;}
  if(!u.startsWith('/agu-quiz/'))throw Error();u=u.slice('/agu-quiz/'.length);if(!u||u.endsWith('/'))u+='index.html';
  let root=path.join(SOURCE,'legacy'),rel=u;
  if(u.startsWith('fsrs/')){root=path.join(OUT,'fsrs');rel=u.slice(5);if(!Object.hasOwn(m.files,rel))throw Error();}
  else if(!Object.hasOwn(m.legacy,rel))throw Error();
  const f=path.resolve(root,rel);if(!f.startsWith(root+path.sep)||!statSync(f).isFile())throw Error();
  let body=readFileSync(f);
  // Simulate reverting ONLY the stable pointer; release bytes remain immutable.
  if(rel==='index.html'&&u==='fsrs/index.html'&&pointer==='v1')body=Buffer.from(body.toString().replace('href="v2/"','href="v1/"'));
  res.writeHead(200,{'cache-control':'no-store','content-type':mime[path.extname(f)]||'application/octet-stream'});res.end(body);
 }catch{res.writeHead(404);res.end();}
});
await new Promise((r,j)=>{server.on('error',j);server.listen(18443,'127.0.0.1',r)});
let browser;
const context=async(opts={})=>{
 const c=await browser.newContext({timezoneId:'America/Sao_Paulo',ignoreHTTPSErrors:true,acceptDownloads:true,...opts});
 // Enforce no real outbound browser navigation; local server host map handles the two hosts.
 await c.route('**/*',r=>{const u=new URL(r.request().url());return ['https://talksxb.github.io','https://wrong.test'].includes(u.origin)?r.continue():r.abort()});
 return c;
};
async function landing(p,v){p.setDefaultTimeout(15000);await p.clock.setFixedTime(new Date(at));await p.goto(url+'fsrs/'+v+'/');await p.locator('#enter').waitFor();}
async function enter(p){await p.locator('#enter').click();await p.waitForFunction(()=>window.__srsReady===true,{},{timeout:20000});}
async function boot(p,v){await landing(p,v);await enter(p);}
async function toggle(p,on){await p.locator('#srs-pilot-toggle').click();await p.waitForFunction(x=>document.getElementById('srs-pilot-status').textContent.includes(x?'FSRS ativo':'agenda legada'),on);}
const items=p=>p.evaluate(()=>AGUBackup20.capture().items);
const raw=p=>p.evaluate(()=>Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})));
const legacyOnly=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!k.startsWith(m.prefix)&&k!==m.marker&&k!==FILL));
const candidateOnly=x=>Object.fromEntries(Object.entries(x).filter(([k])=>k.startsWith(m.prefix)||k===m.marker));
const attempts=x=>JSON.parse(x[KEY]).attempts.length;
const next=async p=>p.evaluate(async()=> (await AGUReview.pilotRefresh()).entries.find(e=>e.mode==='pilot-new')?.id);
async function rate(p,id){assert.ok(id);await p.evaluate(id=>{AGUReview.select(id);AGUReview.reveal()},id);return p.evaluate(()=>AGUReview.rate('facil'));}
async function full(p){return p.evaluate(key=>{let lo=0,hi=16*1024*1024,failed=false;while(lo<hi){const mid=Math.ceil((lo+hi)/2);try{localStorage.setItem(key,'x'.repeat(mid));lo=mid;}catch(e){if(e.name!=='QuotaExceededError')throw e;failed=true;hi=mid-1;}}if(!failed||lo===0)throw Error('quota not reached');localStorage.setItem(key,'x'.repeat(lo));return lo;},FILL);}
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--no-proxy-server','--host-resolver-rules=MAP talksxb.github.io:443 127.0.0.1:18443, MAP wrong.test:443 127.0.0.1:18443, MAP * ~NOTFOUND']});
 const ctx=await context(),old=await ctx.newPage();await old.clock.setFixedTime(new Date(at));await old.goto(url);
 assert.equal(await old.evaluate(()=>location.origin),m.canonicalOrigin);assert.ok(hits.some(h=>h.host==='talksxb.github.io'&&h.tls));
 const base=await old.evaluate(()=>{
  const s=AGUStudy.start('L9784:art12:caput'),c=AGUReview.availableForTopic(s.topic)[0];AGUStudy.focus(c.id);AGUReview.reveal();AGUReview.rate('facil');AGULegal.notebookSaveStudy('Hipótese sintética HTTPS');
  const n=AGUCaderno.create({deviceId:s.deviceId,title:'Registro sintético',content:'Distinção sintética',type:'hipotese',stage:'hipotese'});AGUStudy.attachNote(n.id);AGUStudy.finish();AGUPlanner.ensure();return AGUBackup20.capture();
 });
 assert.equal(attempts(base.items),1);const before=await raw(old);
 const p=await ctx.newPage();p.on('dialog',d=>d.dismiss());const errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))bad.push(r.url());});
 await p.goto(url+'fsrs');assert.equal(p.url(),url+'fsrs/');assert.deepEqual(await raw(p),before);
 await p.screenshot({path:path.join(OUT,'dist-stable.png')});
 await p.locator('#current-release').click();assert.equal(p.url(),url+'fsrs/v2/');assert.deepEqual(await raw(p),before);
 await p.screenshot({path:path.join(OUT,'dist-optin.png')});
 await enter(p);assert.equal(await p.evaluate(()=>isSecureContext),true);assert.equal(await p.evaluate(()=>window.localStorage===window.__srsStorage),true);
 assert.ok((await p.locator('#srs-pilot-status').innerText()).includes('agenda legada'));assert.deepEqual(await items(p),{});assert.deepEqual(legacyOnly(await raw(old)),before);
 assert.equal(await p.evaluate(()=>{try{localStorage.setItem('unknown','bad');return false}catch{return true}}),true);
 await p.evaluate(b=>__srsMigrate(b),base);await boot(p,'v2');assert.deepEqual(await items(p),base.items);assert.deepEqual(legacyOnly(await raw(old)),before);
 await toggle(p,true);const first=await next(p);assert.equal(await rate(p,first),true);const active=await items(p);assert.equal(attempts(active),2);
 const projected=await next(p);
 const legacyNext=await old.evaluate(ex=>{const st=JSON.parse(localStorage.getItem('agu_quiz_revisao_inteligente_v1')),c=AGUReview.deckList().flatMap(d=>d.cards).find(x=>!ex.includes(x.id)&&!st.cards[x.id]);AGUReview.select(c.id);AGUReview.reveal();AGUReview.rate('facil');return c.id;},[first,projected]);
 assert.equal(attempts(await items(old)),2);assert.deepEqual(await items(p),active);const legacyAfter=await raw(old);
 const fill=await full(old);let failed=false;try{failed=(await rate(p,projected))===false}catch{failed=true}assert.ok(failed);assert.deepEqual(await items(p),active);assert.deepEqual(legacyOnly(await raw(old)),legacyOnly(legacyAfter));await old.evaluate(k=>localStorage.removeItem(k),FILL);
 const competing=await ctx.newPage();await boot(competing,'v1');assert.equal(await competing.locator('#srs-pilot-toggle').isDisabled(),true);await competing.close();
 await boot(p,'v2');assert.deepEqual(await items(p),active);assert.equal(await rate(p,await next(p)),true);assert.equal(attempts(await items(p)),3);
 await toggle(p,false);const pilot=await items(p);const dlPromise=p.waitForEvent('download');await p.locator('#srs-prod-export').click();const dl=await dlPromise;await dl.saveAs(path.join(OUT,'dist-synthetic-export.json'));
 const exported=JSON.parse(readFileSync(path.join(OUT,'dist-synthetic-export.json'),'utf8'));assert.deepEqual(exported.items,pilot);await p.screenshot({path:path.join(OUT,'dist-export.png')});
 const plan=await p.evaluate(({base,pilot,origin})=>__srsPlanReturn(base,pilot,origin),{base,pilot:exported,origin:await old.evaluate(()=>AGUBackup20.capture())});assert.equal(plan.status,'ready',JSON.stringify(plan.conflicts));assert.equal(attempts(plan.bundle.items),4);
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 const stable=await raw(old);await p.close();pointer='v1';const rolled=await ctx.newPage();await rolled.goto(url+'fsrs/');await rolled.locator('#current-release').click();assert.equal(rolled.url(),url+'fsrs/v1/');await enter(rolled);assert.deepEqual(await items(rolled),pilot);assert.deepEqual(await raw(old),stable);await rolled.close();pointer='v2';
 const wrong=await ctx.newPage();await wrong.goto('https://wrong.test/agu-quiz/fsrs/v2/');assert.equal(await wrong.locator('#enter').isDisabled(),true);assert.deepEqual(await raw(wrong),{});await wrong.close();
 const missing=await ctx.newPage();await missing.route('**/srs006/bootstrap.js',r=>r.abort());await landing(missing,'v2');await missing.locator('#enter').click();await missing.locator('#gate').filter({hasText:'adaptador indisponível'}).waitFor();assert.equal(await missing.evaluate(()=>typeof window.AGUReview),'undefined');assert.deepEqual(await raw(old),stable);await missing.close();
 const no=await context();const q=await no.newPage();await q.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));await landing(q,'v2');assert.equal(await q.locator('#enter').isDisabled(),true);assert.deepEqual(await raw(q),{});await no.close();
 const contract=await context(),inc=await contract.newPage();await inc.goto(url);await inc.evaluate(k=>localStorage.setItem(k,'incompatible'),m.marker);await landing(inc,'v2');const ib=await raw(inc);await inc.locator('#enter').click();assert.ok((await inc.locator('#gate').innerText()).includes('Versão incompatível'));assert.deepEqual(await raw(inc),ib);await contract.close();
 // Direct entry at the wrong pathname (same host) cannot run the loader.
 const mismatch=await ctx.newPage();await mismatch.route(url+'fsrs/wrong/',r=>r.fulfill({contentType:'text/html',body:readFileSync(path.join(OUT,'fsrs/v2/index.html'),'utf8')}));await mismatch.route(url+'fsrs/wrong/srs006/entry.js',r=>r.fulfill({contentType:'application/javascript',body:readFileSync(path.join(OUT,'fsrs/v2/srs006/entry.js'),'utf8')}));await mismatch.goto(url+'fsrs/wrong/');assert.equal(await mismatch.locator('#enter').isDisabled(),true);assert.deepEqual(await raw(mismatch),stable);await mismatch.close();
 for(const f of ['laboratorio-leitura.html','livros/livro-amb-001-original.html','livros-agu.html','questoes-vigentes.html']){
  const q=await ctx.newPage();await q.goto(url+'fsrs/v2/'+f+'?test=synthetic');assert.equal(await q.evaluate(()=>typeof window.AGUReview),'undefined');assert.ok((await q.locator('#legacy-handoff').getAttribute('href')).includes('test=synthetic'));assert.deepEqual(await raw(q),stable);await q.close();
 }
 for(const f of ['v3/index.html','dist-manifest.json','v2/livros/relatorios/adm-53.json','v2/livros/candidatos/cartoes.json','dist-synthetic-export.json']){
  // Use browser fetch through the mapped local HTTPS origin, never Node network.
  const q=await ctx.newPage();await q.goto(url+'fsrs/');assert.equal(await q.evaluate(async f=>(await fetch(f)).status,f),404);await q.close();
 }
 assert.deepEqual(await raw(old),stable);
 report.tests={canonicalHttpsLocal:true,secureContext:true,stableRedirect:true,entryNoWrites:true,adapterBeforeApp:true,defaultOff:true,legacyUnchangedByImport:true,unknownKeyDenied:true,sharedQuotaRejection:true,quotaRetry:true,quotaFillChars:fill,concurrentReleaseDenied:true,downloadS20:true,attemptsLegacy:2,attemptsCandidate:3,attemptsReturned:4,stablePointerRollback:true,wrongHostBlocked:true,wrongPathBlocked:true,missingAdapterBlocked:true,noLocksBlocked:true,incompatibleContractBlocked:true,handoffsInert:true,excludedFiles404:true};
 await ctx.close();
 for(const width of [320,390,1280]){
  const c=await context({viewport:{width,height:900},hasTouch:width!==1280}),q=await c.newPage();await boot(q,'v2');await toggle(q,true);await q.evaluate(()=>setView('review'));assert.equal(await q.evaluate(()=>AGUReview.deckShortStart(true)),true);if(width!==1280)await q.locator('#agu-deck-face').tap();else await q.locator('#agu-deck-face').click();await q.locator('[data-srs005-preview] li').first().waitFor();
  await q.evaluate(()=>document.documentElement.style.zoom='2');await q.locator('.srs005-feedback').evaluate(e=>e.scrollIntoView({block:'start'}));
  const g=await q.evaluate(()=>{const e=document.querySelector('.srs005-feedback'),r=e.getBoundingClientRect();return {width:e.clientWidth,left:r.left,right:r.right,overflow:e.scrollWidth>e.clientWidth+2}});assert.ok(g.width>=110&&g.left>=-2&&g.right<=width+2&&!g.overflow);
  await q.screenshot({path:path.join(OUT,'dist-feedback-'+width+'.png')});(report.ux??=[]).push({width,geometry:g});await c.close();
 }
 report.localHttpsRequests=hits.length;assert.ok(hits.every(h=>h.tls));
 writeFileSync(path.join(OUT,'dist-results.json'),JSON.stringify(report,null,2));console.log('FLASH_SRS_DIST_OK',JSON.stringify(report.tests));
}catch(e){console.error(e);writeFileSync(path.join(OUT,'dist-incomplete.json'),JSON.stringify({...report,error:String(e),lastRequests:hits.slice(-12)},null,2));throw e;}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
