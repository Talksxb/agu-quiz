'use strict';
const A=require('assert/strict'), P=require('path'), {chromium}=require('playwright'),{server}=require('./aud-ux-browser-utils.cjs');
(async()=>{
const live=process.env.AGU_TEST_URL; const host=live?{base:live,close(){}}:await server(P.resolve(__dirname,'..'));
const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
try{for(const width of [320,390,430,1280]){
 const p=await b.newPage({viewport:{width,height:850},hasTouch:width<500,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const key='agu_leitor_juridico_s13_v1', id='L13709:art23:texto', data={article:'L13709:art3',unit:id,notes:{[id]:'Nota sintética anterior ao novo índice'},mobile:'text'};
 await p.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))},{key,data});
 const route=id=>new URL('?'+new URLSearchParams({abrir:'lei',norma:'L13709',dispositivo:id,painel:'texto'}),host.base).href;
 for(const [id,re] of [['L13709:art5:VIII',/Agência Nacional de Proteção de Dados/],['L13709:art14-A:texto',/VETADO/],['L13709:art18:VI',/eliminação/],['L13709:art52:XI',/suspensão/],['L13709:art55-A:texto',/natureza especial/],['L13709:art55-B:texto',/Revogado/],['L13709:art60:redacao:7',/exclusão definitiva/],['L13709:art65:I-A',/agosto de 2021/],['L13709:art23:texto',/pessoas jurídicas de direito público/]]){
  A.equal((await p.goto(route(id))).status(),200);await p.locator('#agu-reader[data-law=L13709]').waitFor();
  try{await p.waitForFunction(id=>window.AGULegal?.peek()?.unit===id,id,{timeout:2500})}catch(e){console.log('state',await p.evaluate(()=>[location.href,Object.keys(window.AGU_LEGAL_CORPUS?.laws.find(x=>x.id==='L13709')?.articles?.[0]||{}),window.AGU_LEGAL_CORPUS?.laws.find(x=>x.id==='L13709')?.articles?.[3]?.clauses?.map(x=>x.id)]),errs);throw e}
  A.equal(await p.evaluate(()=>AGULegal.peek().unit),id);A.match(await p.locator('.agu-unit.selected').innerText(),re);
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 const st=()=>p.evaluate(()=>AGULegal.peek());
 A.equal((await st()).notes[id],data.notes[id]);
 await p.reload();await p.waitForFunction(id=>window.AGULegal?.peek()?.unit===id,id);
 A.equal((await st()).notes[id],data.notes[id]);
 A.equal(await p.evaluate(()=>AGU_LEGAL_CORPUS.laws.find(x=>x.id==='L13709').structure.length),25);
 A.deepEqual(errs,[]);await p.close();
 console.log('L13709_BROWSER_OK',width);
}}finally{await b.close();host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
