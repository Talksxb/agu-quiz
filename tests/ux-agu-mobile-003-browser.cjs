/* UX-AGU-MOBILE-003 — regressão em navegador, dados sintéticos e CSS de comparação. */
'use strict';
async function openHomeTools(page){
 const panel=page.locator('#agu-home-tools');
 if(await panel.count() && await panel.getAttribute('open')===null)await panel.locator('summary').click();
}

const {chromium}=require('playwright'),axe=require('axe-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const strictAxe=require('./ux-agu-aud-001-axe-recheck.cjs');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'artifacts-ux-agu-mobile-003');
const old=fs.readFileSync(path.join(ROOT,'interface-agu.css'));
assert.equal(crypto.createHash('sha1').update('blob '+old.length+'\0').update(old).digest('hex'),'3c28d5def2310e374912e6eebbbdef51a055a3e6','CSS MOBILE-002 intacto');
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''),file=path.resolve(ROOT,rel||'index.html');
 if(!file.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end('forbidden')}
 fs.readFile(file,(e,b)=>{res.writeHead(e?404:200,{'content-type':({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'})[path.extname(file)]||'application/javascript; charset=utf-8','cache-control':'no-store'});res.end(e?'missing':b)});
});
async function main(){
 fs.mkdirSync(OUT,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 let before;const results=[];
 try{
 for(const [width,baseline] of [[390,true],...[320,390,430,768,980,1100,1280].map(w=>[w,false])]){
  const touch=width<=1100,ctx=await browser.newContext({viewport:{width,height:900},hasTouch:touch,isMobile:touch,reducedMotion:'reduce',colorScheme:'light',timezoneId:'America/Sao_Paulo'});
  const p=await ctx.newPage(),errors=[],scans=[],prefix=baseline?'antes':'depois';p.on('pageerror',e=>errors.push(e.message));
  if(baseline)await p.route(u=>u.pathname.endsWith('/interface-agu-mobile-003.css'),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  const shot=async(label,selector)=>{await p.locator(selector).first().evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));await p.screenshot({path:path.join(OUT,prefix+'-'+label+'-'+width+'.png')})};
  const flow=async label=>{const g=await p.evaluate(()=>({w:innerWidth,s:document.documentElement.scrollWidth}));assert.ok(g.s<=g.w+2,label+' overflow '+width+' '+JSON.stringify(g))};
  const scan=async(label,root)=>{if(baseline)return;await flow(label);
   if(!await p.evaluate(()=>typeof axe!=='undefined'))await p.addScriptTag({content:axe.source});
   const report=await p.evaluate(async root=>{const r=await axe.run(document.querySelector(root),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))}},root);
   assert.deepEqual(report.violations,[],label+' violações '+width);
   const checked=await strictAxe.recheck(p,root,report,'mobile003-'+label,width);
   assert.deepEqual(checked.unresolved,[],label+' inconclusivos '+width);scans.push({label,targets:checked.targets,passed:checked.passed,unresolved:checked.unresolved.length});
  };
  const zoom=async fn=>{const n=await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize)),style=await p.addStyleTag({content:':root{font-size:200% !important}'});try{assert.ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))>=n*1.99);await fn()}finally{await style.evaluate(e=>e.remove())}};
  await p.goto(base);await openHomeTools(p);await p.locator('.today-summary').waitFor();
  const home=await p.locator('.today-summary').evaluate(e=>({height:e.getBoundingClientRect().height,labels:[...e.querySelectorAll('p')].map(x=>x.innerText.replace(/\s+/g,' ')),font:parseFloat(getComputedStyle(e.querySelector('p')).fontSize)}));
  assert.equal(home.labels.length,3);await shot('home','.today-summary');
  await scan('home','#main');if(!baseline)await zoom(()=>scan('home-200','#main'));
  const device='L9784:art50:p1';
  await p.goto(new URL('?abrir=lei&norma=L9784&dispositivo='+device,base).href);await p.locator('#agu-reader').waitFor();
  await p.evaluate(d=>{AGULegal.tab('estudo');AGUStudy.start(d);render()},device);
  const stage=p.locator('[data-agu-study-stage="norma"]');await stage.waitFor({state:'visible'});
  const integrated=await p.locator('.agu-related .agu-ctx-box').last().evaluate(e=>({height:e.getBoundingClientRect().height,text:e.innerText,font:parseFloat(getComputedStyle(e.querySelector('p')).fontSize)}));
  const snap=await p.evaluate(()=>JSON.stringify(AGUStudy.peek()));
  await shot('integrado','.agu-study-notebook');
  await scan('integrado','.agu-related');if(!baseline)await zoom(()=>scan('integrado-200','.agu-related'));
  assert.equal(await p.evaluate(()=>JSON.stringify(AGUStudy.peek())),snap,'leitura/zoom não alteram sessão');
  await p.evaluate(()=>{AGUStudy.finish();render()});
  assert.match(await p.locator('.agu-related').innerText(),/Concluída/);
  assert.equal(await p.evaluate(()=>AGUStudy.peek().sessions.at(-1).status),'concluida');
  await p.evaluate(d=>{AGUCaderno.create({deviceId:d,title:'Registro sintético MOB-06',content:'Hipótese de teste sem dados reais.',type:'hipotese',stage:'hipotese'});AGULegal.tab('caderno')},device);
  await p.locator('#ctx-title').waitFor({state:'visible'});
  const notebook=await p.locator('#ctx-title').evaluate(e=>{const box=e.closest('.agu-ctx-box');return {height:box.getBoundingClientRect().height,text:box.innerText,font:parseFloat(getComputedStyle(e).fontSize)}});
  assert.match(await p.locator('.agu-related').innerText(),/Registro manual/);
  const state=await p.evaluate(()=>JSON.stringify(AGUCaderno.peek()));
  await shot('caderno','#ctx-title');
  await scan('caderno','.agu-related');if(!baseline)await zoom(()=>scan('caderno-200','.agu-related'));
  assert.equal(await p.evaluate(()=>JSON.stringify(AGUCaderno.peek())),state);
  assert.equal(await p.evaluate(()=>AGUCaderno.peek().records.at(-1).origin),'manual');
  if(!baseline){const edit=p.getByRole('button',{name:'Editar',exact:true}).first();await edit.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'ctx-title');await p.getByRole('button',{name:'Cancelar edição',exact:true}).press('Enter');assert.equal(await p.evaluate(()=>JSON.stringify(AGUCaderno.peek())),state)}
  if(baseline)before={home,integrated,notebook};
  else if(width===390){
   assert.deepEqual(home.labels,before.home.labels);assert.ok(home.font>=before.home.font-.1);
   assert.ok(home.height<before.home.height,'Home deve ocupar menos espaço: '+JSON.stringify({before:before.home.height,after:home.height}));
   assert.equal(integrated.text,before.integrated.text);assert.ok(integrated.font>=before.integrated.font-.1);assert.ok(integrated.height<=before.integrated.height+1);
   assert.equal(notebook.text,before.notebook.text);assert.ok(notebook.font>=before.notebook.font-.1);assert.ok(notebook.height<before.notebook.height);
  }
  assert.deepEqual(errors,[]);results.push({width,baseline,home,integrated,notebook,scans});await ctx.close();
 }
 fs.writeFileSync(path.join(OUT,'resultado.json'),JSON.stringify(results,null,2)+'\n');
 assert.equal(results.filter(x=>!x.baseline).length,7);assert.ok(results.filter(x=>!x.baseline).every(x=>x.scans.length===6&&x.scans.every(s=>!s.unresolved)));
 console.log('UX_AGU_MOBILE_003_OK',JSON.stringify({profiles:7,scans:42,unresolved:0,physicalAndroid:false,talkBackPhysical:false}));
 }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error('UX_AGU_MOBILE_003_FAIL',e.stack||e);process.exitCode=1;server.close()});
