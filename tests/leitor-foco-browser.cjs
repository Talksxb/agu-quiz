'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
(async()=>{
 const server=await u.server(path.resolve(__dirname,'..'));
 const browser=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 const base=process.env.AGU_FOCUS_URL||server.base;
 const open=(law,device)=>new URL('?'+new URLSearchParams({abrir:'lei',norma:law,dispositivo:device}),base).href;
 try{
  for(const width of [320,390,430,1280]){
   const p=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   const options=p.locator('.agu-reader-options'),metadata=p.locator('.agu-reader-source');
   await p.goto(open('L9028','L9028:art26:texto'));
   await p.locator('.agu-unit.selected').waitFor();
   assert.match(await p.locator('#agu-reader h1').innerText(),/Lei 9\.028/);
   assert.equal(await options.evaluate(e=>e.open),false);
   assert.equal(await metadata.evaluate(e=>e.open),false);
   assert.equal(await p.getByRole('button',{name:'Modo imersivo',exact:true}).count(),0);
   assert.match(await p.locator('.agu-unit.selected > p').innerText(),/Revogam-se/);
   if(width<500){
    await p.waitForFunction(()=>document.querySelector('.agu-unit.selected > p').getBoundingClientRect().bottom<innerHeight-80);
    const layout=await p.locator('.agu-unit.selected > p').evaluate(e=>({top:e.getBoundingClientRect().top,width:document.documentElement.scrollWidth,screen:innerWidth}));
    assert.ok(layout.top>=0&&layout.top<430&&layout.width===layout.screen,JSON.stringify(layout));
   }
   await options.locator('summary').press('Enter');
   await p.getByRole('button',{name:'Fonte e versão',exact:true}).click();
   assert.equal(await metadata.evaluate(e=>e.open),true);
   await p.getByText(/Os Anexos/).waitFor();
   await p.goto(open('LC73','LC73:art45:p2'));
   if(width<500){
    await p.waitForFunction(()=>document.activeElement?.matches('.agu-unit.selected'));
    await p.getByRole('button',{name:'Relacionados',exact:true}).click();
   }
   await p.locator('.agu-source-refs').getByRole('link',{name:/LC 73\/1993.*Art\. 4/}).click();
   await p.locator('.agu-document h2').getByText('Art. 4',{exact:true}).waitFor();
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'LC73:art4:caput');
   await p.getByRole('link',{name:/Voltar à norma de origem/}).click();
   await p.locator('.agu-document h2').getByText('Art. 45',{exact:true}).waitFor();
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),'LC73:art45:p2');
   if(width<500){
    await p.getByRole('button',{name:'Relacionados',exact:true}).click();
    await p.goto(open('LC73','LC73:art45:p2'));
    assert.equal(await p.evaluate(()=>AGULegal.peek().mobile),'text','link direto não herda o painel relacionado');
   }
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('LEITOR_FOCO_OK',width);
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
