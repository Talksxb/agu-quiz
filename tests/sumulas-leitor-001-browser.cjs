'use strict';
const {chromium}=require('playwright'), A=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), http=require('node:http');
const root=path.resolve(__dirname,'..'), live=process.env.AGU_TEST_URL;
const s=http.createServer((q,r)=>{
 const file=path.resolve(root,new URL(q.url,'http://localhost').pathname.slice(1)||'index.html');
 if(!file.startsWith(root+path.sep))return r.writeHead(403).end();
 fs.readFile(file,(e,b)=>r.writeHead(e?404:200,{'Content-Type':({'.js':'application/javascript','.json':'application/json','.css':'text/css'})[path.extname(file)]||'text/html; charset=UTF-8'}).end(e?'not found':b));
});
(async()=>{
 if(!live)await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const url=(live||'http://127.0.0.1:'+s.address().port).replace(/\/?$/,'/');
 const b=await chromium.launch({args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try {for(const width of [320,390,430,1280]){
   const p=await b.newPage({viewport:{width,height:780},hasTouch:width<600,ignoreHTTPSErrors:process.env.AGU_TEST_IGNORE_HTTPS==='1'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+'livros-agu.html?livro=civ-volume-3');
   await p.evaluate(()=>localStorage.setItem('agu_leitor_juridico_s13_v1',JSON.stringify({notes:{controle:'nota sintética'}})));
   await p.getByRole('link',{name:'Súmulas',exact:true}).click();
   await p.getByRole('heading',{name:'Súmulas',exact:true}).waitFor();
   await p.getByText('Mostrando 24 de 1434 súmulas.',{exact:true}).waitFor();
   await p.getByRole('button',{name:'Mostrar mais'}).click();
   A.equal(await p.locator('article').count(),48);
   const q=p.getByRole('searchbox',{name:'Número ou termo'});
   await q.fill('STJ 343');
   await p.getByRole('heading',{name:'STJ · Súmula 343'}).waitFor();
   await p.getByText('Cancelada · consulta histórica',{exact:true}).waitFor();
   await p.getByRole('link',{name:'STF · Súmula Vinculante 5',exact:true}).click();
   await p.getByRole('heading',{name:'STF · Súmula Vinculante 5',exact:true}).waitFor();
   await p.getByText('Texto disponível na fonte oficial.',{exact:true}).waitFor();
   A.match(await p.getByRole('link',{name:'Ler enunciado no STF'}).getAttribute('href'),/base=26&sumula=1199$/);
   await p.getByRole('link',{name:'STJ · Súmula 343 (cancelada)',exact:true}).click();
   await p.getByRole('heading',{name:'STJ · Súmula 343',exact:true}).waitFor();
   await p.reload();
   await p.getByRole('heading',{name:'STJ · Súmula 343',exact:true}).waitFor();
   await p.getByText(/presença de advogado/i).waitFor();
   await q.fill('545');
   await p.getByText(/independentemente de ser utilizada/).waitFor();
   A.equal(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),true);
   if(width===390||width===1280){
     await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
     const violations=await p.evaluate(async()=> (await axe.run()).violations.map(v=>v.id));
     A.deepEqual(violations,[]);
   }
   A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('agu_leitor_juridico_s13_v1')).notes.controle),'nota sintética');
   A.deepEqual(errors,[]);await p.close();console.log('SUMULAS_BROWSER_OK',width);
 }} finally {await b.close();if(!live)s.close()}
})().catch(e=>{console.error(e);if(!live)s.close();process.exitCode=1});
