'use strict';
const a=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
(async()=>{
 const server=await u.server(path.resolve(__dirname,'..'));
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  for(const width of [320,390,1280]){
   const p=await b.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(new URL('?abrir=praticar',process.env.AGU_PRACTICE_URL||server.base).href);
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   const inventory=await p.evaluate(()=>{
    const groups=AGUPractice.catalog(Q,D).map(g=>({code:g.code,total:g.items.length,reviewed:g.items.filter(q=>q.curricularIds?.length&&q.evidence).length,topics:new Set(g.items.map(q=>q.topic)).size,ce:g.items.filter(q=>q.type==='ce').length,mc:g.items.filter(q=>q.type==='mc').length,open:g.items.filter(q=>q.type==='open').length}));
    return {groups,official:AGUCurrentQuestions.items.filter(AGUVigenteContract.eligible).length,total:Q.length};
   });
   a.equal(inventory.groups.reduce((n,g)=>n+g.total,0),inventory.total);
   a.match(await p.locator('#praticar-count').innerText(),new RegExp('^'+inventory.total+' de '+inventory.total));
   a.equal(await p.locator('#praticar-disc option').count(),inventory.groups.length+1);
   a.equal(await p.locator('#qtopic').inputValue(),'');
   // Inclui o texto longo de Especializações (quando disponível) sem ampliar a página.
   const w=await p.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,filter:document.querySelector('#praticar-disc').getBoundingClientRect().right}));
   a.ok(w.document<=w.viewport&&w.filter<=w.viewport,JSON.stringify(w));
   await p.selectOption('#praticar-disc','PC');
   await p.selectOption('#praticar-format','mc');
   const topics=await p.locator('#qtopic option').evaluateAll(els=>els.map(e=>e.value));
   const pc=topics.find(t=>t==='PC/Tutela provisória');
   a.ok(pc,JSON.stringify(topics));
   await p.selectOption('#qtopic',pc);
   await p.getByText('Múltipla escolha',{exact:true}).last().waitFor();
   a.equal(await p.locator('.option').count(),5);
   a.equal(await p.locator('.feedback').count(),0);
   await p.locator('.option').first().click();
   const grade=p.getByRole('button',{name:'Conferir resposta'});
   a.ok(await grade.isVisible());
   a.ok(await grade.isEnabled());
   await grade.press('Enter');
   await p.locator('.feedback').waitFor();
   a.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')).answers.length===1));
   a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.getByRole('link',{name:'Casos da AGU'}).click();
   await p.getByRole('heading',{name:'Quem recebe o relatório da CGU?'}).waitFor();
   const originalCase=p.locator('#mp-1405-2026');
   a.equal(await originalCase.locator('details').evaluate(e=>e.open),false);
   await originalCase.getByText('Conferir respostas comentadas',{exact:true}).click();
   a.equal(await originalCase.locator('details').evaluate(e=>e.open),true);
   const ref=p.getByRole('link',{name:'CF, art. 131 no leitor'});
   await ref.click();
   await p.waitForFunction(()=>window.AGULegal?.peek().unit==='CF88:art131:caput');
   await p.goBack();
   await p.getByRole('link',{name:/Voltar a Praticar/}).click();
   await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
   a.deepEqual(errors,[]);
   if(width===390)console.log('PRATICAR_INVENTARIO',JSON.stringify(inventory));
   console.log('PRATICAR_OK',width);
   await p.close();
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
