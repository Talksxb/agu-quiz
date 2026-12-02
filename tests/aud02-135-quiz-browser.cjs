'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),lot=require('./aud02-135-quiz.cjs');
(async()=>{const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});try{
 const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const base=process.env.GOV_URL||'http://127.0.0.1:8765/questoes-vigentes.html';
 for(const q of lot){const target=new URL(base);target.searchParams.set('questao',q.id);const n=await p.goto(target.toString());A.equal(n.status(),200);await p.getByText('17 disponíveis',{exact:true}).waitFor();
  A.match(await p.locator('#vig-title').innerText(),new RegExp('Questão '+q.n+' ·'));
  A.equal(await p.locator('#vig-stem').innerText(),q.stem);
  A.equal(await p.locator('#vig-feedback').count(),0);
  await p.getByRole('radio',{name:q.currentKey==='C'?'Certo':'Errado',exact:true}).check();await p.locator('#vig-submit').click();
  await p.getByText('Resposta correta',{exact:true}).waitFor();await p.getByRole('heading',{name:'Na época da prova'}).waitFor();await p.getByRole('heading',{name:'Direito vigente'}).waitFor();
  A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 await p.reload();await p.getByText('10 resolvidas',{exact:true}).waitFor();A.deepEqual(errors,[]);
 console.log('AUD02_135_BROWSER_OK: 10 jornadas, feedback, histórico persistido e viewport 390');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
