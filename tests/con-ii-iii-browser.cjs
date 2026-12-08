'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), {createHash}=require('node:crypto'), P=require('node:path'), U=require('./aud-ux-browser-utils.cjs'), {chromium}=require('playwright');
const dir=P.resolve(__dirname,'..'),sha=b=>createHash('sha256').update(b).digest('hex');
const known=require('../livros/catalogo-constitucional.json').chapters.map(x=>x.id);
const slugs=['con-v2','con-v3'].filter(x=>known.includes(x));
A.ok(slugs.includes('con-v2'));
(async()=>{
 const s=await U.server(dir), b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 const ids=[];
 try{
  for(const [k,id] of slugs.entries()){
   const data=require('../livros/'+id+'.json'), meta=require('../livros/metodo/'+id+'.json');
   A.equal(data.pages.length,11);A.equal(meta.coverage.length,13);A.equal(meta.verification.status,'revisado_pontualmente');ids.push(...meta.curricularIds);
   A.equal(sha(data.pages.map(x=>x.text).join('')),meta.sourceSha256);
   A.equal(sha(fs.readFileSync(P.join(dir,meta.canonical))),meta.sourceSha256);
   for(const [i,section] of meta.sections.entries())A.equal(sha(data.pages[i].text),section.sha256);
   A.equal(data.pages.reduce((n,p)=>n+[...p.text.matchAll(k===0?/^\*\*\d+\.\*\* /gm:/^\*\*C\d+-Q\d+\.\*\* /gm)].length,0),k===0?40:37);
   A.ok(data.pages.every(x=>!/\*\*(Certo|Errado)\.\*\*/.test(x.text)&&!x.text.includes('Talksxb/agu-auditoria')));
  }
  A.equal(new Set(ids).size,13*slugs.length);
  for(const width of [320,390,1280]){
   const p=await b.newPage({viewport:{width,height:900},isMobile:width<768,hasTouch:width<768});const requests=[],errors=[];
   p.on('request',r=>{if(/respostas\/con-v[23]\.html/.test(r.url()))requests.push(r.url())});
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(s.base+'livros-agu.html');await p.locator('#discipline-CON + .grid [data-book='+slugs.at(-1)+']').waitFor();
   const listed=await p.locator('#discipline-CON + .grid [data-book]').evaluateAll(x=>x.map(y=>y.dataset.book));A.deepEqual(listed,['con-v1',...slugs,'con-v4','con-v5']);
   for(const id of slugs){
    const n=id.endsWith('2')?'03':'08',key=id+'-cap-'+n;
    const open=s.base+'livros-agu.html?livro='+id+'&secao='+key;
    await p.goto(open);await p.locator('#'+key).waitFor();
    const sel=await p.locator('#page').inputValue();A.equal(+sel,+n);
    const originalCount=requests.length;
    const read=p.locator('#'+key);
    A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    for(const kind of ['q','r']){
     const frag=kind+'-cap-'+n,ln=read.locator('a[href="livros/respostas/'+id+'.html#'+frag+'"]').last();
     A.equal(requests.length,originalCount+(kind==='r'?1:0));await ln.click();
     await p.waitForURL('**/'+id+'.html#'+frag);await p.locator('#'+frag).waitFor();
     await p.locator('#'+frag+' + p a').click();
     await p.waitForURL('**/livros-agu.html?livro='+id+'&secao='+key);
     await read.waitFor();
    }
    A.equal(requests.length,originalCount+2);
    const main=s.base+'livros-agu.html?livro='+id,fragment=id.endsWith('2')?'cap3':'cap-8';
    await p.goto(main);const jumplink=p.locator('#read-full a[data-md-link="'+fragment+'"]').first();
    await jumplink.waitFor();await jumplink.click();
    A.equal(+(await p.locator('#page').inputValue()),+n);
    await p.locator('#read-full a[data-md-link="fontes"]').first().click();
    A.equal(+(await p.locator('#page').inputValue()),10);
    const a0=p.locator('#'+id+'-abertura a[href="livros/respostas/'+id+'.html#r-cap-01"]').first();
    await a0.click();await p.waitForURL('**/'+id+'.html#r-cap-01');
    await p.locator('#r-cap-01 + p a').click();await p.waitForURL('**/livros-agu.html?livro='+id+'&secao='+id+'-cap-01');
   }
   A.deepEqual(errors,[]);console.log('CON_II_III_PRIVATE_BROWSER_OK',width);await p.close();
  }
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
