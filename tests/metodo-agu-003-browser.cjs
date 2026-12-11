/* Ensaio em contextos Chromium independentes; somente dados artificiais. */
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'artifacts-metodo-agu-003');
// MOBILE-002: restituição estrita do CSS imediatamente anterior, antes do contrato LIVROS-CON.
const pub010Css=fs.readFileSync(path.join(ROOT,'interface-agu.css'),'utf8');
const pub010Delta="\n/* PUB-010 — mesmo tratamento do título ampliado, restrito à sessão de flashcards. */\n@media(max-width:1100px){\n #main:has(.agu-deck-session)>.top>div{min-width:0;max-width:100%}\n #main:has(.agu-deck-session)>.top h1{max-width:100%;overflow-wrap:anywhere;color:var(--ui-ink);background-color:var(--ui-canvas)}\n}\n";
assert.equal(require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(pub010Css)+'\0').update(pub010Css).digest('hex'),'3c28d5def2310e374912e6eebbbdef51a055a3e6','CSS MOBILE PUB-010 exato');
assert.ok(pub010Css.endsWith(pub010Delta),'sufixo PUB-010 exato');
const pub009Css=pub010Css.slice(0,-pub010Delta.length);
const pub009Delta="\n/* PUB-009 — título do leitor: fundo explícito e quebra de palavras longas\n   quando necessário no texto ampliado, sem diminuir o tamanho da fonte. */\n@media(max-width:1100px){\n #agu-reader .top>div{min-width:0;max-width:100%}\n #agu-reader .top h1{max-width:100%;overflow-wrap:anywhere;color:var(--ui-ink);background-color:var(--ui-canvas)}\n}\n";
assert.equal(require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(pub009Css)+'\0').update(pub009Css).digest('hex'),'557c4a00c2de10eee4cddce888a25662f557cbd5','CSS MOBILE PUB-009 exato');
assert.ok(pub009Css.endsWith(pub009Delta),'sufixo PUB-009 exato');
const currentMobileCss=pub009Css.slice(0,-pub009Delta.length);
const pub006Delta="\n/* PUB-006 — a barra pode ocupar várias linhas a 200%; não cobrir o título\n   nem o texto legal na largura mobile. Manter todos os controles acessíveis. */\n@media(max-width:1100px){\n #agu-reader[data-mobile=text] .agu-mobile{position:relative;top:auto}\n}\n";
assert.equal(require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(currentMobileCss)+'\0').update(currentMobileCss).digest('hex'),'95790abacaf7fba5b9631b9f1a08fe557768af75','CSS MOBILE PUB-006 exato');
assert.ok(currentMobileCss.endsWith(pub006Delta),'sufixo PUB-006 exato');
const mobileCss=currentMobileCss.slice(0,-pub006Delta.length);
const mobileBlob=s=>require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const mobileDelta="\n/* UX-AGU-MOBILE-002 — MOB-01/02/03; apresentação somente, sem reordenar DOM. */\n#agu-reader[data-mobile] .agu-mobile,\n#agu-reader[data-mobile][data-immersive=true] .agu-mobile{flex-wrap:wrap}\n#agu-reader[data-mobile] .agu-mobile button,\n#agu-reader[data-mobile][data-immersive=true] .agu-mobile button{\n flex:1 0 auto;min-width:44px;max-width:100%;min-height:48px;\n white-space:normal;overflow-wrap:normal;word-break:normal;hyphens:none;\n font-size:1rem;line-height:1.35\n}\n/* MOB-01: listas e relacionados longos não podem ficar sob a barra sticky\n   quando ela ocupa mais de uma linha. Manter as ações no fluxo desses painéis. */\n@media(max-width:1100px){\n #agu-reader[data-mobile=index] .agu-mobile,\n #agu-reader[data-mobile=related] .agu-mobile{position:relative;top:auto}\n}\n/* MOB-03: superfície sólida para contraste verificável; pista visual em fluxo,\n   sem sobreposição. A faixa continua rolável e o foco original é preservado. */\n.main .secondary-nav{\n background-color:var(--ui-canvas);background-image:none;\n scrollbar-width:thin;scrollbar-color:var(--ui-accent) var(--ui-accent-soft);\n padding-bottom:12px;scroll-padding-inline:5px\n}\n@media(max-width:530px){\n .main .secondary-nav::before{\n  content:\"Deslize ↔\" / \"Deslize para ver outras abas\";\n  flex:0 0 auto;align-self:center;white-space:nowrap;\n  font-size:.75rem;font-weight:650;color:var(--ui-muted);padding-inline:3px\n }\n}\n.main .secondary-nav::-webkit-scrollbar{height:8px}\n.main .secondary-nav::-webkit-scrollbar-track{background:var(--ui-accent-soft);border-radius:8px}\n.main .secondary-nav::-webkit-scrollbar-thumb{background:var(--ui-accent);border-radius:8px}\n@media(max-width:1100px){\n /* Mesma sequência de leitura/foco, mesmas informações, menor espaço antes da pergunta. */\n .main .agu-deck-session:has(> .agu-deck-surface) .agu-deck-session-head{gap:5px}\n .main .agu-deck-session:has(> .agu-deck-surface) .agu-deck-session-head h2{margin:2px 0}\n .main .agu-deck-session:has(> .agu-deck-surface) .agu-deck-session-head>button{min-height:44px;padding:8px 12px}\n .main .agu-deck-session:has(> .agu-deck-surface)>p.agu-deck-stage{margin:6px 0 2px}\n .main .agu-deck-session:has(> .agu-deck-surface)>.agu-deck-progress{display:block;margin:3px 0 5px}\n .main .agu-deck-session:has(> .agu-deck-surface)>.agu-deck-study-state{margin:4px 0 6px;gap:4px}\n .main .agu-deck-session:has(> .agu-deck-surface)>.agu-deck-study-state>*{padding:3px 6px}\n .main .agu-deck-session:has(> .agu-deck-surface)>.agu-deck-meta{gap:2px 8px;line-height:1.4}\n .main .agu-deck-session:has(> .agu-deck-surface)>.agu-deck-surface{margin:9px 0}\n .main .agu-deck-session:has(> .agu-deck-surface) .agu-deck-front .question-title{margin:10px 0 14px}\n}\n";
const mobileMarker='/* UX-AGU-MOBILE-002 —';
assert.equal(mobileCss.split(mobileMarker).length,2,'delta MOBILE único');
assert.equal(mobileBlob(mobileCss),'82ea53f7af6af052fe1860ab4ee9617aabe5c4af','CSS MOBILE exato');
assert.ok(mobileCss.endsWith(mobileDelta),'sufixo MOBILE exato');
const restoredMobileCss=mobileCss.slice(0,-mobileDelta.length);
assert.equal(mobileBlob(restoredMobileCss),'029de5d4ba701bd1a98a413cdf75f7097d712fe5','CSS LIVROS-CON restituído byte a byte');
const css=restoredMobileCss,delta="\n/* LIVROS-CON — camada explícita do diálogo nativo acima da navegação fixa. */\n#agu-backup-preview:modal{z-index:110}\n";
assert.ok(css.endsWith(delta),'delta de camada do modal único e exato');
const cssPrior=css.slice(0,-delta.length);
assert.equal(require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(cssPrior)+'\0').update(cssPrior).digest('hex'),'bd9d3ac3981715d5f4fc7a7d76d17cbc9bb36881','CSS anterior restituído byte a byte');
const KEY='agu_livros_reader_v1',DISPLAY='agu_livros_display_v1',REVIEW='agu_quiz_revisao_inteligente_v1',MAP='agu_quiz_mapeamento_questoes_v1',at='2026-11-20T12:00:00.000Z';
const review=JSON.stringify({schema:'agu-review-v1',cards:{'ri-adm-01':{seen:3,stage:2,due:'2099-05-01',errors:1,ease:'lembrei'}},attempts:[],created:at});
const oldRecord=()=>({page:7,done:[1],sectionId:'secao-historica',methodEdition:'0.1',updated:at,preferences:{size:22,height:1.9},activities:{'adm-53-caso':{draft:'Rascunho da edição antiga',edition:'0.1',performedAt:at}},readingEditions:{'0.1':{page:1,done:[0],nota:'snapshot anterior'}},campoFuturo:{texto:'conservar'}});
const server=process.env.AGU_TEST_URL?null:http.createServer((req,res)=>{
 const file=path.resolve(ROOT,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')));
 if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end()}
 fs.readFile(file,(err,b)=>{const type=file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.json')?'application/json':file.endsWith('.svg')?'image/svg+xml':'application/javascript';res.writeHead(err?404:200,{'content-type':type,'cache-control':'no-store'});res.end(err?'missing':b)});
});
const payload=b=>({name:'AGU_Backup_FIXTURE.json',mimeType:'application/json',buffer:Buffer.from(typeof b==='string'?b:JSON.stringify(b))});
async function main(){
 fs.mkdirSync(OUT,{recursive:true});if(server)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=process.env.AGU_TEST_URL||'http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined}),results=[];
 try{
  for(const width of [320,390,768,1280]){
   const contexts=[],errors=[],scans=[];
   async function pageAt(url){const context=await browser.newContext({viewport:{width,height:850},reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});contexts.push(context);const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto(new URL(url,base).href);return p}
   async function scan(p,label){
    const dim=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(dim.scroll<=dim.width+1,label+' overflow');
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const report=await p.evaluate(async()=>{const x=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:x.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),incomplete:x.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))}});
    assert.deepEqual(report.violations,[],label);
    try{await require('./livros-axe-recheck.cjs').resolveIncomplete(p,report,width+' '+label);}
    catch(e){const stem='axe-failure-'+width+'-'+label.replace(/[^a-z0-9]+/gi,'-');fs.writeFileSync(path.join(OUT,stem+'.json'),JSON.stringify({width,label,dim,...report},null,2)+'\n');await p.screenshot({path:path.join(OUT,stem+'.png')});throw e}
    scans.push({label,dim,...report});
   }
   const source=await pageAt('livros-agu.html');
   const sourceBooks={'adm-53':{page:2,done:[0],updated:at,methodEdition:'1.0',sectionId:'adm-53-s03',campoFuturo:{texto:'não perder'}},'capitulo-futuro':{page:5,done:[0],methodEdition:'9.0',extra:'fora do catálogo'}};
   await source.evaluate(([key,books,rkey,r])=>{localStorage.setItem(key,JSON.stringify(books));localStorage.setItem(rkey,r)},[KEY,sourceBooks,REVIEW,review]);
   await source.goto(new URL('livros-agu.html?livro=adm-53',base).href);await source.locator('#method-tabs').waitFor();assert.equal(await source.locator('#page').inputValue(),'2');
   await source.getByRole('button',{name:'Aplicar',exact:true}).click();const draft='Hipótese artificial <img src=x onerror="window.fixtureExecuted=true">';await source.locator('textarea[id^="draft-"]').fill(draft);await source.getByRole('button',{name:'Guardar rascunho',exact:true}).click();await source.getByRole('button',{name:'Registrar atividade realizada',exact:true}).click();
   await source.getByRole('button',{name:'Estudar',exact:true}).click();await source.getByText('Ajustar a leitura',{exact:true}).click();await source.locator('#reading-size').press('Home');for(let i=0;i<6;i++)await source.locator('#reading-size').press('ArrowRight');await source.locator('#page').selectOption('4');await source.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const sourceRaw=await source.evaluate(k=>localStorage.getItem(k),KEY);
   await source.getByRole('link',{name:'Backup do percurso',exact:true}).click();await source.locator('#agu-s20-backup-title').waitFor();assert.match(source.url(),/abrir=backup/);assert.match(await source.getByRole('link',{name:'Retomar o Método AGU'}).getAttribute('href'),/livro=adm-53/);await scan(source,'backup no percurso');
   const downloadPromise=source.waitForEvent('download');await source.getByRole('button',{name:'Exportar cópia completa',exact:true}).click();const download=await downloadPromise,file=fs.readFileSync(await download.path()),bundle=JSON.parse(file);
   assert.equal(bundle.items[KEY],sourceRaw);assert.equal(bundle.items[REVIEW],review);assert.equal(bundle.version,1);assert.deepEqual(bundle.bookDisplay,{size:24,height:1.85});assert.equal(await source.evaluate(()=>window.fixtureExecuted),undefined);
   // Perfil novo: mesma cópia, sem estado de livros; leitura retoma sem nova avaliação.
   const fresh=await pageAt('?abrir=backup&retorno=metodo&livro=adm-53');await fresh.evaluate(([k,r])=>localStorage.setItem(k,r),[REVIEW,review]);
   await fresh.locator('#agu-s20-backup-file').setInputFiles(payload(file.toString()));await fresh.getByRole('dialog',{name:'Conferir restauração'}).waitFor();await scan(fresh,'prévia em perfil novo');assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),KEY),null);
   assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),DISPLAY),null);
   await fresh.keyboard.press('Escape');await fresh.waitForFunction(()=>!document.getElementById('agu-backup-preview'));assert.equal(await fresh.evaluate(()=>document.activeElement.id),'agu-s20-restore');assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),KEY),null);
   await fresh.locator('#agu-s20-backup-file').setInputFiles(payload(file.toString()));await fresh.getByRole('button',{name:'Confirmar restauração',exact:true}).click();await fresh.waitForFunction(()=>!document.getElementById('agu-backup-preview'));assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),KEY),sourceRaw);assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),REVIEW),review);assert.equal(await fresh.evaluate(()=>document.activeElement.id),'agu-backup-status');
   await fresh.getByRole('link',{name:'Retomar o Método AGU'}).click();await fresh.locator('#method-tabs').waitFor();assert.equal(await fresh.locator('#page').inputValue(),'4');assert.equal(await fresh.locator('#done-counter').innerText(),'1/20');assert.equal(await fresh.locator('#reading-size').inputValue(),'24');assert.equal(await fresh.locator('#reading-height').inputValue(),'1.85');
   assert.deepEqual(await fresh.evaluate(k=>JSON.parse(localStorage.getItem(k)),DISPLAY),bundle.bookDisplay);
   await fresh.getByRole('button',{name:'Aplicar',exact:true}).click();assert.equal(await fresh.locator('textarea[id^="draft-"]').inputValue(),draft);assert.match(await fresh.locator('.method-result').innerText(),/Atividade registrada/);assert.equal(await fresh.evaluate(()=>window.fixtureExecuted),undefined);await scan(fresh,'rascunho restaurado como texto');
   const restored=JSON.parse(await fresh.evaluate(k=>localStorage.getItem(k),KEY));assert.deepEqual(restored['adm-53'].campoFuturo,sourceBooks['adm-53'].campoFuturo);assert.equal(restored['adm-53'].mastery,undefined);assert.equal(await fresh.evaluate(k=>localStorage.getItem(k),REVIEW),review);
   // Conflito: registro local de outra edição é mantido; só capítulo ausente entra.
   const merge=await pageAt('?abrir=backup&retorno=metodo&livro=adm-53'),old=oldRecord(),local={'adm-53':old,'adm-54':{page:1,done:[],campoDesconhecido:'conservar'}};
   await merge.evaluate(([k,value,rkey,r])=>{localStorage.setItem(k,JSON.stringify(value));localStorage.setItem(rkey,r)},[KEY,local,REVIEW,review]);const beforeMerge=await merge.evaluate(k=>localStorage.getItem(k),KEY);
   const ownDisplay=JSON.stringify({size:19,height:1.6});await merge.evaluate(([k,v])=>localStorage.setItem(k,v),[DISPLAY,ownDisplay]);
   await merge.locator('#agu-s20-backup-file').setInputFiles(payload(file.toString()));await merge.getByRole('dialog').waitFor();assert.equal(await merge.locator('#agu-backup-merge-books').isChecked(),false);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),KEY),beforeMerge);
   await merge.locator('#agu-backup-merge-books').focus();await merge.keyboard.press('Space');assert.equal(await merge.locator('#agu-backup-merge-books').isChecked(),true);assert.match(await merge.getByRole('dialog').innerText(),/registro atual preservado/);assert.match(await merge.getByRole('dialog').innerText(),/fora do catálogo/);await scan(merge,'prévia com conflito e capítulo desconhecido');
   await merge.getByRole('button',{name:'Confirmar restauração',exact:true}).click();await merge.waitForFunction(()=>!document.getElementById('agu-backup-preview'));const afterMerge=JSON.parse(await merge.evaluate(k=>localStorage.getItem(k),KEY));assert.deepEqual(afterMerge['adm-53'],old);assert.deepEqual(afterMerge['adm-54'],local['adm-54']);assert.deepEqual(afterMerge['capitulo-futuro'],sourceBooks['capitulo-futuro']);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),DISPLAY),ownDisplay);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),REVIEW),review);
   await merge.getByRole('link',{name:'Retomar o Método AGU'}).click();await merge.locator('#method-tabs').waitFor();assert.equal(await merge.locator('#page').inputValue(),'0');assert.equal(await merge.locator('#done-counter').innerText(),'0/20');assert.match(await merge.locator('#method-status').innerText(),/outra edição/);
   await merge.getByRole('button',{name:'Aplicar',exact:true}).click();assert.equal(await merge.locator('textarea[id^="draft-"]').inputValue(),'');await merge.locator('textarea[id^="draft-"]').fill('Nova hipótese artificial');await merge.getByRole('button',{name:'Guardar rascunho',exact:true}).click();const archived=JSON.parse(await merge.evaluate(k=>localStorage.getItem(k),KEY))['adm-53'];assert.equal(archived.readingEditions['0.1'].nota,'snapshot anterior');assert.equal(archived.readingEditions['0.1#2'].activities['adm-53-caso'].draft,old.activities['adm-53-caso'].draft);assert.equal(archived.activities['adm-53-caso'].draft,'Nova hipótese artificial');assert.equal(archived.activities['adm-53-caso'].performedAt,undefined);await scan(merge,'edição atual sem resposta antiga');
   // Quota injetada: categoria nova é revertida antes de qualquer substituição do percurso.
   await merge.getByRole('link',{name:'Backup do percurso',exact:true}).click();const quotaRaw=await merge.evaluate(k=>localStorage.getItem(k),KEY);
   const invalidAlert=merge.waitForEvent('dialog');await merge.locator('#agu-s20-backup-file').setInputFiles({name:'UTF8_INVALIDO_FIXTURE.json',mimeType:'application/json',buffer:Buffer.from([0x7b,0x22,0xc3,0x28,0x22,0x7d])});assert.match((await invalidAlert).message(),/Backup rejeitado/);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),KEY),quotaRaw);assert.equal(await merge.locator('#agu-backup-preview').count(),0);
   const capped=JSON.stringify(Object.fromEntries(Array.from({length:2000},(_,i)=>['limite-fixture-'+i,{}])));await merge.evaluate(([k,v])=>localStorage.setItem(k,v),[KEY,capped]);
   await merge.locator('#agu-s20-backup-file').setInputFiles(payload({...bundle,items:{[KEY]:JSON.stringify({'capitulo-adicional':{}})}}));await merge.locator('#agu-backup-merge-books').check();await merge.getByRole('alert').filter({hasText:'Percurso combinado'}).waitFor();assert.equal(await merge.getByRole('button',{name:'Confirmar restauração',exact:true}).isDisabled(),true);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),KEY),capped);await scan(merge,'limite do conjunto rejeitado antes da escrita');
   await merge.keyboard.press('Escape');await merge.waitForFunction(()=>!document.getElementById('agu-backup-preview'));await merge.evaluate(([k,v])=>localStorage.setItem(k,v),[KEY,quotaRaw]);
   await merge.evaluate(k=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('Quota artificial','QuotaExceededError');return set.call(this,key,value)}},KEY);
   const quotaBundle={...bundle,items:{[MAP]:JSON.stringify({'questao-fixture':'ADM-53'}),[KEY]:JSON.stringify({'capitulo-extra':{page:0,done:[]}})}};
   await merge.locator('#agu-s20-backup-file').setInputFiles(payload(quotaBundle));await merge.locator('#agu-backup-merge-books').check();await merge.getByRole('button',{name:'Confirmar restauração',exact:true}).click();await merge.getByRole('alert').filter({hasText:'revertida'}).waitFor();assert.equal(await merge.evaluate(k=>localStorage.getItem(k),KEY),quotaRaw);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),MAP),null);assert.equal(await merge.evaluate(k=>localStorage.getItem(k),REVIEW),review);const modalEvidence=await merge.evaluate(async()=>{
    const d=document.getElementById('agu-backup-preview'),button=[...d.querySelectorAll('button')].find(b=>b.textContent==='Confirmar restauração'),nav=document.querySelector('.side'),active=document.activeElement;
    const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const geometry=()=>{const r=button.getBoundingClientRect(),dr=d.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,p=document.elementFromPoint(x,y);
     const inner={left:dr.left+d.clientLeft,top:dr.top+d.clientTop,right:dr.left+d.clientLeft+d.clientWidth,bottom:dr.top+d.clientTop+d.clientHeight};
     const visibleCenter=x>=Math.max(0,inner.left)&&x<Math.min(innerWidth,inner.right)&&y>=Math.max(0,inner.top)&&y<Math.min(innerHeight,inner.bottom);
     return {rect:r.toJSON(),dialogRect:dr.toJSON(),inner,viewport:{width:innerWidth,height:innerHeight},visibleCenter,hit:button.contains(p),hitElement:p?.tagName,hitId:p?.id,hitClass:typeof p?.className==='string'?p.className:'',scrollTop:d.scrollTop,scrollLeft:d.scrollLeft,focus:document.activeElement?.getAttribute('role')};};
    const before=geometry(),saved=[d.scrollLeft,d.scrollTop];
    let after;
    try{button.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});await wait();after=geometry();}
    finally{d.scrollLeft=saved[0];d.scrollTop=saved[1];await wait();}
    return {modal:d.matches(':modal'),dialogZ:getComputedStyle(d).zIndex,navZ:getComputedStyle(nav).zIndex,navPosition:getComputedStyle(nav).position,
     text:button.textContent,enabled:!button.disabled,before,after,restored:geometry(),focusPreserved:document.activeElement===active,focus:document.activeElement?.getAttribute('role'),
     colors:{fg:getComputedStyle(button).color,bg:getComputedStyle(button).backgroundColor}};
   });
   console.log('LIVROS_BACKUP_MODAL_LAYER',JSON.stringify({width,...modalEvidence}));
   try{
    assert.equal(modalEvidence.modal,true,'modal nativo');
    assert.equal(modalEvidence.enabled,true,'botão habilitado');
    assert.equal(modalEvidence.focus,'alert','foco preservado na mensagem de erro');
    assert.equal(modalEvidence.focusPreserved,true,'rolagem não altera foco');
    if(modalEvidence.before.visibleCenter)assert.equal(modalEvidence.before.hit,true,'botão originalmente visível não pode estar sobreposto');
    assert.ok(modalEvidence.after.visibleCenter&&modalEvidence.after.hit,'botão alcançável na região visível por rolagem natural');
    assert.equal(modalEvidence.restored.scrollTop,modalEvidence.before.scrollTop,'posição original de rolagem vertical restituída');
    assert.equal(modalEvidence.restored.scrollLeft,modalEvidence.before.scrollLeft,'posição original de rolagem horizontal restituída');
    assert.equal(modalEvidence.dialogZ,'110','camada explícita do diálogo');
    if(modalEvidence.navPosition==='fixed')assert.ok(Number(modalEvidence.dialogZ)>Number(modalEvidence.navZ),'camada acima da navegação fixa');
   }catch(e){fs.writeFileSync(path.join(OUT,'modal-layer-failure-'+width+'.json'),JSON.stringify(modalEvidence,null,2)+'\n');await merge.screenshot({path:path.join(OUT,'modal-layer-failure-'+width+'.png')});throw e}
   await scan(merge,'quota com dados preservados');
   if(width===390){
    const selector='#agu-backup-preview > .btnrow > .secondary[type="button"]:nth-child(2)';
    assert.equal(await merge.locator(selector).count(),1);
    const evidence={violations:[],incomplete:[]};
    await require('./livros-axe-recheck.cjs').resolveIncomplete(merge,evidence,'390 quota passe explícito do botão',{explicitTargets:[{id:'color-contrast',target:[selector]}]});
    scans[scans.length-1].buttonRuleEvidence=evidence;
   }
   await merge.screenshot({path:path.join(OUT,'backup-'+width+'.png')});assert.deepEqual(errors,[]);results.push({width,scans,legacyReviewPreserved:true,roundtrip:true,explicitMerge:true,editionHistoryPreserved:true,combinedLimitsRejected:true,quotaSynthetic:true,physicalAndroid:false});
   for(const c of contexts)await c.close();
  }
  fs.writeFileSync(path.join(OUT,'resultado.json'),JSON.stringify(results,null,2)+'\n');console.log('METODO_AGU_003_CHROMIUM_OK',JSON.stringify({widths:results.map(x=>x.width),scans:results.flatMap(x=>x.scans).length,contexts:12,physicalAndroid:false}));
 }finally{await browser.close();if(server)server.close()}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1;if(server)server.close()});
