'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
try{
 const origin=process.env.AGU_AU300_URL||'http://127.0.0.1:8765/';
 for(const width of [390,1280]){
  const p=await b.newPage({viewport:{width,height:900},acceptDownloads:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{if(!localStorage.getItem('agu_gov_003_treino_vigente_v1'))localStorage.setItem('agu_gov_003_treino_vigente_v1','{"schema":1,"attempts":[]}')});
  await p.goto(new URL('questoes-vigentes.html',origin).toString());
  await p.getByRole('link',{name:'Provas históricas (300 questões)'}).click();
  await p.getByRole('heading',{name:'Advogado da União · 300 questões'}).waitFor();
  A.equal(await p.locator('#h-number option').count(),200);
  await p.locator('#h-canvas canvas').waitFor();
  A.match(await p.locator('#h-page').textContent(),/Página 5 de 99/);
  await p.getByText('Errado',{exact:true}).click();await p.getByRole('button',{name:'Responder',exact:true}).click();
  await p.getByText('Gabarito oficial de 2015: E.',{exact:false}).waitFor();
  await p.locator('#h-number').selectOption('200');await p.locator('#h-canvas canvas').waitFor();
  A.match(await p.locator('#h-title').textContent(),/Questão 200/);
  await p.locator('#h-year').selectOption('2023');A.equal(await p.locator('#h-number option').count(),100);
  A.equal(await p.locator('#h-open-original').getAttribute('href'),'https://cdn.cebraspe.org.br/concursos/agu_22_advogado/arquivos/804_AGU_ADVOGADO_001_01.PDF#page=1');
  await p.locator('#h-source-seen').check();await p.getByRole('radio',{name:'A',exact:true}).check();
  await p.getByRole('button',{name:'Responder',exact:true}).click();
  await p.getByText('Gabarito oficial de 2023: A.',{exact:false}).waitFor();
  await p.locator('#h-filter').selectOption('annulled');A.equal(await p.locator('#h-number option').count(),7);
  A.equal(await p.getByRole('button',{name:'Responder',exact:true}).count(),0);
  await p.locator('#h-year').selectOption('2015');await p.locator('#h-filter').selectOption('annulled');
  A.equal(await p.locator('#h-number option').count(),8);
  A.equal(await p.getByRole('button',{name:'Responder',exact:true}).count(),0);
  A.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_au300_historico_v1')).scores),{'2015:1':'E','2023:1':'A'});
  A.equal(await p.evaluate(()=>localStorage.getItem('agu_gov_003_treino_vigente_v1')),'{"schema":1,"attempts":[]}');
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);A.deepEqual(errors,[]);
  await p.close();console.log('AU300_BROWSER_OK',width);
 }
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
