'use strict';
const {expected,deckLabel}=require('./amb-piloto-001-counts.cjs');
// AUD-UX-011: teste autônomo, dados sintéticos; publicação e checkout usam a mesma jornada.
const {chromium}=require('playwright'),axe=require('axe-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'artifacts-aud-ux-011'),KEY='agu_quiz_revisao_inteligente_v1';
const source=fs.readFileSync(path.join(ROOT,'revisao-inteligente.js'),'utf8'),old=require('./aud-ux-011-legado.cjs')(require('./amb-piloto-001-legado.cjs').history('revisao-inteligente.js',source));
const rows=JSON.parse(source.match(/const BOOK_CARD_LINKS=Object\.freeze\((\[[\s\S]*?\])\);/)[1]);
const server=http.createServer((req,res)=>{const file=path.resolve(ROOT,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end()}fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'content-type':({'.html':'text/html;charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.css':'text/css'})[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(e?'missing':b)})});
async function accessibility(p,label,width){
 if(!await p.evaluate(()=>typeof axe!=='undefined'))await p.addScriptTag({content:axe.source});
 const report=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)}))}});
 assert.deepEqual(report.violations,[],label+' axe '+width);
 report.rechecks=[];
 for(const rule of report.incomplete)for(const target of rule.targets){
  const rec={rule:rule.id,target,resolved:false};
  if(target.length===1&&typeof target[0]==='string'&&await p.locator(target[0]).count()===1){
   await p.locator(target[0]).scrollIntoViewIfNeeded();
   Object.assign(rec,await p.evaluate(async({id,target})=>{
    const node=document.querySelector(target[0]),r=node.getBoundingClientRect(),a=await axe.run(document,{runOnly:{type:'rule',values:[id]}});
    const same=n=>JSON.stringify(n.target)===JSON.stringify(target),hits=k=>a[k].flatMap(x=>x.nodes.filter(same)).length;
    return {visible:r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight,passed:hits('passes'),failed:hits('violations'),incomplete:hits('incomplete')};
   },{id:rule.id,target}));
   rec.resolved=rec.visible&&rec.passed>0&&!rec.failed&&!rec.incomplete;
  }
  report.rechecks.push(rec);
 }
 report.unresolved=report.rechecks.filter(x=>!x.resolved);
 fs.writeFileSync(path.join(OUT,'axe-'+label+'-'+width+'.json'),JSON.stringify(report,null,2)+'\n');
 assert.deepEqual(report.unresolved,[],label+' axe inconclusivo não conta como aprovação '+width);
 return {violations:0,rechecked:report.rechecks.length,unresolved:0};
}

