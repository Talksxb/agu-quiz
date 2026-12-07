'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),P=require('node:path'),{chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs'),{rows,file}=require('./adm-spr01-validacao.cjs');
const ROOT=P.resolve(__dirname,'..'),core='agu_quiz_mvp1_2026',srs='agu_quiz_revisao_inteligente_v1',ids=rows.map(q=>q.id),stored=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
const readState=async p=>JSON.parse(await stored(p,core));
async function submit(p,label){await p.getByRole('button',{name:label,exact:true}).press('Space');await p.getByRole('button',{name:'Conferir resposta',exact:true}).press('Enter');await p.locator('.feedback').waitFor();}
(async()=>{
 const url=process.env.AGU_ADM_URL;
 if(url){
  A.equal(url,'https://talksxb.github.io/agu-quiz/');
  const sha=x=>C.createHash('sha256').update(x).digest('hex');
  for(const p of ['index.html',file]){const r=await fetch(new URL(p+'?adm_spr_verify='+Date.now(),url),{cache:'no-store',signal:AbortSignal.timeout(30000)});A.equal(r.status,200);A.equal(sha(Buffer.from(await r.arrayBuffer())),sha(fs.readFileSync(P.join(ROOT,p))));}
 }
 const server=url?{base:url,close(){}}:await u.server(ROOT), browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const baseline=await browser.newPage();
  await baseline.route('**/'+file,r=>r.fulfill({status:200,contentType:'text/javascript',body:''}));
  await baseline.goto(server.base);const before=await baseline.evaluate(()=>Array.from(Q));await baseline.close();
  A.ok(before.every(q=>!ids.includes(q.id)));
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:900},hasTouch:width<500});const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(server.base);
   const current=await page.evaluate(()=>Array.from(Q));A.deepEqual(current.filter(q=>!ids.includes(q.id)),before);A.deepEqual(current.filter(q=>ids.includes(q.id)),rows);
   A.equal(new Set(current.map(q=>q.id)).size,before.length+12);
   await page.evaluate(()=>{setView('review');AGUReview.deckStart('CON-02');AGUReview.reveal();AGUReview.rate('facil')});const oldSrs=await stored(page,srs);
   A.equal(await page.evaluate(()=>AGUAuthoredQuestions.open('bkl-adm26-01')),true);await submit(page,'Errado');const prior=await readState(page);
   await page.evaluate(()=>setView('quiz'));await page.locator('#praticar-disc').selectOption('ADM');await page.locator('#praticar-format').selectOption('ce');await page.locator('#qtopic').selectOption('ADM/Organização administrativa');await page.locator('.option').first().waitFor();
   for(const q of width===390?rows:[rows[0],rows.at(-1)]){
    await page.evaluate(()=>setView('curriculum'));await page.locator('#agu-curricular-discipline').selectOption('ADM');await page.locator('#agu-curricular-topic').selectOption(q.curricularIds[0]);
    await page.getByRole('button',{name:q.title,exact:true}).press('Enter');await page.getByText(q.stem,{exact:true}).waitFor();
    A.equal(await page.locator('.feedback').count(),0);await submit(page,q.opts[q.right]);await page.getByText(q.why,{exact:false}).first().waitFor();
    const s=await readState(page);A.equal(s.answers.at(-1).question,q.id);A.equal(s.answers.at(-1).correct,true);A.equal(s.answers.at(-1).curricular_id,q.curricularIds[0]);
    A.ok(await page.locator('.feedback a').evaluateAll((as,url)=>as.some(a=>a.getAttribute('href')===url),q.source.url));
    A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   }
   let end=await readState(page);A.deepEqual(end.answers.slice(0,prior.answers.length),prior.answers);A.equal(await stored(page,srs),oldSrs);
   await page.reload();A.deepEqual((await readState(page)).answers,end.answers);A.equal(await stored(page,srs),oldSrs);A.deepEqual(errors,[]);
   console.log('ADM_SPR01_BROWSER_OK',width);await page.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
