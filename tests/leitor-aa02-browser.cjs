'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {chromium}=require('playwright'),u=require('./aud-ux-browser-utils.cjs');
const root=path.resolve(__dirname,'..'),live=process.env.AGU_LEITOR_AA02_URL;
const prefs='agu_consolidacao_s17_v1',notes='agu_leitor_juridico_s13_v1';
const sizes=['90','100','115','130','150','175','200'];
const cf=['CF88','CF88:art5:LXIX'],estatais=['L13303','L13303:art8:X'];
const sizeOf=p=>p.locator('#agu-reader .agu-unit.selected').evaluate(e=>({
 label:parseFloat(getComputedStyle(e.querySelector('b')).fontSize),
 text:parseFloat(getComputedStyle(e.querySelector('p')).fontSize),
 viewport:innerWidth,width:document.documentElement.scrollWidth,
 unit:e.clientWidth,unitContent:e.scrollWidth,
 word:e.querySelector('p').clientWidth,wordContent:e.querySelector('p').scrollWidth,
}));
(async()=>{
 const s=live?{base:live,close(){}}:await u.server(root);
 if(live){
  assert.equal(live,'https://talksxb.github.io/agu-quiz/');
  for(const f of ['index.html','leitor-consolidacao.js','leitor-foco.js','backup-local-s20.js']){
   const sum=b=>crypto.createHash('sha256').update(b).digest('hex'),expected=sum(fs.readFileSync(path.join(root,f)));
   const url=new URL(f+(f==='index.html'?'?aa02='+expected.slice(0,16):'?v=20261213-leitor-aa02'),live);
   let last;
   for(let i=0;i<15;i++){
    try{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
     assert.equal(r.status,200,f);assert.equal(sum(Buffer.from(await r.arrayBuffer())),expected,f);last=null;break;
    }catch(e){last=e;await new Promise(r=>setTimeout(r,2500))}
   }
   if(last)throw last;
  }
  console.log('LEITOR_AA02_PAGES_BYTES_OK 4');
 }
 const b=await chromium.launch({executablePath:process.env.AGU_CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const url=([norma,dispositivo])=>new URL('?'+new URLSearchParams({abrir:'lei',norma,dispositivo,painel:'texto'}),s.base).href;
  for(const width of [320,390,430,1280]){
   const mobile=width<500;
   const p=await b.newPage({viewport:{width,height:width===320?568:850},isMobile:mobile,hasTouch:mobile});
   p.setDefaultTimeout(25000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url(cf));
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),cf[1]);
   const before=await sizeOf(p);
   assert.equal(before.label,before.text,'o rótulo do inciso não fica com letra menor que a redação');
   await p.evaluate(([k,id])=>{
    const n=document.querySelector('#agu-legal-note');
    if(n){n.value='Nota de teste';AGULegal.note(false)}
    else {const data=JSON.parse(localStorage.getItem(k));data.notes[id]='Nota de teste';localStorage.setItem(k,JSON.stringify(data))}
   },[notes,cf[1]]);
   await p.reload();
   const readState=()=>p.evaluate(()=>AGULegal.peek());
   const context=await readState();
   assert.equal(context.notes[cf[1]],'Nota de teste');
   const aa=p.locator('#agu-ux-aa'),select=p.locator('#agu-ux-size');
   assert.equal(await p.locator('.agu-reader-options').evaluate(e=>e.open),false);
   assert.equal(await aa.getAttribute('aria-expanded'),'false');
   assert.ok(await aa.isVisible());
   if(mobile)await aa.tap();else await aa.press('Enter');
   assert.equal(await aa.getAttribute('aria-expanded'),'true');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'agu-ux-size');
   assert.deepEqual(await select.locator('option').evaluateAll(a=>a.map(x=>x.value)),sizes);
   let last=before.text;
   for(const choice of ['150','175','200']){
    await select.selectOption(choice);
    const now=await sizeOf(p);
    assert.ok(now.text>last&&Math.abs(now.text-before.text*Number(choice)/100)<.51);
    assert.equal(now.label,now.text);
    assert.ok(now.width<=now.viewport+1&&now.unitContent<=now.unit+1&&now.wordContent<=now.word+1,JSON.stringify({width,choice,now}));
    last=now.text;
    assert.deepEqual(await readState(),context);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'agu-ux-size');
   }
   await p.goto(url(estatais));
   assert.equal(await p.evaluate(()=>AGULegal.peek().unit),estatais[1]);
   assert.equal(await p.evaluate(()=>AGUConsolidation.peek().size),200);
   assert.equal((await sizeOf(p)).text,2*before.text);
   const largest=await sizeOf(p);assert.ok(largest.width<=largest.viewport+1);
   const bundle=await p.evaluate(()=>JSON.stringify(AGUBackup20.capture()));
   assert.equal(JSON.parse(JSON.parse(bundle).items[prefs]).size,200);
   const target=await b.newPage();
   await target.goto(s.base);
   await target.evaluate(({bundle,k})=>{
    const before=AGUBackup20.restore(bundle);
    if(!before.keys.includes(k))throw Error('preferência ausente na restauração');
   },{bundle,k:prefs});
   await target.goto(url(cf));
   assert.equal(await target.evaluate(()=>AGUConsolidation.peek().size),200);
   assert.equal(await target.evaluate(id=>AGULegal.peek().notes[id],cf[1]),'Nota de teste');
   await target.close();
   await p.goto(url(cf));
   if(await aa.getAttribute('aria-expanded')==='false')await aa.click();
   await select.selectOption('100');
   assert.equal((await sizeOf(p)).text,before.text);
   assert.equal(await p.evaluate(id=>AGULegal.peek().notes[id],cf[1]),'Nota de teste');
   assert.deepEqual(errors,[]);
   console.log('LEITOR_AA02_BROWSER_OK',width,'inciso e redação',before.text+'→'+largest.text+'px','sem rolagem horizontal, preferência e nota restauradas');
   await p.close();
  }
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
