'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),u=require('./aud-ux-browser-utils.cjs'),preview=require('./acervo002-preview.cjs');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'artifacts-acervo002'),CORE='agu_quiz_mvp1_2026',SRS='agu_quiz_revisao_inteligente_v1',READER='agu_leitor_juridico_s13_v1',z={AGU_AUTHORED_BACKLOG:[]};z.window=z;vm.runInNewContext(fs.readFileSync(path.join(ROOT,'dados/questoes-autorais-acervo002-pen03.js'),'utf8'),z);const questions=z.AGU_AUTHORED_BACKLOG;
let browser,server,projected;const results=[],started=Date.now();
const record=(p,key=CORE)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function resources(p){await p.evaluate(()=>setView('curriculum'));await p.locator('#agu-curricular-discipline').selectOption('PEN');await p.locator('#agu-curricular-topic').selectOption('PEN-03')}
async function answer(p,choice,touch=false){const b=p.getByRole('button',{name:choice?'Errado':'Certo',exact:true});if(touch)await b.tap();else await b.press('Space');await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter')}
async function zoomScan(p){
 if(!await p.evaluate(()=>typeof axe!=='undefined'))await p.addScriptTag({content:require('axe-core').source});
 const report=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)}))}});A.deepEqual(report.violations,[]);report.rechecks=[];
 for(const rule of report.incomplete)for(const target of rule.targets){
  A.equal(target.length,1);const loc=p.locator(target[0]);A.equal(await loc.count(),1);await loc.scrollIntoViewIfNeeded();
  const rerun=await p.evaluate(async({id,target})=>{const r=await axe.run(document,{runOnly:{type:'rule',values:[id]}}),hits=k=>r[k].flatMap(x=>x.nodes.filter(n=>JSON.stringify(n.target)===JSON.stringify(target))).length;return {failed:hits('violations'),incomplete:hits('incomplete'),passed:hits('passes')}},{id:rule.id,target});
  if(rerun.passed&&!rerun.failed&&!rerun.incomplete){report.rechecks.push({id:rule.id,target,...rerun});continue}
  // Falhas e regras distintas permanecem impeditivas. Para folhas de texto com
  // cores opacas, a medição sRGB e a visibilidade resolvem o contraste inconclusivo.
  A.equal(rule.id,'color-contrast');A.equal(rerun.failed,0);
  const check=await loc.evaluate(el=>{
   const rgb=s=>{const m=s.match(/^rgba?\(([^)]+)\)$/);if(!m)return null;const a=m[1].split(',').map(Number);return a.length===3?[...a,1]:a},style=getComputedStyle(el),fg=rgb(style.color);let bg=null,plain=true;const ancestry=[];
   for(let n=el;n;n=n.parentElement){const s=getComputedStyle(n),v=rgb(s.backgroundColor);ancestry.push({tag:n.tagName,bg:s.backgroundColor,image:s.backgroundImage,opacity:s.opacity});if(Number(s.opacity)!==1||s.backgroundImage!=='none'||s.mixBlendMode!=='normal')plain=false;if(!bg&&v&&v[3]===1)bg=v}
   const L=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[0.2126,0.7152,0.0722][i],0),ratio=fg&&bg?(Math.max(L(fg),L(bg))+0.05)/(Math.min(L(fg),L(bg))+0.05):0;
   const range=document.createRange();range.selectNodeContents(el);const rects=[...range.getClientRects()].map(r=>({x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom})),visible=rects.length>0&&rects.every(r=>r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(()=>{const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===el||el.contains(hit)})());
   return {text:el.textContent,leaf:el.children.length===0,fg,bg,plain,ratio,visible,rects,ancestry};
  });
  fs.writeFileSync(path.join(OUT,'zoom-contrast-diagnostic.json'),JSON.stringify({target,...check},null,2));await p.screenshot({path:path.join(OUT,'pen03-zoom200.png'),fullPage:true});
  A.equal(check.leaf,true);A.ok(check.text.trim().length>0);A.equal(check.plain,true);A.equal(check.fg?.[3],1);A.equal(check.bg?.[3],1);A.equal(check.visible,true,'visibilidade a 200%: '+JSON.stringify({target,...check}));A.ok(check.ratio>=4.5,'contraste medido insuficiente '+JSON.stringify(check));report.rechecks.push({id:rule.id,target,method:'WCAG 1.4.3, luminância sRGB calculada com estilos computados; sem arredondar o limiar',...check});
 }
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow a 200%');return report;
}
(async()=>{
 fs.mkdirSync(OUT,{recursive:true});projected=preview();server=await u.server(projected.root);browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 for(const width of [320,360,390,430,1280]){
  const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<500,reducedMotion:'reduce',acceptDownloads:true,timezoneId:'America/Sao_Paulo'}),p=await ctx.newPage(),errors=[],scans={};p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.clock.setFixedTime(new Date('2026-12-01T15:00:00-03:00'));await p.goto(server.base);
  A.deepEqual(await p.evaluate(()=>[AGUAuthoredQuestions.count(),AGUReview.deck().flashcards,AGUReview.deckList().length]),[72,74,18]);
  // Histórico sintético criado com ações reais do produto; não usa dados pessoais.
  A.equal(await p.evaluate(()=>AGUAuthoredQuestions.open('bkl-adm26-01')),true);await answer(p,1,width<500);const priorCore=await record(p);
  await p.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil')});const priorReview=await record(p,SRS);
  await resources(p);A.match(await p.locator('#agu-curricular-resources').innerText(),/Flashcards · 8/);A.match(await p.locator('#agu-curricular-resources').innerText(),/Questões autorais · 12/);scans.resources=await u.scan(p);
  const checked=width===390?questions:[questions[0]];
  for(const q of checked){
   const n=(await record(p)).answers.length;await resources(p);await p.getByRole('button',{name:q.title,exact:true}).press('Enter');await p.getByText(q.stem,{exact:true}).waitFor();A.equal(await p.getByText(q.why,{exact:true}).count(),0,'sem gabarito antes da tentativa');A.equal((await record(p)).answers.length,n);await answer(p,q.right,width<500);A.equal((await record(p)).answers.at(-1).question,q.id);A.equal((await record(p)).answers.at(-1).curricular_id,'PEN-03');A.equal((await record(p)).answers.at(-1).correct,true);A.equal(await p.getByRole('link',{name:'Conferir texto da norma',exact:true}).getAttribute('href'),q.source.url);
  }
  const core=await record(p);A.deepEqual(core.answers.slice(0,priorCore.answers.length),priorCore.answers);A.deepEqual(core.topic['ADM/Poderes administrativos'],priorCore.topic['ADM/Poderes administrativos']);A.deepEqual(await record(p,SRS),priorReview);scans.feedback=await u.scan(p);
  await p.getByRole('button',{name:'Revisar cartões de PEN-03',exact:true}).press('Enter');A.deepEqual(await record(p,SRS),priorReview);await p.getByRole('button',{name:'Iniciar nova seleção (8)',exact:true}).press('Space');A.equal((await record(p,SRS)).librarySession.code,'PEN-03');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);
  await p.getByText('Para meu caderno · flashcard',{exact:true}).press('Enter');await p.locator('#agu-deck-notebook-input').fill('Registro sintético: distinguir os requisitos dos arts. 24 e 25 do CP.');await p.getByRole('button',{name:'Guardar para meu caderno',exact:true}).press('Enter');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);A.ok(JSON.stringify(await record(p,READER)).includes('acv001-pen03-f001'));
  await p.locator('#agu-deck-face').press('Space');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);await p.getByRole('button',{name:'Ocultar resposta',exact:true}).press('Enter');A.equal((await record(p,SRS)).attempts.length,priorReview.attempts.length);await p.locator('#agu-deck-face').press('Enter');scans.back=await u.scan(p);await p.locator('.agu-deck-session').screenshot({path:path.join(OUT,'pen03-'+width+'.png')});
  if(width<500)await p.locator('#agu-deck-rating-errei').tap();else await p.locator('#agu-deck-rating-errei').press('Enter');let srs=await record(p,SRS);A.equal(srs.cards['acv001-pen03-f001'].due,'2026-12-02');A.equal(srs.cards['acv001-pen03-f001'].seen,1);A.equal(srs.librarySession.index,1);
  await p.getByRole('button',{name:'Pausar e voltar',exact:true}).press('Enter');await p.reload();await p.evaluate(()=>setView('review'));await p.getByRole('button',{name:'Retomar sessão',exact:true}).press('Enter');A.equal((await record(p,SRS)).librarySession.index,1);await p.locator('#agu-deck-face').press('Enter');await p.locator('#agu-deck-rating-lembrei').press('Space');srs=await record(p,SRS);A.equal(srs.cards['acv001-pen03-f002'].due,'2026-12-08');A.equal(srs.cards['acv001-pen03-f002'].seen,1);A.deepEqual(srs.cards['ri-con-01'],priorReview.cards['ri-con-01']);A.deepEqual(srs.attempts.slice(0,priorReview.attempts.length),priorReview.attempts);
  A.deepEqual((await record(p)).answers,core.answers);A.equal(await p.evaluate(s=>AGUReview.validateBackupObject({schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:s}).length,srs),srs.attempts.length);
  await resources(p);const raw=await p.evaluate(()=>JSON.stringify(localStorage));A.equal(await p.evaluate(()=>AGUCurriculum.cards(true,'PEN-0')),false);A.equal(await p.evaluate(()=>JSON.stringify(localStorage)),raw);
  A.equal(await p.evaluate(()=>AGUReview.searchCards().filter(c=>/acv001-pen03-f00[9]|acv001-pen03-f010/.test(c.id)).length),0);
  if(width===1280){await p.evaluate(()=>{document.documentElement.style.zoom='2'});scans.zoom200=await zoomScan(p);await p.screenshot({path:path.join(OUT,'pen03-zoom200.png'),fullPage:true})}
  A.deepEqual(errors,[]);results.push({width,questionsChecked:checked.length,noAnswerBeforeAttempt:true,oldHistoryPreserved:true,voluntaryReview:true,hideWithoutGrading:true,notebookSynthetic:true,reloadResume:true,intervalsDays:[1,7],backupValidated:true,scans});await ctx.close();
 }
 console.log('ACERVO002_BROWSER_OK',JSON.stringify({widths:results.map(x=>x.width),seconds:(Date.now()-started)/1000,questionAttempts:results.reduce((n,x)=>n+x.questionsChecked,0)}));
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'jornada.json'),JSON.stringify({browser:browser?.version(),seconds:(Date.now()-started)/1000,results},null,2));await browser?.close();server?.close();projected?.cleanup()});
