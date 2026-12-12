'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright'),{server}=require('./aud-ux-browser-utils.cjs');
const root=path.resolve(__dirname,'..'),file='casos-agu.html',legacy='mp-1405-2026';
const key='agu_quiz_mvp1_2026',date='2026-12-11T18:00:00Z';
const seeded=JSON.stringify({version:1,created:date,topic:{},answers:[{id:'radar-sintetico',question:'s10pc05',topic:'PC/Processo',date,correct:true}],sessions:[],reviews:[],notebook:[],seed:false});
const cases=[
 {id:'ret-radar-001-a',unit:'L9784:art14:caput',norm:'L9784',title:'A atribuição acompanha o cargo?',sha:'b3887af4958b7e7f88ce34044f0d0ae150f185d3563ad09e5efb5afcde6b64b1',sources:[
  'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13199.htm',
  'https://www.planalto.gov.br/ccivil_03/leis/l9784.htm'
 ]},
 {id:'ret-radar-001-b',unit:'LC73:art40:p2',norm:'LC73',title:'A manifestação obrigava quem?',sha:'1b5f385f0088de26e8edef20435d47fb31a31aacc211a83bafe061c6f92fa59d',sources:[
  'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=10/06/2026&jornal=515&pagina=32',
  'https://www.gov.br/agu/pt-br/composicao/cgu/cgu/onsagu',
  'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12540.htm'
 ]}
];
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const local=fs.readFileSync(path.join(root,file)),html=local.toString('utf8');
A.doesNotMatch(html,/VARIANTE|Controle sintético/);
for(const [id,digest] of [[legacy,'958ca513da2225c0d641c3172386cd938b7e375c4a61cf86144827604f44323a'],...cases.map(c=>[c.id,c.sha])]){
 const m=[...html.matchAll(new RegExp('<article id="'+id+'"(?: [^>]*)?>[\\s\\S]*?</article>','g'))];
 A.equal(m.length,1,id);
 A.equal(sha(m[0][0]),digest,'caso congelado: '+id);
}

(async()=>{
 const live=process.env.AGU_RET_RADAR_URL;
 if(live) A.equal(live,'https://talksxb.github.io/agu-quiz/');
 const localServer=live?null:await server(root),base=live||localServer.base;
 const route=(name='')=>new URL(name,base).href;
 let browser;
 try{
  if(live){
   let err;
   for(let i=0;i<12;i++){
    try{
     const r=await fetch(route(file+'?ret-radar='+Date.now()),{cache:'no-store',signal:AbortSignal.timeout(12000)});
     A.equal(r.status,200);
     A.deepEqual(Buffer.from(await r.arrayBuffer()),local,'corpo HTTPS igual ao checkout');
     err=undefined;break;
    }catch(e){err=e;if(i<11)await new Promise(r=>setTimeout(r,2500));}
   }
   if(err)throw err;
   console.log('RET_RADAR_001_PAGES_BYTES_OK',1,sha(local));
  }
  browser=await chromium.launch({headless:true,executablePath:process.env.AGU_CHROMIUM_BIN,args:['--no-sandbox']});
  for(const width of [320,390,430,1280]){
   const mobile=width<500,c=await browser.newContext({viewport:{width,height:850},hasTouch:mobile,isMobile:mobile});
   const p=await c.newPage(),errors=[];
   try{
    p.on('pageerror',e=>errors.push(String(e)));
    await p.addInitScript(({key,seeded})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,seeded)},{key,seeded});
    await p.goto(route('?abrir=praticar'));
    await p.getByRole('link',{name:'Casos da AGU',exact:true}).click();
    A.equal(await p.locator('article').first().getAttribute('id'),legacy);
    A.equal(await p.locator('article[id^="ret-radar-001-"]').count(),2);
    const start=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>key!=='agu_ultimo_estudo_v1')));
    A.equal(start[key],seeded);
    for(const entry of cases){
     const article=p.locator('#'+entry.id),answer=article.locator('details'),cta=answer.locator('summary');
     A.equal(await article.locator('h2').textContent(),entry.title);
     A.equal(await cta.textContent(),'Conferir resposta comentada');
     A.equal(await answer.evaluate(x=>x.open),false);
     A.equal(await answer.locator('p').first().isVisible(),false);
     if(mobile)await cta.tap();else await cta.press('Enter');
     A.equal(await answer.evaluate(x=>x.open),true);
     A.equal(await answer.locator('p').first().isVisible(),true);
     const all=await answer.locator('a').evaluateAll(xs=>xs.map(x=>x.href));
     const reader=route('index.html?'+new URLSearchParams({abrir:'lei',norma:entry.norm,dispositivo:entry.unit,painel:'texto'}));
     A.deepEqual(all,[...entry.sources,reader]);
     if(mobile)await cta.tap();else await cta.press('Enter');
     A.equal(await answer.evaluate(x=>x.open),false);
     A.equal(await answer.locator('p').first().isVisible(),false);
     await p.goto(route(file+'#'+entry.id));
     A.equal(new URL(p.url()).hash,'#'+entry.id);
     A(await article.isVisible());
     if(width===390){
      const ref=await c.newPage();
      try{
       await ref.goto(reader);
       await ref.locator('#agu-reader .agu-document').waitFor();
       A.equal(await ref.evaluate(()=>AGULegal.peek().unit),entry.unit);
       A.equal(await ref.evaluate(k=>localStorage.getItem(k),key),seeded);
      }finally{await ref.close();}
     }
    }
    const after=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([key])=>key!=='agu_ultimo_estudo_v1')));
    // Navegar ao leitor pode registrar o dispositivo aberto, mas não mexe no histórico de estudo.
    if(width===390){delete start.agu_leitor_juridico_s13_v1;delete after.agu_leitor_juridico_s13_v1;}
    A.deepEqual(after,start);
    A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    await p.getByRole('link',{name:/Voltar a Praticar/}).click();
    await p.getByRole('heading',{name:'Treino estilo Cebraspe'}).waitFor();
    A.equal(await p.evaluate(k=>localStorage.getItem(k),key),seeded);
    A.deepEqual(errors,[]);
    console.log('RET_RADAR_001_BROWSER_OK',width,live?'Pages':'local',2);
   }finally{await c.close();}
  }
 }finally{await browser?.close();localServer?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
