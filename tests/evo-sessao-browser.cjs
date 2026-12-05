'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const {execFileSync}=require('node:child_process');
const graph=require('../dados/evo-piloto-adm53.json');
(async()=>{
 execFileSync(process.execPath,[path.resolve(__dirname,'../scripts/render-sessoes-enap.cjs'),'--check']);
 const ids=new Set(graph.nodes.map(n=>n.id));
 assert.equal(ids.size,graph.nodes.length);
 for(const e of graph.edges)assert.ok(ids.has(e.from)&&ids.has(e.to));
 assert.equal(graph.primaryCurriculumId,'ADM-53');
 assert.match(fs.readFileSync(path.join(__dirname,'../dados/questoes-autorais-backlog-adm002.js'),'utf8'),/"id": "bkl-adm53-01"/);
 const server=await u.server(path.resolve(__dirname,'..'));
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  for(const width of [320,390,430,1280]){
   const page=await b.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const local=new URL('sessao-enap.html',server.base);
   await page.goto(local.href);
   await page.getByRole('heading',{name:'Responsabilidade do Estado: quem responde pelo dano?'}).waitFor();
   assert.equal(await page.locator('details').evaluate(e=>e.open),false);
   assert.equal(await page.evaluate(()=>localStorage.length),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const links=await page.locator('a').evaluateAll(a=>a.map(e=>e.getAttribute('href')));
   for(const n of graph.nodes)if(n.href)assert.ok(links.includes(n.href),'link ausente: '+n.id);
   await page.getByRole('link',{name:'Ler a CF, art. 37, § 6º'}).click();
   await page.waitForFunction(()=>window.AGULegal?.peek().unit==='CF88:art37:p6');
   await page.goBack();
   await page.getByRole('link',{name:'Leitura explicada'}).click();
   await page.waitForFunction(()=>window.AGUMethod?.indexForSectionId?.('adm-53-s07')>=0);
   assert.equal(new URL(page.url()).searchParams.get('secao'),'adm-53-s07');
   await page.goBack();
   await page.getByRole('link',{name:'Abrir o treino no Quiz'}).click();
   assert.equal(await page.locator('#praticar-disc').inputValue(),'ADM');
   assert.equal(await page.locator('#qtopic').inputValue(),'ADM/Responsabilidade civil do Estado');
   assert.ok(await page.evaluate(()=>!JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers?.length));
   await page.getByRole('button',{name:'Conferir resposta'}).waitFor();
   assert.equal(await page.locator('.feedback').count(),0);
   await page.goto(local.href);
   await page.getByRole('link',{name:'Próxima matéria: Processo Civil'}).click();
   await page.getByRole('heading',{name:'Tutela provisória: o que pedir contra a Fazenda?'}).waitFor();
   assert.equal(await page.locator('.steps li').count(),4);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.getByRole('link',{name:'Ler o CPC, art. 300'}).click();
   await page.waitForFunction(()=>window.AGULegal?.peek().unit==='L13105:art300:texto');
   await page.goBack();
   await page.getByRole('link',{name:'Leitura explicada: contraditório'}).click();
   await page.waitForFunction(()=>window.AGUMethod?.indexForSectionId?.('pc-volume-1-cap-03-s2')===Number(document.getElementById('page')?.value));
   await page.goBack();
   await page.getByRole('link',{name:'Abrir o treino no Quiz'}).click();
   assert.equal(await page.locator('#praticar-disc').inputValue(),'PC');
   assert.equal(await page.locator('#qtopic').inputValue(),'PC/Tutela provisória');
   assert.ok(await page.evaluate(()=>!JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')||'{}').answers?.length));
   await page.getByRole('button',{name:'Conferir resposta'}).waitFor();
   assert.equal(await page.locator('.feedback').count(),0);
   await page.locator('.option').first().click();
   await page.getByRole('button',{name:'Conferir resposta'}).click();
   assert.equal(await page.locator('.feedback').count(),1);
   await page.reload();
   assert.equal(await page.locator('#praticar-disc').inputValue(),'PC');
   assert.equal(await page.locator('#qtopic').inputValue(),'PC/Tutela provisória');
   assert.equal(await page.locator('.feedback').count(),0);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('agu_quiz_mvp1_2026')).answers.length),1);
   for(const query of ['?abrir=praticar','?abrir=praticar&tema=__invalido__']){
    await page.goto(new URL('index.html'+query,server.base).href);
    assert.equal(await page.locator('#praticar-disc').inputValue(),'all');
    assert.equal(await page.locator('#qtopic').inputValue(),'');
    assert.equal(await page.locator('.question-title').count(),0);
   }
   assert.deepEqual(errors,[]);
   console.log('SESSAO_ENAP_OK',width);
   await page.close();
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
