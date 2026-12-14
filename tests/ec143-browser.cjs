'use strict';
const {chromium}=require('playwright'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),readerKey='agu_leitor_juridico_s13_v1',booksKey='agu_livros_reader_v1';
const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json'};
const S=http.createServer((req,res)=>{const url=new URL(req.url,'http://local'),name=url.pathname.replace(/^\//,'')||'index.html',f=path.resolve(R,name);
 if(!f.startsWith(R+'/'))return res.writeHead(403).end();
 fs.readFile(f,(err,data)=>res.writeHead(err?404:200,{'content-type':mime[path.extname(name).slice(1)]??'application/octet-stream'}).end(data));});
const lawCases=[
 ['CF88:art109:p2',1,/ato ou o fato/],['CF88:art100:p5-B:II',1,/verificação e saneamento/],
 ['CF88:art165-B:caput',1,/Conselho Federal de Governança Fiscal/],['CF88:art165-B:X',2,/Defensor Público-Geral/],
 ['CF88:art166:p24',2,/redução decorrente/],['CF88:art212-A:XV',2,/2027, no mínimo 8%/],
 ['CF88:adct126:I:a',3,/Revogado segundo a fonte/],['CF88:adct126A:II',3,/cessará a incidência/]
];
const bookCases=[
 ['pc-volume-1','pc-volume-1-cap-03-s3',5,/O Distrito Federal saiu como opção constitucional autônoma/,'0.2'],
 ['pc-volume-3','pc-volume-3-pc-22',2,/Três perguntas depois de identificar o precatório/,'0.4'],
 ['pc-volume-3','pc-volume-3-pc-22-b',3,/Atualização e limites/,'0.4'],
 ['con-v5','con-v5-cap-09',1,/A exceção tem objeto específico/,'1.0'],
 ['con-v5','con-v5-cap-11',3,/O DF deixou de ser opção constitucional autônoma/,'1.0'],
 ['con-v5','con-v5-cap-14',6,/Quem pode provocar o incidente no regime de transição/,'1.0']
];
const state0={
 'pc-volume-1':{done:[1],page:5,sectionId:'pc-volume-1-cap-03-s3',updated:'2026-12-12T15:00:00Z',methodEdition:'0.2'},
 'pc-volume-3':{done:[1],page:2,sectionId:'pc-volume-3-pc-22',updated:'2026-12-12T15:00:00Z',methodEdition:'0.4'},
 'con-v5':{done:[1],page:3,sectionId:'con-v5-cap-11',updated:'2026-12-12T15:00:00Z',methodEdition:'1.0'},
 'adm-53':{done:[0],page:2,updated:'2026-12-12T15:00:00Z'}
};
(async()=>{
 const publicUrl=process.env.AGU_EC143_URL;
 if(!publicUrl)await new Promise(r=>S.listen(0,'127.0.0.1',r));
 const base=publicUrl||'http://127.0.0.1:'+S.address().port+'/';
 if(publicUrl){
  A.equal(base,'https://talksxb.github.io/agu-quiz/');
  const release=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(path.join(__dirname,'fixtures/ec143-projection.json.gz')))).release;
  const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex');
  let last;
  for(let tries=0;tries<14;tries++){
   try{
    await Promise.all(Object.keys(release).map(async f=>{
     const expected=sha(fs.readFileSync(path.join(R,f)));
     const r=await fetch(new URL(f+'?ec143='+expected.slice(0,16),base),{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200,f);A.equal(sha(Buffer.from(await r.arrayBuffer())),expected,f);
    }));
    last=null;break;
   }catch(e){last=e;await new Promise(r=>setTimeout(r,2500))}
  }
  if(last)throw last;
  console.log('EC143_PAGES_BYTES_OK',Object.keys(release).length);
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
 try{await Promise.all([320,390,430,1280].map(async width=>{
  const c=await b.newContext({viewport:{width,height:860},isMobile:width<600,hasTouch:width<600,ignoreHTTPSErrors:process.env.AGU_EC143_PROXY==="1",reducedMotion:'reduce'}), page=await c.newPage(),err=[],rqs=[];
  page.on('pageerror',e=>err.push(e.message));page.on('request',r=>rqs.push(r.url()));
  await page.addInitScript(({k,data})=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(data));},{k:booksKey,data:state0});
  const root=page.locator('#agu-reader .agu-document'), cur=()=>page.evaluate(()=>AGULegal.peek());
  const linkSource=()=>root.getByRole('link',{name:'Abrir edição-base da Câmara (EC 142)',exact:true});
  const oldCTA=()=>root.getByRole('link',{name:'Abrir texto oficial completo da norma',exact:true});
  const loi=(device,norm='CF88')=>base+'?'+new URLSearchParams({abrir:'lei',norma:norm,dispositivo:device,painel:'texto'});
  for(const [id,pg,exp] of lawCases){
   await page.goto(loi(id),{waitUntil:'domcontentloaded'});
   A.equal((await cur()).unit,id);
   A.match(await root.locator('.agu-unit.selected').innerText(),exp);
   const dou=root.getByRole('link',{name:'Alteração oficial da EC 143 (DOU 233-F, p. '+pg+')',exact:true});
   const url=new URL(await dou.getAttribute('href'));
   A.equal(url.hostname,'pesquisa.in.gov.br');A.equal(url.searchParams.get('jornal'),'613');A.equal(url.searchParams.get('pagina'),String(pg));
   A.equal(new URL(await linkSource().getAttribute('href')).hostname,'www2.camara.leg.br');A.equal(await oldCTA().count(),0);
  }
  await page.evaluate(k=>{const d=JSON.parse(localStorage.getItem(k));d.notes['CF88:adct126A:II']='nota sintética';localStorage.setItem(k,JSON.stringify(d));},readerKey);
  await page.reload({waitUntil:'domcontentloaded'});A.equal((await cur()).notes['CF88:adct126A:II'],'nota sintética');
  await page.goto(loi('CF88:art1:caput'),{waitUntil:'domcontentloaded'});
  A.equal(await linkSource().count(),1);A.equal(await root.getByRole('link',{name:/Alteração oficial da EC 143/}).count(),0);
  A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('ADCT 126-A');return AGULegal.peek().article}),'CF88:adct126A');
  A.equal(await page.evaluate(()=>{AGULegal.gotoArticle('CF 164-B');return AGULegal.peek().article}),'CF88:art164-B');
  await page.goto(loi('LC73:art4:caput','LC73'),{waitUntil:'domcontentloaded'});await oldCTA().waitFor();A.equal(await linkSource().count(),0);
  await page.goto(loi('L13303:art1:caput','L13303'),{waitUntil:'domcontentloaded'});
  await oldCTA().waitFor();
  A.equal((await cur()).unit,'L13303:art1:caput');
  A.equal(await root.getByRole('link',{name:/Alteração oficial da EC 143/}).count(),0);
  A.ok(await page.evaluate(()=>Array.from(document.scripts).some(s=>s.src.includes('leitor-consolidacao.js?v=20261213-leitor-aa02'))));

  for(const [id,section,i,exp,edition] of bookCases){
   await page.goto(base+'livros-agu.html?'+new URLSearchParams({livro:id,secao:section}));
   await page.waitForFunction(([id,i])=>document.getElementById('book')?.dataset.chapterId===id&&Number(document.getElementById('page').value)===i,[id,i]);
   A.equal(await page.evaluate(()=>AGUMethod.edition()),edition);
   A.match(await page.locator('#read-full #'+section).innerText(),exp);
   if(id==='pc-volume-3'&&i===2)A.equal(await page.locator('#read-full #'+section).getByText('Mapa de decisão · quando requisitar e por qual via?',{exact:true}).count(),1);
   A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  A.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),booksKey),state0);
  A.equal(rqs.filter(x=>x.includes('/livros/respostas/')).length,0);
  A.deepEqual(err,[]);console.log('EC143_FINAL_BROWSER_OK',width,lawCases.length,bookCases.length,'DOU por página, sem troca de edição de progresso, sem gabarito automático');
  await c.close();
 }));}finally{await b.close();S.close();}
})().catch(e=>{console.error(e);S.close();process.exitCode=1});
