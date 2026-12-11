'use strict';
const {chromium}=require('playwright'), axe=require('axe-core');
const assert=require('node:assert/strict'), fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const root=path.resolve(__dirname,'..'), out=path.resolve(process.env.AGU_JORNADA_EVIDENCIAS||path.join(__dirname,'artifacts-jornada01'));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname.replace(/\/$/,'/index.html'));
 if(!file.startsWith(root+path.sep)){res.writeHead(404);return res.end()}
 fs.readFile(file,(err,body)=>{res.writeHead(err?404:200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(err?'missing':body)});
});
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const local='http://127.0.0.1:'+server.address().port+'/',base=process.env.AGU_TEST_URL||local;
 const browser=await chromium.launch({args:['--no-sandbox'],headless:true,executablePath:process.env.AGU_CHROMIUM_BIN||undefined});
 fs.mkdirSync(out,{recursive:true});
 const results=[];
 try{
  for(const width of [320,390,430,1280]){
   const small=width<=430,height=width===320?740:900;
   const ctx=await browser.newContext({viewport:{width,height},isMobile:small,hasTouch:small,timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'});
   try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    const cta=page.locator('#continue-study'),heading=page.locator('#main h1');
    const home=page.getByRole('button',{name:'Início',exact:true}),tools=page.locator('#agu-home-tools');
    const shortcut=page.getByRole('group',{name:'Atalhos de estudo'});
    const choose=(locator)=>small?locator.tap():locator.press('Enter');
    const snapshot=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
    const noOverflow=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    await page.goto(base);
    await cta.waitFor();
    assert.equal(await heading.innerText(),'Meu estudo de hoje');
    assert.equal(await tools.getAttribute('open'),null);
    assert.equal(await page.locator('#agu-home-notebook-open').isVisible(),false);
    const heightCheck=await page.evaluate(()=>{
     const dock=document.querySelector('.side'),navTop=getComputedStyle(dock).position==='fixed'?dock.getBoundingClientRect().top:innerHeight;
     const btns=[...document.querySelectorAll('#continue-study, [aria-label="Atalhos de estudo"] button')];
     return btns.map(e=>{const r=e.getBoundingClientRect();return {h:r.height,w:r.width,bottom:r.bottom,visible:r.bottom<=navTop+1}});
    });
    assert.equal(heightCheck.length,3);assert.ok(heightCheck.every(r=>r.h>=44&&r.w>=44&&r.visible),JSON.stringify(heightCheck));
    assert.ok(await noOverflow());assert.deepEqual(await snapshot(),{});
    if(width===390||width===1280)await page.screenshot({path:path.join(out,'inicio-'+width+'.png')});
    await page.addScriptTag({content:axe.source});
    const violations=await page.evaluate(async()=>(await axe.run('#main',{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(x=>x.id));
    assert.deepEqual(violations,[]);
    await choose(shortcut.getByRole('button',{name:'Praticar',exact:true}));
    assert.equal(await heading.innerText(),'Treino estilo Cebraspe');
    assert.ok(await page.locator('#praticar-disc').isVisible());
    assert.ok(await heading.evaluate(el=>document.activeElement===el),'foco no título de Praticar');
    if(width===390)await page.screenshot({path:path.join(out,'praticar-390.png')});
    await choose(home);await choose(shortcut.getByRole('button',{name:'Flashcards e revisões',exact:true}));
    assert.match(await heading.innerText(),/Flashcards|Revisão/i);
    await choose(home);assert.deepEqual(await snapshot(),{},'atalhos de consulta não escrevem no histórico');
    await tools.locator('summary').press('Enter');
    assert.ok(await tools.locator('#agu-home-notebook-open').isVisible());
    assert.ok(await tools.getByRole('button',{name:'Ver meu plano',exact:true}).isVisible());
    await tools.locator('summary').press('Space');
    assert.equal(await tools.getAttribute('open'),null);
    await page.addStyleTag({content:':root{font-size:200% !important}'});
    assert.ok(await noOverflow(),'reflow de início com texto a 200%');
    await page.reload();
    await choose(cta);
    const prior=await page.evaluate(()=>{const s=AGUStudy.active();return {id:s.id,deviceId:s.deviceId,stage:s.stage}});
    assert.equal(prior.deviceId,'L9784:art11:caput');assert.equal(prior.stage,'norma');
    await choose(home);
    assert.match(await page.locator('.daily-mission').innerText(),/RETOME DE ONDE PAROU/);
    const before=await snapshot();await page.reload();
    assert.deepEqual(await snapshot(),before,'reabrir não modifica registros');
    await choose(cta);
    assert.deepEqual(await page.evaluate(()=>{const s=AGUStudy.active();return {id:s.id,deviceId:s.deviceId,stage:s.stage}}),prior);
    assert.equal(await page.evaluate(()=>AGUStudy.peek().sessions.length),1);
    assert.deepEqual(errors,[]);
    results.push({width,praticarInteractions:1,reviewInteractions:1,resumiuMesmaSessao:true,overflowAt200:false,axeViolations:0});
   }finally{await ctx.close()}
  }
  console.log('JORNADA01_OK',JSON.stringify(results));
 }finally{await browser.close();server.close()}
}
main().catch(e=>{server.close();console.error(e);process.exitCode=1});
