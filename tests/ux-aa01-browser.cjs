'use strict';
const A=require('node:assert/strict'), {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const root=path.resolve(__dirname,'..'), after=true, baseUrl=process.env.AGU_AA_URL;
const fixture=require('./fixtures/ux-aa01-projection.json'), C=require('node:crypto');
const normal='agu_livros_reader_v1',prefs='agu_livros_display_v1',review='agu_quiz_revisao_inteligente_v1';
const two={ 'civ-volume-3':{page:1,done:[0],updated:'2026-12-11T08:00:00.000Z',preferences:{size:22,height:1.95}}, 'con-v2':{page:1,done:[0],updated:'2026-12-10T08:00:00.000Z',preferences:{size:24,height:1.65}} };
const types={html:'text/html',js:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),q=u.pathname.split('/').filter(Boolean);if(!q.length||q.some(p=>p.startsWith('.')))return res.writeHead(403).end();const file=path.join(root,...q);fs.readFile(file,(e,b)=>{if(e){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':(types[path.extname(file).slice(1)]||'application/octet-stream')+';charset=utf-8','Cache-Control':'no-store'}).end(b)})});
const willSet=(page,id,v)=>page.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},v);
const take=page=>page.evaluate(([n,p,r])=>({
 size:parseFloat(document.documentElement.style.getPropertyValue('--reading-size')),
 height:parseFloat(document.documentElement.style.getPropertyValue('--reading-height')),
 store:JSON.parse(localStorage.getItem(n)||'{}'),pref:localStorage.getItem(p),raw:localStorage.getItem(n),
 review:localStorage.getItem(r),w:innerWidth,visible:document.documentElement.scrollWidth<=innerWidth+1
}),[normal,prefs,review]);
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=baseUrl||'http://127.0.0.1:'+server.address().port+'/';
 if(baseUrl){
  A.equal(baseUrl,'https://talksxb.github.io/agu-quiz/');
  let failure;
  for(let round=0;round<15;round++){
   try{
    await Promise.all(Object.entries(fixture).map(async([file,{after:sum}])=>{
     const u=new URL(file,baseUrl);u.searchParams.set('uxAa',sum.slice(0,14));
     const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(10000)});
     A.equal(r.status,200,file);
     const actual=require('./civ-pag03-historico.cjs')(Buffer.from(await r.arrayBuffer()),file);
     A.equal(C.createHash('sha256').update(actual).digest('hex'),sum,file);
    }));
    failure=null;break;
   }catch(e){failure=e;await new Promise(r=>setTimeout(r,3000));}
  }
  if(failure)throw failure;
  console.log('UX_AA01_PAGES_BYTES_OK',Object.keys(fixture).length);
 }
 const launch={executablePath:process.env.AGU_CHROMIUM_BIN,headless:true,args:['--no-sandbox']};
 
 const b=await chromium.launch(launch);
 try{
  for(const width of [320,390,430,1280]){
   const mobile=width<500,c=await b.newContext({viewport:{width,height:width===320?568:830},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
   try{
    const page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(({n,data,r})=>{
     if(!localStorage.getItem(n))localStorage.setItem(n,JSON.stringify(data));
     if(!localStorage.getItem(r))localStorage.setItem(r,JSON.stringify({schema:'agu-review-v1',attempts:[],cards:{},aguSentinela:'sintético'}));
    },{n:normal,data:two,r:review});
    const load=async(id,section)=>{
     await page.goto(base+'livros-agu.html?livro='+id+(section?'&secao='+encodeURIComponent(section):''));
     await page.locator('#book[data-chapter-id="'+id+'"] #read-full .method-section').first().waitFor({state:'attached'});
     await page.waitForFunction(()=>Boolean(document.documentElement.style.getPropertyValue('--reading-size')));
     return take(page);
    };
    const conBefore=await load('con-v2'), start=await load('civ-volume-3');
    A.deepEqual([conBefore.size,conBefore.height,start.size,start.height],[24,1.65,22,1.95]);
    A.equal(start.pref,null);
    const aa=page.locator('#ux-book-aa');
    const label=after?'Aa: ajustar leitura':'Aa';
    A.equal(await page.getByRole('button',{name:label,exact:true}).count(),1);
    A.equal(await aa.innerText(),label,'o texto visível também dá nome ao botão');
    const tap=await aa.boundingBox();
    A.ok(tap&&tap.width>=44&&tap.height>=44,'alvo de toque de 44 px');
    if(after){
     await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
     const check=await page.evaluate(async()=>{
      const r=await axe.run('#ux-book-aa',{runOnly:['label-content-name-mismatch','button-name']});
      return {violations:r.violations.map(v=>v.id),incomplete:r.incomplete.map(v=>v.id),namePassed:r.passes.some(v=>v.id==='button-name')};
     });
     A.deepEqual(check,{violations:[],incomplete:[],namePassed:true},'nome de botão sem divergências ou revisão manual pendente');
    }
    if(mobile)await aa.tap();else await aa.press('Enter');
    await page.locator('#reading-size').waitFor({state:'visible'});
    A.ok(await page.locator('#reading-size').evaluate(e=>document.activeElement===e));
    const settled=await take(page);
    await willSet(page,'reading-size','26');await willSet(page,'reading-height','2.1');
    const changed=await take(page);A.deepEqual([changed.size,changed.height],[26,2.1]);
    const across=await load('con-v2');
    A.deepEqual([across.size,across.height],after?[26,2.1]:[24,1.65]);
    const fresh=await load('pc-volume-1');A.deepEqual([fresh.size,fresh.height],after?[26,2.1]:[20,1.85]);
    if(after){
     A.equal(changed.raw,settled.raw,'deslizar tipografia não regrava o progresso');
     A.deepEqual(JSON.parse(changed.pref),{size:26,height:2.1});
     A.deepEqual(across.store['con-v2'].preferences,two['con-v2'].preferences);
     A.deepEqual(fresh.store['civ-volume-3'].preferences,two['civ-volume-3'].preferences);
    }
    const returned=await load('civ-volume-3');
    A.deepEqual([returned.size,returned.height],[26,2.1]);
    A.equal(returned.review,start.review);
    A.deepEqual(returned.store['con-v2'].done,two['con-v2'].done);
    A.deepEqual(returned.store['civ-volume-3'].done,two['civ-volume-3'].done);
    if(after){
     await page.reload();await page.locator('#book[data-chapter-id="civ-volume-3"] #read-full .method-section').first().waitFor({state:'attached'});
     const re=await take(page);A.deepEqual([re.size,re.height],[26,2.1]);
     await load('civ-volume-3','civ-volume-3-cap-01-s12');
     const rs=page.locator('#civ-volume-3-cap-01-s12').getByRole('button',{name:'Revisar cartões deste capítulo',exact:true});
     await rs.press('Enter');
     await page.getByRole('heading',{name:'Revisar · Capítulo 1',exact:true}).waitFor();
     A.equal(await page.locator('#review-list button[data-card-id]').count(),8);
     A.deepEqual([(await take(page)).size,(await take(page)).height],[26,2.1]);
     await page.locator('#civ-review-return').press('Enter');
     A.ok(await page.locator('#civ-volume-3-cap-01-s12').evaluate(el=>document.activeElement===el));
     A.equal((await take(page)).review,start.review,'abrir e voltar sem avaliar preserva histórico de revisão');
     await page.evaluate(()=>document.documentElement.style.fontSize='200%');
     await page.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1);
     await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
     await page.evaluate(k=>localStorage.setItem(k,'{"size":"28","height":4}'),prefs);
     const bad=await load('con-v2');A.deepEqual([bad.size,bad.height],[24,1.65]);
     A.equal(bad.pref,'{"size":"28","height":4}','registro inválido ignorado sem reparo invasivo');
     const settings=page.locator('#ux-book-aa');
     if(mobile)await settings.tap();else await settings.press('Enter');
     await page.locator('#reading-size').waitFor({state:'visible'});
     await willSet(page,'reading-size','25');
     const reborn=await take(page);A.deepEqual(JSON.parse(reborn.pref),{size:25,height:1.65});
    }
    A.deepEqual(errors,[]);A(start.visible&&across.visible&&fresh.visible);
    console.log(JSON.stringify({suite:after?'AA_COMUM_OK':'AA_LEGADO_REPRODUZIDO',width,original:[start.size,start.height],ajuste:[changed.size,changed.height],outro:[across.size,across.height],novo:[fresh.size,fresh.height],volta:[returned.size,returned.height],reviewPreserved:true}));
   }finally{await c.close()}
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
