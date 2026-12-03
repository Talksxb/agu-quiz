'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),lot=require('./au2015-q151-153.cjs'),old=require('../dados/questoes-vigentes-gov003.js').items[0];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 const key='agu_gov_003_treino_vigente_v1';
 const prior={id:'legacy-existing',question:old.id,selected:'E',correct:true,date:'2026-12-02T00:00:00Z'};
 try{
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,hasTouch:width<500});
   const page=await context.newPage(),errors=[],pdf=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/\.pdf(?:$|[?#])/i.test(r.url()))pdf.push(r.url())});
   await page.addInitScript(({key,prior})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({schema:1,attempts:[prior]}))},{key,prior});
   const origin=process.env.GOV_URL||'http://127.0.0.1:8765/questoes-vigentes.html';
   for(const q of lot){
    const u=new URL(origin);u.searchParams.set('questao',q.id);const response=await page.goto(u.toString());A.equal(response.status(),200);
    await page.getByText('20 disponíveis',{exact:true}).waitFor();
    A.match(await page.locator('#vig-title').innerText(),new RegExp('Questão '+q.n+' ·'));
    A.equal(await page.locator('#vig-stem').innerText(),q.stem);A.equal(await page.locator('p.stem').first().innerText(),q.command);
    A.equal(await page.locator('#vig-feedback').count(),0);
    await page.getByText(/CESPE\/Cebraspe · Advogado da União de 2ª categoria/).waitFor();
    await page.getByText(new RegExp('187AGU_001_07 · página '+q.pages[0]+' · Reprodução exclusivamente didática')).waitFor();
    await page.getByText('Grupo III · aplicação em 11/10/2015.',{exact:true}).waitFor();
    A.equal(await page.getByRole('link',{name:'Consultar caderno original'}).getAttribute('href'),q.source.examUrl+'#page='+q.pages[0]);
    if(q.n===151&&width===390){
     await page.getByRole('radio',{name:'Certo',exact:true}).check();await page.locator('#vig-submit').click();
     await page.getByText('Resposta incorreta',{exact:true}).waitFor();await page.reload();await page.locator('#vig-stem').waitFor();
    }
    await page.getByRole('radio',{name:'Errado',exact:true}).check();await page.locator('#vig-submit').click();
    await page.getByText('Resposta correta',{exact:true}).waitFor();await page.getByRole('heading',{name:'Na época da prova'}).waitFor();await page.getByRole('heading',{name:'Direito vigente'}).waitFor();
    A.equal(await page.getByRole('link',{name:'Gabarito definitivo oficial'}).getAttribute('href'),q.source.keyUrl);
    A(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.reload();await page.getByText('4 resolvidas',{exact:true}).waitFor();
   const download=page.waitForEvent('download');await page.locator('#vig-export').click();const backup=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
   A.deepEqual(backup.attempts[0],prior);A.deepEqual(backup.attempts.slice(-3).map(a=>[a.question,a.selected,a.correct]),lot.map(q=>[q.id,'E',true]));
   const n=backup.attempts.length;A.equal(n,width===390?5:4);
   await page.locator('#vig-import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});await page.getByText('Backup combinado com sucesso.').waitFor();
   A.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),backup);
   A.deepEqual(pdf,[]);A.deepEqual(errors,[]);await context.close();console.log('AU2015_Q151_153_BROWSER_OK',width);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
