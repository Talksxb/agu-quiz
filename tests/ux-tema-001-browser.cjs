'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const restore=require('./ux-tema-001-historico.cjs'),fixture=require('./fixtures/ux-tema-001-projection.json');
const dfRestore=require('./tjdft-df001-historico.cjs'),df=require('./fixtures/tjdft-df001-projection.json');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const route=new URL(req.url,'http://127.0.0.1').pathname;
  const m=route.match(/^\/(atual|anterior|pre-df001)\/(.*)$/);
  if(!m)return res.writeHead(404).end();
  const f=path.resolve(root,decodeURIComponent(m[2]||'index.html')),rel=path.relative(root,f);
  if(!f.startsWith(root+path.sep)||rel.split(path.sep).some(x=>x.startsWith('.'))||!types[path.extname(f)]||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
  const b=fs.readFileSync(f);
  const data=m[1]==='atual'?b:m[1]==='anterior'&&fixture[rel]?restore(b.toString('utf8'),rel):df.files[rel]?dfRestore(b.toString('utf8'),rel):b;
  res.writeHead(200,{'Content-Type':types[path.extname(f)],'Cache-Control':'no-store'});
  res.end(data);
 }catch(err){res.writeHead(500).end(err.message);}
});
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const local='http://127.0.0.1:'+server.address().port+'/';
 const requested=process.env.AGU_UX_TEMA_URL;
 const base=requested?requested.replace(/\/?$/,'/'):local+'atual/';
 const browser=await chromium.launch({args:['--no-sandbox'],headless:true,executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 try{
  const results=[];
  for(const [width,height] of [[320,568],[1280,850]]){
   const ctx=await browser.newContext({viewport:{width,height},isMobile:width===320,hasTouch:width===320,reducedMotion:'reduce',timezoneId:'America/Sao_Paulo'});
   try{
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    await p.goto(base+'?abrir=baralhos&tema=PC-16',{waitUntil:'load'});
    const heading=p.getByRole('heading',{name:'Flashcards do tema',level:1,exact:true});
    const article=p.getByRole('heading',{name:'Tutela provisória e Fazenda Pública',level:2,exact:true});
    await heading.waitFor();await article.waitFor();
    A(await heading.evaluate(e=>document.activeElement===e));
    const action=p.getByRole('button',{name:'Estudar baralho',exact:true});
    const measurement=await action.evaluate(el=>{
     const r=el.getBoundingClientRect(),footer=document.querySelector('.side');
     const doc=window.visualViewport,vTop=doc?.offsetTop??0,vLeft=doc?.offsetLeft??0,vBottom=vTop+(doc?.height??innerHeight),vRight=vLeft+(doc?.width??innerWidth);
     const f=footer.getBoundingClientRect();
     const bottom=getComputedStyle(footer).position==='fixed'&&r.left<f.right&&r.right>f.left?Math.min(f.top,vBottom):vBottom;
     const points=[[r.left+8,r.top+8],[r.right-8,r.top+8],[r.left+r.width/2,r.top+r.height/2],[r.left+8,r.bottom-8],[r.right-8,r.bottom-8]];
     return {top:r.top,bottom:r.bottom,available:bottom,height:r.height,width:r.width,y:scrollY,
      inside:r.top>=vTop&&r.bottom<=bottom-8&&r.left>=vLeft&&r.right<=vRight,
      exposed:points.every(([x,y])=>el.contains(document.elementFromPoint(x,y)))};
    });
    A(measurement.inside&&measurement.exposed&&measurement.height>=44&&measurement.width>=44&&measurement.y===0,JSON.stringify(measurement));
    await p.keyboard.press('Tab');
    A(await action.evaluate(e=>document.activeElement===e&&e.matches(':focus-visible')&&getComputedStyle(e).outlineStyle!=='none'));
    A.equal(await p.locator('#agu-review-now').isVisible(),false);
    A.equal(await p.getByRole('link',{name:'Ler o capítulo',exact:true}).count(),1);
    A.equal(await p.getByRole('link',{name:'Praticar questões',exact:true}).count(),1);
    A.deepEqual(await p.evaluate(()=>({storage:Object.fromEntries(Object.entries(localStorage).filter(([key])=>key!=='agu_ultimo_estudo_v1')),deck:AGUReview.deckSession()})),{storage:{},deck:null});
    if(width===320){
     const old=await ctx.newPage();
     try{
      await old.goto(local+'anterior/');
      const prior=await old.evaluate(()=>AGUReview.page());
      await p.goto(local+'pre-df001/');
      A.equal(await p.evaluate(()=>AGUReview.page()),prior,'catálogo pré-DF001 idêntico byte a byte ao predecessor autenticado do UX-TEMA-001');
     }finally{await old.close();}
    }
    A.deepEqual(errors,[]);
    results.push({width,height,alvo:measurement,teclado:true,gravacoes:0});
   }finally{await ctx.close();}
  }
  console.log('UX_TEMA_001_BROWSER_OK',JSON.stringify(results));
 }finally{await browser.close();}
}
run().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
