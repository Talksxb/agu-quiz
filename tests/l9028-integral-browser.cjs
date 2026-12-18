'use strict';
const A=require('assert/strict'), P=require('path'), {chromium}=require('playwright'),{server}=require('./aud-ux-browser-utils.cjs');
(async()=>{
const live=process.env.AGU_TEST_URL; const host=live?{base:live,close(){}}:await server(P.resolve(__dirname,'..'));
const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
try{for(const width of [320,390,430,1280]){
 const p=await b.newPage({viewport:{width,height:850},hasTouch:width<500,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const key='agu_leitor_juridico_s13_v1', id='L9028:art19:texto', data={article:'L9028:art19',unit:id,notes:{[id]:'Nota sintética anterior ao novo índice'},mobile:'text'};
 await p.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))},{key,data});
 const route=id=>new URL('?'+new URLSearchParams({abrir:'lei',norma:'L9028',dispositivo:id,painel:'texto'}),host.base).href;
 for(const [id,re] of [['L9028:art4:p1',/preferencial/],['L9028:art8-D:p1:II',/precatórios/],['L9028:art19-A:II:a',/1988/],['L9028:art17:texto',/Revogado/],['L9028:art19:texto',/transpostos/]]){
  A.equal((await p.goto(route(id))).status(),200);await p.locator('#agu-reader[data-law=L9028]').waitFor();
  try{await p.waitForFunction(id=>window.AGULegal?.peek()?.unit===id,id,{timeout:2500})}catch(e){console.log('state',await p.evaluate(()=>[location.href,Object.keys(window.AGU_LEGAL_CORPUS?.laws.find(x=>x.id==='L9028')?.articles?.[0]||{}),window.AGU_LEGAL_CORPUS?.laws.find(x=>x.id==='L9028')?.articles?.[3]?.clauses?.map(x=>x.id)]),errs);throw e}
  A.equal(await p.evaluate(()=>AGULegal.peek().unit),id);A.match(await p.locator('.agu-unit.selected').innerText(),re);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 const st=()=>p.evaluate(()=>AGULegal.peek());
 A.equal((await st()).notes[id],data.notes[id]);
 const l=p.locator('.agu-document a[href$="#anexo-IV"]');await l.waitFor();
 const annexUrl=await l.evaluate(a=>a.href); A.equal((await p.goto(annexUrl)).status(),200);
 A.equal(await p.locator('main section').count(),5); A.equal(await p.locator('main table').count(),3);
 A.match(await p.locator('#anexo-III').innerText(),/revogado/);
 A.match(await p.locator('#anexo-V').locator('..').innerText(),/79\. Faculdade de Ciências Agrárias do Pará/);
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await p.locator('#anexo-IV').locator('..').getByRole('link',{name:'← Voltar ao art. 19',exact:true}).click();
 await p.waitForFunction(id=>window.AGULegal?.peek()?.unit===id,id);
 A.equal((await st()).unit,id);A.equal((await st()).notes[id],data.notes[id]);A.deepEqual(errs,[]);await p.close();
 console.log('L9028_BROWSER_OK',width);
}}finally{await b.close();host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
