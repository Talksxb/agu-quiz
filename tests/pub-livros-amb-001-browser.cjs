/* PUB-LIVROS-AMB-001 — teste mobile e leitura guiada, sem alterar Caderno ou histórico. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const ROOT=path.resolve(__dirname,'..');
const IDS=['amb-001','amb-04','amb-05','amb-07','amb-09-10'];
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const target=path.resolve(ROOT,'.'+decodeURIComponent(url.pathname.replace(/\/$/,'/index.html')));
 if(!target.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end('forbidden')}
 fs.readFile(target,(err,content)=>{
  res.writeHead(err?404:200,{'content-type':target.endsWith('.html')?'text/html; charset=utf-8':target.endsWith('.json')?'application/json':target.endsWith('.js')?'application/javascript':target.endsWith('.css')?'text/css':'text/plain; charset=utf-8','cache-control':'no-store'});
  res.end(err?'missing':content);
 })
});
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 const results=[];
 try {
  for(const width of [320,390,768,1280]){
   const ctx=await browser.newContext({viewport:{width,height:820},reducedMotion:'reduce'}),page=await ctx.newPage();
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   await page.goto(base+'livros-agu.html');
   await page.locator('[data-book="amb-09-10"]').waitFor();
   const ids=width===390?IDS:['amb-001','amb-09-10'];
   for(const id of ids){
    const book=JSON.parse(fs.readFileSync(path.join(ROOT,'livros',id+'.json'),'utf8'));
    await page.locator('[data-book="'+id+'"]').click();
    await page.waitForFunction(([id,len])=>document.getElementById('book')?.dataset.chapterId===id&&document.querySelectorAll('#read-full [data-source-section]').length===len,[id,book.pages.length]);
    assert.equal(await page.locator('#method-tabs').isVisible(),true,id+' metadados do Método ausentes');
    const lengths=await page.locator('#read-full [data-source-section]').evaluateAll(nodes=>nodes.map(n=>n.textContent.length));
    assert.equal(lengths.length,book.pages.length);assert.ok(lengths.every(n=>n>50),id+' perda de seção');
    await page.locator('#mode').selectOption('guided');
    assert.equal(await page.locator('#read-guided').isVisible(),true,'modo guiado não abriu');
    await page.locator('#mode').selectOption('integral');
    const dim=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(dim.scroll<=dim.w+1,id+' overflow '+JSON.stringify(dim));
    await page.locator('#back-catalog').click();
    results.push({width,id,pages:book.pages.length});
   }
   assert.deepEqual(errors,[],'erros JS em '+width);
   await ctx.close();
  }
  console.log('PUB-LIVROS-AMB-001-BROWSER_OK',JSON.stringify({books:5,visualizations:results}));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1;server.close()});
