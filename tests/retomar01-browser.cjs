'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),key='agu_ultimo_estudo_v1';
const mime={html:'text/html;charset=utf-8',js:'application/javascript;charset=utf-8',json:'application/json',css:'text/css',svg:'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/+/, '')||'index.html';
 const file=path.resolve(root,name);
 if(!file.startsWith(root+path.sep)||!/^[\w./-]+$/.test(name))return res.writeHead(404).end();
 fs.readFile(file,(err,data)=>{if(err)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':mime[name.split('.').at(-1)]||'application/octet-stream'}).end(data)});
});
(async()=>{
 const live=process.env.AGU_RETOMAR_URL;
 if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=live||'http://127.0.0.1:'+server.address().port+'/';
 if(live){
  A.equal(base,'https://talksxb.github.io/agu-quiz/');
  for(let round=0;round<12;round++){
   try{
    for(const file of ['index.html','livros-agu.html','meu-estudo.js']){
     const resp=await fetch(base+file+'?retomar=20261212-retomar01&check='+round,{cache:'no-store',signal:AbortSignal.timeout(15000)});
     A.equal(resp.status,200,file);
     const local=fs.readFileSync(path.join(root,file));
     A.ok(Buffer.from(await resp.arrayBuffer()).equals(local),'versão exata do Pages: '+file);
    }
    break;
   }catch(err){if(round===11)throw err;await new Promise(r=>setTimeout(r,3000))}
  }
 }
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,headless:true,args:['--no-sandbox']});
 try{
  for(const width of [320,390,430,1280]){
   const ctx=await browser.newContext({viewport:{width,height:844},hasTouch:width<600,timezoneId:'America/Sao_Paulo'});
   try{
    const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message));
    const go=async dest=>{const r=await p.goto(base+dest);A.equal(r.status(),200)};
    const home=()=>go('');
    const cta=p.locator('#continue-study'),label=p.locator('#today-title');
    const click=el=>width<600?el.tap():el.press('Enter');
    const last=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const other=()=>p.evaluate(k=>Object.fromEntries(Object.entries(localStorage).filter(([v])=>v!==k)),key);
    const unit='CF88:art31:p1',book='civ-volume-3',section='civ-volume-3-cap-03';
    await home();A.equal(await last(),null);
    await click(cta); // Primeiro uso continua a sugerir o material.
    const legacy=await p.evaluate(()=>AGUStudy.active().id);
    await go('livros-agu.html?livro='+book+'&secao='+section);
    await p.waitForFunction(x=>JSON.parse(localStorage.getItem(x[0]))?.section===x[1],[key,section]);
    const read=await last();A.equal(read.kind,'book');A.equal(read.id,book);
    const afterBook=await other();
    await home();A.equal(await label.innerText(),read.title);
    await click(cta);await p.waitForURL('**/livros-agu.html?livro='+book+'&secao='+section);
    await p.waitForFunction(()=>!document.querySelector('#book').hidden&&document.querySelector('#book-title').textContent.includes('Livro III'));
    A.deepEqual(await other(),afterBook,'abrir capítulo não altera progresso');
    const nextIndex=await p.locator('#page').evaluate(el=>el.selectedIndex+1);
    await p.locator('#page').selectOption(String(nextIndex));
    const newSection=(await last()).section;
    A.notEqual(newSection,section,'selecionar outra seção substitui o ponto de leitura');
    await home();await click(cta);await p.waitForURL('**/livros-agu.html?livro='+book+'&secao='+newSection);
    await p.waitForFunction(i=>Number(document.querySelector('#page')?.value)===i,nextIndex);
    await go('?abrir=lei&norma=CF88&dispositivo='+encodeURIComponent(unit)+'&painel=texto');
    A.equal((await last()).id,unit);A.equal((await last()).kind,'law');
    await home();A.match(await label.innerText(),/Art. 31/i);
    await click(cta);A.equal(await p.evaluate(()=>AGULegal.peek().unit),unit);
    await go('?abrir=praticar&tema='+encodeURIComponent('PC/Tutela provisória'));
    A.equal((await last()).kind,'quiz');
    const q=await last(),question=await p.locator('.question-title').innerText();
    await home();A.match(await label.innerText(),/Tutela provisória/);
    await click(cta);A.equal(await p.locator('.question-title').innerText(),question);
    A.deepEqual(await last(),q);
    await go('?abrir=baralhos&tema=CIV-18');
    A.equal((await last()).id,'CIV-18');
    await home();A.match(await label.innerText(),/Obrigações/);
    await click(cta);await p.waitForURL('**/?abrir=baralhos&tema=CIV-18');
    await click(p.getByRole('button',{name:'Estudar baralho',exact:true}));
    const s=await p.evaluate(()=>AGUReview.deckSession());A.equal(s.code,'CIV-18');
    A.equal((await last()).kind,'deckSession');
    await home();await click(cta);A.deepEqual(await p.evaluate(()=>AGUReview.deckSession()),s);
    A.equal(await p.evaluate(()=>AGUReview.attemptsInfo().length),0);
    A.equal(await p.evaluate(()=>AGUStudy.peek().sessions[0].id),legacy);
    await home();const prior=await last();
    await p.evaluate(()=>{switchDemo();startQuiz('ADM/Atos administrativos')});
    A.deepEqual(await last(),prior,'demonstração não substitui o último ponto real');
    await p.evaluate(k=>localStorage.setItem(k,'{inválido'),key);await home();
    A.equal(await cta.isVisible(),true);A.deepEqual(errors,[]);
    console.log('RETOMAR01_BROWSER_OK',width,live?'Pages':'local');
   }finally{await ctx.close()}
  }
 }finally{await browser.close();if(!live)server.close()}
})().catch(e=>{server.close();console.error(e);process.exitCode=1});
