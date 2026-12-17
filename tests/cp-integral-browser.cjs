'use strict';
const A=require('node:assert/strict'),P=require('node:path'),{chromium}=require('playwright'),{server}=require('./aud-ux-browser-utils.cjs');
(async()=>{
 const live=process.env.AGU_TEST_URL, host=live?{base:live,close(){}}:await server(P.resolve(__dirname,'..')),b=await chromium.launch({args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{for(const width of [320,390,430,1280]){
  const p=await b.newPage({viewport:{width,height:850},hasTouch:width<500,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'}),errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  const key='agu_leitor_juridico_s13_v1',legacy='DL2848:art13:p2:a',note='CP nota legada sintética';
  await p.addInitScript(({key,legacy,note})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({article:'DL2848:art13',unit:legacy,notes:{[legacy]:note},mobile:'text'}))},{key,legacy,note});
  const route=id=>new URL('?'+new URLSearchParams({abrir:'lei',norma:'DL2848',dispositivo:id,painel:'texto'}),host.base).href;
  for(const [suffix,re] of [['13:p2:a',/obrigação de cuidado/i],['197:I:pena',/detenção/i],['216:caput',/revogad/i],['359-U:caput',/vetad/i],['361:caput',/janeiro de 1942/i]]){
   const id='DL2848:art'+suffix;
   A.equal((await p.goto(route(id))).status(),200);
   await p.locator('#agu-reader[data-law="DL2848"]').waitFor();
   const s=await p.evaluate(()=>{let l=AGU_LEGAL_CORPUS.laws.find(l=>l.id==='DL2848');return {state:AGULegal.peek(),counts:[l.articles.length,l.articles.flatMap(x=>x.clauses).length,l.structure.length],noOverflow:document.documentElement.scrollWidth<=innerWidth+2}});
   A.equal(s.state.unit,id);A.equal(s.state.notes[legacy],note);A.deepEqual(s.counts,[434,1699,88]);A.ok(s.noOverflow);
   A.match(await p.locator('.agu-document').textContent(),re);
  }
  await p.reload();A.equal(await p.evaluate(id=>AGULegal.peek().notes[id],legacy),note);
  A.deepEqual(errs,[]);await p.close();console.log('CP_INTEGRAL_BROWSER_OK',width);
 }}finally{await b.close();host.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
