'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const fixture=require('./fixtures/ux-correcao01-projection.json');
const project=require('./ux-correcao02-historico.cjs');
const root=path.resolve(__dirname,'..'),live=process.env.AGU_UX_CORRECAO_URL,id='AUT240-ADM-001';
const topic='ADM/Processo administrativo',source='https://www.planalto.gov.br/ccivil_03/leis/l9784.htm';
const capture=process.env.AGU_UX_CORRECAO_SCREENSHOTS;
const sha=b=>C.createHash('sha256').update(b).digest('hex');
const state=p=>p.evaluate(()=>({
 bank:Q.length, official:AGUCurrentQuestions.items, cards:AGUReview.searchCards(),
 data:JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers||[],
 review:localStorage.getItem('agu_quiz_revisao_inteligente_v1')
}));
(async()=>{
 const current=fs.readFileSync(path.join(root,'index.html'));
 A.equal(sha(project(current.toString('utf8'),'index.html')),fixture.after);
 const srv=live?{base:live,close(){}}:await u.server(root);
 if(live){
  A.equal(live,'https://talksxb.github.io/agu-quiz/');
  const r=await fetch(new URL('index.html?ux_correcao01='+sha(current).slice(0,20),live),{cache:'no-store',signal:AbortSignal.timeout(12000)});
  A.equal(r.status,200);const remote=await r.text();
  A.equal(sha(remote),sha(current));
  A.equal(sha(project(remote,'index.html')),fixture.after);
  console.log('UX_CORRECAO01_PAGES_BYTES_OK');
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  for(const width of [320,390,430,1280]){
   const p=await b.newPage({viewport:{width,height:width===320?568:820},isMobile:width<=430,hasTouch:width<=430});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const url=new URL('index.html',srv.base);url.search=new URLSearchParams({abrir:'praticar',tema:topic,questao:id});
   await p.goto(url.href);
   A.equal(await p.locator('#qtopic').inputValue(),topic);
   A.equal(await p.evaluate(()=>current?.id),id);
   await p.evaluate(()=>AGUReview.deckStart('CON-06'));
   A.equal(await p.evaluate(()=>AGUAuthoredQuestions.open('AUT240-ADM-002')),true);
   await p.locator('.option').nth(1).click();
   await p.getByRole('button',{name:'Conferir resposta'}).click();
   A.equal(await p.getByText('Veja o que mudaria no caso',{exact:true}).count(),0);
   A.ok(await p.locator('.feedback p').first().isVisible());
   const before=await state(p);A.equal(before.data.at(-1).question,'AUT240-ADM-002');
   await p.goto(url.href);
   A.equal(await p.locator('.feedback').count(),0);
   A.equal(await p.getByText('Veja o que mudaria no caso',{exact:true}).count(),0);
   const choice=width===1280?3:2;
   if(width<500)await p.locator('.option').nth(choice).tap();else await p.locator('.option').nth(choice).press('Space');
   A.equal(await p.locator('.feedback').count(),0);
   await p.getByRole('button',{name:'Conferir resposta'}).press('Enter');
   const focus=p.locator('#praticar-fato-decisivo');
   A.ok(await focus.isVisible());
   A.equal(await focus.evaluate(e=>document.activeElement===e),true);
   A.match(await focus.innerText(),choice===3?/Você acertou.*D\./:/Resposta incorreta.*D\./);
   const fact=p.getByText('Fato decisivo:',{exact:true});
   A.ok(await fact.isVisible());
   A.ok(await p.getByText('Por que '+(choice===3?'A':'C')+' não funciona:',{exact:true}).isVisible());
   const at=await fact.evaluate(e=>{
    const rect=e.closest('p').getBoundingClientRect();
    const label=e.getBoundingClientRect();
    const docks=[...document.querySelectorAll('nav,[role="navigation"]')].filter(el=>{
     const r=el.getBoundingClientRect();return getComputedStyle(el).position==='fixed'&&r.top>0&&r.top<innerHeight&&!!r.width;
    });
    const bottom=Math.min(innerHeight,...docks.map(el=>el.getBoundingClientRect().top));
    const point=document.elementFromPoint(label.left+4,label.top+label.height/2);
    return {top:rect.top,bottom:rect.bottom,usable:bottom,vis:e.contains(point)};
   });
   A.ok(at.top>=0&&at.bottom<=at.usable&&at.vis,JSON.stringify(at));
   if(width===390&&capture)await p.screenshot({path:path.join(capture,'correcao-390.png')});
   const hidden=p.locator('.feedback details').first();
   A.equal(await hidden.getAttribute('open'),null);
   A.equal(await hidden.locator('p').isVisible(),false);
   await hidden.locator('summary').press('Enter');
   A.ok(await hidden.locator('p').isVisible());
   A.match(await hidden.locator('p').innerText(),/recurso tempestivo/);
   await hidden.locator('summary').press('Enter');
   A.equal(await hidden.locator('p').isVisible(),false);
   const all=p.locator('.feedback details').last();
   A.equal(await all.getAttribute('open'),null);
   await all.locator('summary').press('Enter');
   A.match(await all.locator('p').first().innerText(),/Intimação posterior/);
   A.equal(await p.getByRole('link',{name:'Conferir a Lei 9.784/1999'}).getAttribute('href'),source);
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const after=await state(p);A.equal(after.data.length,before.data.length+1);
   A.deepEqual(after.data.slice(0,-1),before.data);A.deepEqual([after.data.at(-1).question,after.data.at(-1).selected,after.data.at(-1).correct],[id,choice,choice===3]);
   A.equal(after.review,before.review);A.equal(after.bank,before.bank);A.deepEqual(after.cards,before.cards);A.deepEqual(after.official,before.official);
   if(width===390){
    await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const audit=await p.evaluate(()=>axe.run('.feedback',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
    A.deepEqual(audit.violations.map(v=>v.id),[]);
   }
   await p.reload();
   A.deepEqual((await state(p)).data,after.data);A.equal(await p.locator('.feedback').count(),0);
   A.deepEqual(errors,[]);
   console.log('UX_CORRECAO01_BROWSER_OK',width,'feedback em 0 toques extras; armazenamento preservado');
   await p.close();
  }
 }finally{await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
