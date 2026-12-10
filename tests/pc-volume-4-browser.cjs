'use strict';
const A=require('node:assert/strict'),p=require('node:path'),{chromium}=require('playwright');
const R=p.resolve(__dirname,'..'),u=require(p.join(R,'tests/aud-ux-browser-utils.cjs'));
(async()=>{
 const s=await u.server(R),b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 const ids=['PC-24','PC-25','PC-26','PC-27'],v='pc-volume-4',a='/livros/respostas/'+v+'.html';
 const cfg=w=>({viewport:{width:w,height:830},reducedMotion:'reduce',hasTouch:w<=430,isMobile:w<=430});
 try{for(const w of [320,390,768,1280]){
  const c=await b.newContext(cfg(w)),pg=await c.newPage(),req=[],errors=[];
  pg.on('request',r=>req.push(new URL(r.url()).pathname));pg.on('pageerror',e=>errors.push(e.message));
  for(const [owner,anchor] of [['pc-volume-4','r-pc-28'],['pc-volume-3','r-pc-27']]){
   await pg.route('**/livros/'+owner+'.json',async route=>{
    const response=await route.fetch(),data=await response.json();
    data.pages[0].text+='\n\n[rota recusada](livros/respostas/pc-volume-4.html#'+anchor+')\n';
    await route.fulfill({response,json:data});
   });
  }
  await pg.goto(s.base+'livros-agu.html');const card=pg.locator('[data-book="'+v+'"]');
  await card.waitFor();A.deepEqual(await pg.locator('#cards [data-book^="pc-volume-"]:not([data-book="pc-volume-2"]):not([data-book="pc-volume-5"])').evaluateAll(xs=>xs.map(x=>x.dataset.book)),['pc-volume-1','pc-volume-3',v]);
  if(w<=430)await card.tap();else await card.press('Enter');
  const read=pg.locator('#read-full');await pg.waitForFunction(()=>document.querySelector('#read-full')?.querySelectorAll('[data-source-section]').length===5);
  const ls=read.locator('a[href^="livros/respostas/pc-volume-4.html"]');A.deepEqual(await ls.evaluateAll(x=>x.map(l=>l.getAttribute('href'))),ids.map(id=>a.slice(1)+'#r-'+id.toLowerCase()));
  A.equal(await read.getByText(/Não\. A divergência no resultado em apelação/).count(),0);
  A.equal(req.filter(x=>x===a).length,0);
  await read.getByText(/rota recusada/).first().waitFor();A.equal(await read.locator('a[href$="#r-pc-28"]').count(),0);
  await read.locator('a[data-md-link="pc-27"]').press('Enter');
  A.match(await pg.locator(':focus').innerText(),/PC-27/);
  await pg.locator('#mode').selectOption('guided');A.ok(await pg.locator('#read-guided').isVisible());
  await pg.locator('#mode').selectOption('integral');
  A.equal(req.filter(x=>x===a).length,0);
  A.deepEqual(await pg.evaluate(()=>AGU_METHOD_BOOK_REFERENCES.chapters['pc-volume-4'].curricularIds),ids);
  const link=ls.filter({hasText:'PC-27'}); await Promise.all([pg.waitForURL('**/'+a.slice(1)+'#r-pc-27'),link.press('Enter')]);
  A.equal(req.filter(x=>x===a).length,1);
  await pg.getByRole('heading',{name:/PC-27.*Precedentes/}).waitFor();
  A.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const back=pg.getByRole('link',{name:'Voltar ao capítulo PC-27'});
  await Promise.all([pg.waitForURL(x=>x.searchParams.get('secao')===v+'-pc-27'),back.click()]);
  await pg.locator('#book[data-chapter-id="'+v+'"]').waitFor();
  await pg.locator('#method-backup').click();
  await pg.getByRole('link',{name:'Retomar o Método AGU'}).waitFor();
  A.match(await pg.getByRole('link',{name:'Retomar o Método AGU'}).getAttribute('href'),/livro=pc-volume-4$/);
  await pg.getByRole('link',{name:'Retomar o Método AGU'}).click();await pg.locator('#book[data-chapter-id="'+v+'"]').waitFor();
  await pg.locator('#back-catalog').click();await pg.locator('[data-book="pc-volume-3"]').click();await pg.locator('#book[data-chapter-id="pc-volume-3"]').waitFor();
  await read.getByText(/rota recusada/).first().waitFor();A.equal(await read.locator('a[href^="livros/respostas/pc-volume-4.html"]').count(),0);
  A.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));A.deepEqual(errors,[]);
  await c.close();console.log('PC_VOLUME_IV_BROWSER_OK',w);
 }}finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