async function open(p,base){await p.goto(base);await p.getByRole('button',{name:'Biblioteca Inteligente',exact:true}).click();await p.getByRole('button',{name:'Flashcards e revisões',exact:true}).click();await p.evaluate(()=>document.fonts.ready)}
const raw=p=>p.evaluate(k=>localStorage.getItem(k),KEY);
const link=p=>p.locator('.agu-card-chapter-link');
let browser;
async function main(){
 fs.mkdirSync(OUT,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=process.env.AGU_TEST_URL||'http://127.0.0.1:'+server.address().port+'/';
 if(process.env.AGU_TEST_URL){let ok=false;for(let i=0;i<12&&!ok;i++){try{const res=await fetch(new URL('revisao-inteligente.js',base),{cache:'no-store'});ok=res.ok&&(await res.text())===source}catch(_){}if(!ok)await new Promise(r=>setTimeout(r,5000))}assert.ok(ok,'HTTP: bytes do motor publicado iguais ao checkout');console.log('AUD_UX_011_PAGES_BYTES_OK')}
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 for(const width of [320,360,390,430,1280]){
  const config={viewport:{width,height:900},hasTouch:width<=430,reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'};
  const context=await browser.newContext(config),p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const oldContext=await browser.newContext(config),op=await oldContext.newPage();await op.route(u=>u.pathname.endsWith('/revisao-inteligente.js'),r=>r.fulfill({status:200,contentType:'application/javascript',body:old}));await open(op,base);
  await op.evaluate(id=>AGUReview.select(id),rows[0][0]);await op.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');assert.equal(await link(op).count(),0);await oldContext.close();
  await open(p,base);
  for(const [id,code,chapter,section,edition] of rows){
   await p.evaluate(id=>AGUReview.select(id),id);assert.equal(await link(p).count(),0);
   const before=await raw(p);await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');
   assert.equal(await link(p).count(),1);assert.equal(await link(p).getAttribute('href'),'livros-agu.html?livro='+chapter+'&secao='+section);assert.equal(await link(p).getAttribute('target'),'_blank');assert.equal(await raw(p),before);
  }
  // FECHA-015: navegação real de um cartão complementar por seção, em cada largura.
  const extra=rows.slice(9),seen=new Set();assert.equal(extra.length,27);
  assert.deepEqual(await p.evaluate(()=>[AGUReview.deck().flashcards,AGUReview.deckList().length,AGUAuthoredQuestions.count(),AGUReview.exactDeck('PEN-03').count,AGUReview.exactDeck('PEN-04').count]),[expected.cards,expected.decks,expected.questions,8,8]);
  for(const [id,code,chapter,section] of extra){
   if(seen.has(section))continue;seen.add(section);
   await p.evaluate(id=>AGUReview.select(id),id);await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');
   const before=await raw(p),popup=context.waitForEvent('page');if(width<=430)await link(p).tap();else await link(p).press('Enter');const r=await popup;
   await r.locator('#book[data-chapter-id="con-v1"]').waitFor({state:'visible'});assert.equal(new URL(r.url()).searchParams.get('secao'),section);assert.equal(await r.locator('#page').inputValue(),String(Number(section.slice(-2))));assert.equal(await r.evaluate(()=>window.opener===null),true);
   await r.close();await p.bringToFront();assert.equal(await raw(p),before);
  }
  assert.equal(seen.size,new Set(extra.map(r=>r[3])).size);
  await p.screenshot({path:path.join(OUT,'fecha015-verso-'+width+'.png')});
  fs.writeFileSync(path.join(OUT,'fecha015-links-'+width+'.json'),JSON.stringify({width,links:rows.length,complementary:extra.length,sections:[...seen],statePreserved:true},null,2)+'\n');
  for(const id of ['ri-con-01','ri-con-02']){await p.evaluate(id=>AGUReview.select(id),id);await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');assert.equal(await link(p).count(),0);}
  // Um cartão legado com o mesmo ID curricular não herda o vínculo.
  await p.evaluate(()=>AGUReview.select('aud02-2015-flc-008'));await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');assert.equal(await p.evaluate(()=>AGUReview.reviewInfo('aud02-2015-flc-008').code),'CON-24');assert.match(await p.locator('#agu-review-active .note').innerText(),/^(Direito Constitucional · Mandado de injunção|Tópico CON-24) · Flashcard autoral/);assert.equal(await link(p).count(),0);
  // Metadados alterados recusam o vínculo; nenhuma escrita.
  const original=await p.evaluate(()=>AGU_METHOD_BOOK_REFERENCES.chapters['con-v1'].edition);
  await p.evaluate(()=>{AGU_METHOD_BOOK_REFERENCES.chapters['con-v1'].edition='9.9.9'});await p.evaluate(id=>AGUReview.select(id),rows[0][0]);await p.getByRole('button',{name:'Mostrar resposta',exact:true}).press('Enter');assert.equal(await link(p).count(),0);
  await p.evaluate(v=>{AGU_METHOD_BOOK_REFERENCES.chapters['con-v1'].edition=v},original);
  await p.evaluate(()=>AGUReview.deckStart('CON-06'));assert.equal(await link(p).count(),0);await p.locator('#agu-deck-face').press('Space');
  const session=await p.evaluate(()=>AGUReview.deckSession()),id=session.order[session.index],row=rows.find(r=>r[0]===id);assert.ok(row);assert.equal(await link(p).count(),1);const state=await raw(p),attempts=await p.evaluate(()=>AGUReview.attemptsInfo().length);
  await accessibility(p,'verso',width);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const popupPromise=context.waitForEvent('page');if(width<=430)await link(p).tap();else await link(p).press('Enter');const reader=await popupPromise;
  await reader.locator('#book[data-chapter-id="con-v1"]').waitFor({state:'visible'});assert.equal(new URL(reader.url()).searchParams.get('secao'),row[3]);assert.equal(await reader.locator('#page').inputValue(),String(Number(row[3].slice(-2))));assert.equal(await reader.evaluate(()=>window.opener===null),true);
  assert.equal(await raw(p),state);await reader.close();await p.bringToFront();assert.deepEqual(await p.evaluate(()=>AGUReview.deckSession()),session);assert.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),attempts);
  assert.equal(await p.evaluate(()=>AGUReview.deckHide()),true);assert.equal(await link(p).count(),0);await p.locator('#agu-deck-face').press('Enter');assert.equal(await link(p).count(),1);assert.equal(await raw(p),state);
  await p.getByRole('button',{name:'Errei',exact:true}).press('Enter');assert.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),attempts+1);
  const saved=await p.evaluate(()=>AGUReview.deckSession()),savedRaw=await raw(p),bundle=await p.evaluate(()=>AGUBackup20.capture());assert.equal(bundle.items[KEY],savedRaw);
  const restored=await browser.newContext(config),rp=await restored.newPage();await open(rp,base);await rp.evaluate(b=>AGUBackup20.importMissing(b),bundle);await rp.reload();await rp.evaluate(()=>setView('review'));await rp.locator('#agu-deck-resume').press('Enter');assert.deepEqual(await rp.evaluate(()=>AGUReview.deckSession()),saved);assert.equal(await raw(rp),savedRaw);
  await rp.getByRole('button',{name:'← Anterior',exact:true}).press('Enter');assert.equal(await link(rp).count(),1);assert.equal(await rp.evaluate(()=>AGUReview.rate('facil',true)),false);assert.equal(await rp.evaluate(()=>AGUReview.attemptsInfo().length),attempts+1);await accessibility(rp,'retomada',width);
  assert.deepEqual(errors,[]);await restored.close();await context.close();console.log('AUD_UX_011_FC08_OK',width);console.log('FECHA015_CON_LINKS_OK',width,rows.length);
 }
}
main().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
