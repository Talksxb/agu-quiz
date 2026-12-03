'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),add=require('../dados/questoes-vigentes-au2015-11.js');
const key='agu_gov_003_treino_vigente_v1', old={id:'antes',question:'AGU-2015-187AGU-001-07-Q196',selected:'E',correct:true,date:'2026-12-01T00:00:00Z'};
(async()=>{const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
try{for(const width of [390,1280]){
 const p=await b.newPage({viewport:{width,height:844},hasTouch:width<500}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({key,old})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({schema:1,attempts:[old]}));},{key,old});
 const origin=process.env.GOV_URL||'http://127.0.0.1:8765/questoes-vigentes.html';
 const fil=new URL(origin);fil.searchParams.set('disciplina','Advocacia Pública');await p.goto(fil.href);
 await p.getByText('31 disponíveis',{exact:true}).waitFor();await p.getByText('1 resolvidas',{exact:true}).waitFor();
 A.match(await p.locator('#vig-title').textContent(),/1 de 5/);
 for(const q of add){
  const u=new URL(origin);u.searchParams.set('questao',q.id);A.equal((await p.goto(u.href)).status(),200);
  A.match(await p.locator('#vig-title').textContent(),new RegExp('Questão '+q.n+' ·'));
  A.equal(await p.locator('#vig-stem').innerText(),q.stem);
  A.equal(await p.getByRole('link',{name:'Consultar caderno original'}).getAttribute('href'),q.source.examUrl+'#page='+q.pages[0]);
  A.equal(await p.locator('#vig-feedback').count(),0);
  await p.getByRole('radio',{name:q.currentKey==='C'?'Certo':'Errado',exact:true}).check();await p.locator('#vig-submit').click();
  await p.getByText('Resposta correta',{exact:true}).waitFor();A.equal(await p.getByRole('link',{name:'Gabarito definitivo oficial'}).getAttribute('href'),q.source.keyUrl);
  A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await p.reload();await p.getByText('12 resolvidas',{exact:true}).waitFor();
 const h=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);A.equal(h.attempts.length,12);A.deepEqual(h.attempts[0],old);
 A.deepEqual(errors,[]);await p.close();console.log('AU2015 VIGENTES11_BROWSER_OK',width);
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
