'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{chromium}=require('playwright'),axe=require('axe-core');
const root=path.resolve(__dirname,'..'),extra=true,out=path.resolve(process.env.AGU_UI_PROOF||path.join(__dirname,'artifacts-ux-controles01'));
const type={html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',css:'text/css;charset=utf-8',json:'application/json',svg:'image/svg+xml',png:'image/png'};
const server=http.createServer((req,res)=>{try{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html';
 if(rel.split('/').some(x=>x==='..'||x.startsWith('.')))return res.writeHead(404).end();
 const file=path.join(root,rel);
 res.writeHead(200,{'Content-Type':type[path.extname(rel).slice(1)]||'application/octet-stream','Cache-Control':'no-store'}).end(fs.readFileSync(file));
}catch{res.writeHead(404).end();}});
const cases=[
 ['inicio','index.html',p=>p.getByRole('button',{name:'Continuar estudo',exact:true}).or(p.getByRole('button',{name:'Começar estudo',exact:true})).or(p.locator('#main button.primary').first()).first()],
 ['sessao','sessao-enap-pc16.html',p=>p.getByRole('link',{name:'Investigar o caso',exact:true})],
 ['leitor','livros-agu.html?livro=civ-volume-3',p=>p.getByRole('button',{name:'Revisar cartões deste capítulo',exact:true}).first()],
 ['baralho','index.html?abrir=baralhos&tema=PC-16',p=>p.getByRole('button',{name:'Estudar baralho',exact:true})],
 ['praticar','index.html?abrir=praticar&tema=PC%2FTutela%20provis%C3%B3ria',p=>p.getByRole('button',{name:'Conferir resposta',exact:true})]
];
const safe=()=>(Object.fromEntries(Object.entries(localStorage).filter(([key])=>key!=='agu_ultimo_estudo_v1')));
const result=[];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 fs.mkdirSync(out,{recursive:true});
 const base=process.env.AGU_UX_CONTROLES_URL||'http://127.0.0.1:'+server.address().port+'/';
 if(process.env.AGU_UX_CONTROLES_URL){
  A.equal(base,'https://talksxb.github.io/agu-quiz/');
  const fixture=require('./fixtures/ux-controles01.json'),aa=require('./fixtures/ux-aa01-projection.json');
  const payment=require('./fixtures/civ-pag03-projection.json').files;
  const restorePayment=require('./civ-pag03-historico.cjs');
  const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
  let err;
  for(let tries=0;tries<12;tries++){
   try{
    await Promise.all(Object.entries(fixture.files).map(async ([file,original])=>{
     const historical=aa[file]?.after||original;
     const layer=payment[file];
     const local=layer&&fs.readFileSync(path.join(root,file),'utf8');
     const revised=local&&local.includes(layer.marker);
     // A restituição autentica todas as camadas e o snapshot histórico.
     if(revised)A.equal(hash(restorePayment(local,file)),historical,'restituição da base de controles '+file);
     const want=revised?hash(local):historical;
     const u=new URL(file,base);u.searchParams.set('uxControls',want.slice(0,14));
     const response=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(response.status,200,file);const bytes=Buffer.from(await response.arrayBuffer());
     A.equal(hash(bytes),want,file);
    }));err=undefined;break;
   }catch(e){err=e;await new Promise(r=>setTimeout(r,2500));}
  }
  if(err)throw err;
  console.log('UX_CONTROLES01_PAGES_BYTES_OK',Object.keys(fixture.files).length);
 }
 const b=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{
  for(const [w,h] of [[320,568],[390,820],[430,850],[1280,850]]){
   for(const [id,url,selector] of cases){
    const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<=430,hasTouch:w<=430,reducedMotion:'reduce'});
    try{
     const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
     await p.goto(base+url); await p.evaluate(()=>document.fonts.ready);
     const action=selector(p);
     await action.waitFor();
     if(id==='praticar'){await p.locator('.options .option').first().click();A(await action.isEnabled());}
     // O leitor original guarda a seção quando rolamos; não é efeito da cor.
     if(id==='leitor'){await action.scrollIntoViewIfNeeded();await p.waitForFunction(()=>Boolean(localStorage.getItem('agu_livros_reader_v1')), {timeout:4000});}
     const before=await p.evaluate(safe);
     if(process.env.AGU_UI_SCREEN==='1')await p.screenshot({path:path.join(out,id+'-'+w+'.png'),animations:'disabled'});
     const m=await action.evaluate(x=>{
      const s=getComputedStyle(x), d=x.getBoundingClientRect(),main=document.querySelector('#main,main,.wrap');
      return {text:x.innerText,classes:x.className,colour:s.color,bg:s.backgroundColor,border:s.borderColor,radius:s.borderRadius,height:d.height,width:d.width,top:d.top,bottom:d.bottom,body:getComputedStyle(document.body).backgroundColor,main:main?.id,overflow:document.documentElement.scrollWidth>innerWidth+1};
     });
     A.deepEqual(errs,[]);A(!m.overflow);A.deepEqual(await p.evaluate(safe),before);
     if(extra){
      A.equal(m.bg,'rgb(99, 60, 105)',id+' ação principal usa a mesma cor');
      A.equal(m.colour,'rgb(255, 255, 255)',id+' texto da ação');
      A.equal(m.radius,'10px',id+' raio');
      A.ok(m.height>=44,id+' alvo de toque');
      await p.addScriptTag({content:axe.source});
      const scan=await p.evaluate(async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return a.violations.map(x=>x.id);});
      A.deepEqual(scan,[],id+' violações automatizadas');
      await p.evaluate(()=>document.documentElement.style.fontSize='200%');
      A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' reflow a 200% antes de agir');
      await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(id==='baralho'){
       const dock=await p.locator('.side').boundingBox();if(w<=430){A(m.bottom<=dock.y-8,'controle não encobre a barra');A(m.top>=0,'controle sem rolar');}
       A.equal(await p.getByRole('link',{name:'Ler o capítulo',exact:true}).count(),1);
       A.equal(await p.getByRole('link',{name:'Praticar questões',exact:true}).count(),1);
      }
      if(id==='leitor'){await action.press('Enter');await p.getByRole('heading',{name:'Revisar · Capítulo 1',exact:true}).waitFor();A.equal(await p.locator('#review-list button[data-card-id]').count(),8);}
      if(id==='sessao'){
       const nav=p.getByRole('navigation',{name:'Caminhos de estudo'});
       A.equal(await nav.getByRole('link').count(),4);
       if(w<=430){
        const view=await action.evaluate(el=>{
         const d=el.getBoundingClientRect(),v=visualViewport;
         return {top:d.top,bottom:d.bottom,screenTop:v.offsetTop,screenBottom:v.offsetTop+v.height,y:scrollY,hit:el.contains(document.elementFromPoint(d.left+d.width/2,d.top+d.height/2))};
        });
        A.ok(view.top>=view.screenTop&&view.bottom<=Math.min(h,view.screenBottom)&&view.y===0&&view.hit,'ação principal na primeira tela, sem sobreposição: '+JSON.stringify({w,h,...view}));
       }
       const practice=require('../dados/evo-sessoes-enap.json').find(x=>x.slug==='sessao-enap-pc16');
       A.equal(await p.locator('#hipotese p.study-case').innerText(),practice.case);
       A.equal(await p.locator('main > p.study-case').count(),0);
       await action.press('Enter');
       A.equal(new URL(p.url()).hash,'#hipotese');
       A.ok(await p.locator('#hipotese').evaluate(el=>document.activeElement===el),'foco após saltar para o enunciado');
       A.deepEqual(await p.evaluate(safe),before,'abrir caso não grava histórico');
       const topics=p.getByRole('navigation',{name:'Matérias'});
       A.equal(await topics.getByRole('link').count(),4);
       A.equal(await topics.locator('[aria-current=page]').innerText(),'Processo Civil');
       A.equal(await topics.getByRole('link',{name:'Próxima matéria: Administrativo',exact:true}).innerText(),'Administrativo');
       const cta=p.locator('.links a.cta').first();
       A.deepEqual(await cta.evaluate(el=>{const c=getComputedStyle(el);return [c.color,c.backgroundColor,c.borderRadius]}),[m.colour,m.bg,m.radius]);
       await nav.getByRole('link',{name:'Revisar e retomar'}).press('Enter');
       await p.getByRole('heading',{name:'Flashcards do tema',exact:true}).waitFor();
       A.deepEqual(await p.evaluate(safe),before,'só navegar não grava histórico');
      }
      await p.evaluate(()=>document.documentElement.style.fontSize='200%');
      A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' reflow a 200%');
     }
     result.push({viewport:w,viewportHeight:h,id,...m});
    }finally{await c.close()}
   }
  }
  console.log('UX_CONTROLES01_BROWSER_OK',JSON.stringify(result));
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
