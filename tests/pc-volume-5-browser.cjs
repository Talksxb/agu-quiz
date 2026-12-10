'use strict';
const A=require('node:assert/strict'),p=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const R=p.resolve(__dirname,'..'),u=require(p.join(R,'tests/aud-ux-browser-utils.cjs'));
(async()=>{
 const s=await u.server(R),b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 const ids=['PC-19','PC-29','PC-30','PC-31','PC-33','PC-35','PC-36','PC-37'],v='pc-volume-5',a='/livros/respostas/'+v+'.html';
 const edition=JSON.parse(fs.readFileSync(p.join(R,'livros/metodo/'+v+'.json'),'utf8')).edition;
 const cfg=w=>({viewport:{width:w,height:830},reducedMotion:'reduce',hasTouch:w<=430,isMobile:w<=430});
 const prior={'pc-volume-3':{page:2,done:[1],methodEdition:'0.4',sectionId:'pc-volume-3-pc-22',updated:'2026-12-09T10:11:12Z'},'con-v1':{page:1,done:[0],updated:'2026-12-08T10:11:12Z'}};
 const testRev=JSON.stringify({schema:'agu-review-v1',attempts:[],cards:{}});
 try{for(const w of [320,390,430,1280]){
  const c=await b.newContext(cfg(w)),pg=await c.newPage(),req=[],errors=[];
  await c.addInitScript(({prior,testRev,v,edition})=>{
   if(localStorage.getItem('agu_livros_reader_v1')===null){
    localStorage.setItem('agu_livros_reader_v1',JSON.stringify({...prior,[v]:{page:5,done:[1,3],methodEdition:edition,sectionId:v+'-pc-33',updated:'2026-12-09T11:11:12Z'}}));
    localStorage.setItem('agu_quiz_revisao_inteligente_v1',testRev);
   }
  },{prior,testRev,v,edition});
  pg.on('request',r=>req.push(new URL(r.url()).pathname));pg.on('pageerror',e=>errors.push(e.message));
  for(const [owner,anchor] of [[v,'r-pc-28'],['pc-volume-4','r-pc-35']]){
   await pg.route('**/livros/'+owner+'.json',async route=>{
    const response=await route.fetch(),data=await response.json();
    data.pages[0].text+='\n\n[rota recusada](livros/respostas/pc-volume-5.html#'+anchor+')\n';
    await route.fulfill({response,json:data});
   });
  }
  const ready=(book=v,n=9)=>pg.waitForFunction(({book,n})=>document.querySelector('#book')?.dataset.chapterId===book&&document.querySelectorAll('#read-full [data-source-section]').length===n,{book,n});
  const target=v+'-pc-35';const atSection=id=>pg.waitForFunction(id=>Number(document.querySelector('#page').value)===AGUMethod.indexForSectionId(id),id);
  const checkStorage=async(last)=>{const x=await pg.evaluate(()=>({books:JSON.parse(localStorage.getItem('agu_livros_reader_v1')),review:localStorage.getItem('agu_quiz_revisao_inteligente_v1')}));for(const [id,val] of Object.entries(prior))A.deepEqual(x.books[id],val);A.deepEqual(x.books[v].done,[1,3]);A.equal(x.books[v].sectionId,last);A.equal(x.review,testRev)};
  await pg.goto(s.base+'livros-agu.html');const card=pg.locator('[data-book="'+v+'"]');
  await card.waitFor();A.deepEqual(await pg.locator('#cards [data-book^="pc-volume-"]').evaluateAll(xs=>xs.map(x=>x.dataset.book)),['pc-volume-1','pc-volume-2','pc-volume-3','pc-volume-4',v]);
  if(w<=430)await card.tap();else await card.press('Enter');
  const read=pg.locator('#read-full');await ready();await atSection(v+'-pc-33');await checkStorage(v+'-pc-33');
  const ls=read.locator('a[href^="livros/respostas/pc-volume-5.html"]');
  A.deepEqual(await ls.evaluateAll(x=>x.map(l=>l.getAttribute('href'))),[19,19,29,30,31,33,35,36,36,37,37].map(id=>a.slice(1)+'#r-pc-'+id));
  A.equal(await read.getByRole('heading',{name:/^PC35-Q01 \| D$/}).count(),0);
  A.equal(req.filter(x=>x.startsWith('/livros/respostas/')).length,0);
  await read.getByText(/rota recusada/).first().waitFor();A.equal(await read.locator('a[href$="#r-pc-28"]').count(),0);
  await read.locator('a[data-md-link="pc-35"]').press('Enter');
  A.match(await pg.locator(':focus').innerText(),/PC-35/);await atSection(target);await checkStorage(target);
  const pc35=read.locator('#'+target),law=pc35.getByText(/sendo vedado que, com base em mudança posterior de orientação geral, se declarem inválidas situações plenamente constituídas\./);
  A.equal(await law.count(),1);A.equal(await law.locator('a').getAttribute('href'),'https://www.planalto.gov.br/ccivil_03/decreto-lei/del4657compilado.htm#art24');
  const grid=pc35.locator('h5').filter({hasText:'Quadro de decisão: o que mudou?'}).locator('+ ul');
  A.equal(await grid.locator('li').count(),4);
  const layout=await grid.evaluate(e=>({overflow:e.scrollWidth>e.clientWidth+1,table:!!e.closest('table'),tops:[...e.children].map(l=>l.getBoundingClientRect().top)}));
  A.equal(layout.overflow,false);A.equal(layout.table,false);A.ok(layout.tops.every((x,i)=>i===0||x>layout.tops[i-1]));
  if(w===390&&process.env.AGU_PC5_SCREENSHOT){
   await grid.evaluate(e=>e.previousElementSibling.scrollIntoView({block:'start'}));
   await pg.screenshot({path:process.env.AGU_PC5_SCREENSHOT,animations:'disabled'});
  }
  A.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await pg.locator('#mode').selectOption('guided');A.ok(await pg.locator('#read-guided').isVisible());
  await pg.locator('#mode').selectOption('integral');
  A.equal(req.filter(x=>x.startsWith('/livros/respostas/')).length,0);
  A.deepEqual(await pg.evaluate(()=>AGU_METHOD_BOOK_REFERENCES.chapters['pc-volume-5'].curricularIds),ids);
  const link=read.locator('a[href$="#r-pc-35"]');
  await Promise.all([pg.waitForURL('**/'+a.slice(1)+'#r-pc-35'),link.press('Enter')]);
  A.equal(req.filter(x=>x===a).length,1);
  await pg.getByRole('heading',{name:/PC-35.*LINDB/}).waitFor();
  await pg.getByRole('heading',{name:/^PC35-Q01 \| D$/}).waitFor();
  A.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  const back=pg.locator('a[href$="secao='+target+'"]');
  await Promise.all([pg.waitForURL(x=>x.searchParams.get('secao')===target),back.click()]);
  await ready();await atSection(target);await checkStorage(target);
  await pg.reload();await ready();await atSection(target);await checkStorage(target);
  await pg.locator('#method-backup').click();
  const resume=pg.getByRole('link',{name:'Retomar o Método AGU'});
  await resume.waitFor();A.match(await resume.getAttribute('href'),/livro=pc-volume-5$/);
  await resume.click();await ready();await atSection(target);await checkStorage(target);
  await pg.locator('#back-catalog').click();await pg.locator('[data-book="pc-volume-4"]').click();await ready('pc-volume-4',5);
  await read.getByText(/rota recusada/).first().waitFor();A.equal(await read.locator('a[href^="livros/respostas/pc-volume-5.html"]').count(),0);
  A.equal(req.filter(x=>x===a).length,1);
  A.ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));A.deepEqual(errors,[]);
  await c.close();console.log('PC_VOLUME_V_BROWSER_OK',w);
 }}finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
