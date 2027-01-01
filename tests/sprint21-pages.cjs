/* AGU Quiz Sprint 21 — verificação externa REAL do Pages via HTTP.
 * URL proveniente de logs GitHub Actions Pages run 43346114364, job deploy 131625843932.
 * Execução: node tests/sprint21-pages.cjs
 */
'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),assert=require('node:assert/strict');
const BASE=(process.env.AGU_TEST_URL||'https://talksxb.github.io/agu-quiz/').replace(/\/?$/,'/');
const scripts=['catalogo-disciplinas.js','revisao-inteligente.js','planejamento-semanal.js','leitor-consolidacao.js','backup-local-s20.js','leitor-juridico.js','meu-estudo.js','dados/legislacao-s13.js','dados/codigos-cc-cpc.js','dados/legislacao-lei001.js','dados/legislacao-oficial-bloco01.js','dados/legislacao-oficial-bloco02.js','estudo-integrado.js','dados/flashcards-aud02-2015-atualizados-lote01.js','dados/flashcards-aud02-2015-atualizados-lote02.js','dados/flashcards-aud02-2015-atualizados-lote03.js'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const delay=n=>new Promise(ok=>setTimeout(ok,n));
async function get(url){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),20000);
 try{
  const r=await fetch(url,{cache:'no-store',signal:ctl.signal,headers:{'User-Agent':'AGUQuiz-S21-Verify/1.0','Cache-Control':'no-cache'}});
  if(!r.ok)throw Error('HTTP '+r.status+' '+url);
  const body=Buffer.from(await r.arrayBuffer());
  console.log('HTTP',r.status,new URL(url).pathname,'bytes',body.length,
   'etag',r.headers.get('etag'),'cache-control',r.headers.get('cache-control'),
   'sha256',sha(body));
  return body;
 }finally{clearTimeout(timer)}
}
async function main(){
 const home=fs.readFileSync(path.join(__dirname,'../index.html'));
 const enap=home.toString('utf8').includes('<script src="dados/flashcards-enap-tgpfh01.js"></script>');
 const esp=home.toString('utf8').includes('<script src="dados/flashcards-esp-ia01.js"></script>');
 const fcFile='dados/flashcards-fc-acelerado-001.js',fcTag='<script src="'+fcFile+'"></script>';
 const fc=home.toString('utf8').includes(fcTag);
 const dfFile='dados/flashcards-tjdft-df001.js',dfTag='<script src="'+dfFile+'"></script>';
 const df=home.toString('utf8').includes(dfTag);
 const df2File='dados/flashcards-tjdft-df002.js',df2Tag='<script src="'+df2File+'"></script>';
 const df2=home.toString('utf8').includes(df2Tag);
 const df6=require('./fixtures/tjdft-df006-projection.json'),df6Tag='<script src="'+df6.asset+'"></script>',df6Active=home.includes(df6Tag);
 const df7=require('./fixtures/tjdft-df007-projection.json'),df7Tag='<script src="'+df7.asset+'"></script>',df7Active=home.includes(df7Tag);
 const df8=require('./fixtures/tjdft-df008-projection.json'),df8Tag='<script src="'+df8.asset+'"></script>',df8Active=home.includes(df8Tag);
 const df9=require('./fixtures/tjdft-df009-projection.json'),df9Tag='<script src="'+df9.asset+'"></script>',df9Active=home.includes(df9Tag);
 const df10=require('./fixtures/tjdft-df010-projection.json'),df10Tag='<script src="'+df10.asset+'"></script>',df10Active=home.includes(df10Tag);
 const fin=require('./fixtures/fin-ldo27-projection.json'),finTag='<script src="'+fin.asset+'"></script>',finActive=home.includes(finTag);
 const df4File='dados/flashcards-tjdft-df004.js',df4Tag='<script src="'+df4File+'"></script>';
 const df4=home.toString('utf8').includes(df4Tag);
 const civ04=require('./fixtures/civ-formacao04-projection.json');
 const civ04Active=home.includes('<script src="'+civ04.asset+'"></script>');
 const flashMaterias=home.toString('utf8').includes('<script src="revisao-inteligente.js?v=20261212-ux-flash-materias"></script>');
 const civPag=home.toString('utf8').includes('<script src="dados/flashcards-civ-pag03.js"></script>');
 const homeVersion=home.toString('utf8').match(/meu-estudo\.js\?v=(20261115-leg12|20261211-jornada01|20261212-retomar01)"/)?.[1];
 assert.ok(homeVersion,'Checkout sem uma versão reconhecida da Home');
 const civ=home.toString('utf8').includes('<script src="dados/flashcards-civ-mora-leitura.js"></script>');
 const tema=home.toString('utf8').includes('<script src="revisao-inteligente.js?v=20261211-ux-tema-001"></script>');
 const cfTag='<script src="dados/legislacao-cf88-integral.js?v=20261211-ec142"></script>';
 const cf=home.toString('utf8').includes(cfTag);
 const estatais=home.toString('utf8').includes('legislacao-estatais-13303.js?v=20261213-lei13303');
 const ec143=home.toString('utf8').includes('legislacao-cf88-ec143.js?v=20261213-ec143');
 const au23Asset='dados/legislacao-au2023-001.js',au23Route=au23Asset+'?v=20261215-au2023-001';
 const l4320Asset='dados/legislacao-au2023-4320.js',l4320Route=l4320Asset+'?v=20261216-au2023-4320';
 const lot03Asset="dados/legislacao-au2023-003.js",lot03Route=lot03Asset+"?v=20261216-au2023-003";
 const lot04Asset="dados/legislacao-au2023-004.js",lot04Route=lot04Asset+"?v=20261216-au2023-004";
 const ctnAsset="dados/legislacao-ctn-integral.js",ctnRoute=ctnAsset+"?v=20261217a";
 const cpAsset="dados/legislacao-cp-integral.js",cpRoute=cpAsset+"?v=20261217a";
 const readerVersion=home.includes(ctnRoute)?"20261217-ctn":home.includes(lot04Route)?"20261216-au2023-004":home.includes(lot03Route)?"20261216-au2023-003":home.includes(l4320Route)?'20261216-au2023-4320':home.includes(au23Route)?'20261215-au2023-001':ec143?'20261213-ec143':estatais?'20261213-lei13303':cf?'20261211-cf88':'20261204-remissoes';
 const aa02=home.toString('utf8').includes('leitor-foco.js?v=20261213-leitor-aa02');
 const searchVersion=aa02?'20261213-leitor-aa02':home.toString('utf8').includes('leitor-consolidacao.js?v=20261211-cf88-busca')?'20261211-cf88-busca':'20261113-leg02';
 const backupVersion=home.toString('utf8').match(/backup-local-s20\.js\?v=([^"\s]+)/)?.[1];
 assert.ok(backupVersion,'Checkout sem versão de cache do backup');
 for(let attempt=1;attempt<=7;attempt++){
  try{
   const remote=await get(BASE+'?agu_verify='+Date.now());
   const markup=remote.toString('utf8');
   if(!markup.includes('backup-local-s20.js?v='+backupVersion))throw Error('HTML sem a versão esperada');
   if(!markup.includes('leitor-juridico.js?v='+readerVersion))throw Error('HTML sem a versão nova do Leitor');
   if(!markup.includes('meu-estudo.js?v='+homeVersion))throw Error('HTML sem a versão esperada da Home');
   if(!markup.includes('questoes-leitor-s18.js?v=20261115-leg10'))throw Error('HTML sem a versão nova de questões verificadas');
   if(!markup.includes('leitor-consolidacao.js?v='+searchVersion))throw Error('HTML sem a versão nova de Consolidação');
   if(sha(remote)!==sha(home))throw Error('HTML remoto difere do checkout main, possível cache/propagação');
   for(const script of scripts){
    const m=markup.match(new RegExp('<script src="'+script.replaceAll('.','\\.')+'\\?v=([^"]+)"'));
    assert.ok(m,'script não listado '+script);
    assert.equal(m[1],finActive&&script==='revisao-inteligente.js'?'20270101-fin-ldo27-001':df10Active&&script==='revisao-inteligente.js'?'20270101-tjdft-df010':df9Active&&script==='revisao-inteligente.js'?'20261230-tjdft-df009':df8Active&&script==='revisao-inteligente.js'?'20261228-tjdft-df008':df7Active&&script==='revisao-inteligente.js'?'20261226-tjdft-df007':df6Active&&script==='revisao-inteligente.js'?'20261219-tjdft-df006':home.toString().includes('dados/flashcards-tjdft-df003.js')&&script==='revisao-inteligente.js'?'20261217-tjdft-df003':civ04Active&&script==='revisao-inteligente.js'?civ04.version:df4&&script==='revisao-inteligente.js'?'20261213-tjdft-df004':df2&&script==='revisao-inteligente.js'?'20261212-tjdft-df002':flashMaterias&&script==='revisao-inteligente.js'?'20261212-ux-flash-materias':civPag&&script==='revisao-inteligente.js'?'20261212-civ-pag03':df&&(script==='revisao-inteligente.js'||script==='catalogo-disciplinas.js')?'20261211-df001':tema&&script==='revisao-inteligente.js'?'20261211-ux-tema-001':civ&&script==='revisao-inteligente.js'?'20261211-civ-trilha-piloto':fc&&(script==='revisao-inteligente.js'||script==='catalogo-disciplinas.js')?'20261208-fc-acelerado001':(script==='revisao-inteligente.js'||script==='catalogo-disciplinas.js')&&esp?'20261207-esp-ia01':(script==='revisao-inteligente.js'||script==='catalogo-disciplinas.js')&&enap?'20261205-enap-fc01':(script==='revisao-inteligente.js'||script==='catalogo-disciplinas.js')&&home.toString().includes('questoes-autorais-ele001.js')?'20261203-ele001':script==='revisao-inteligente.js'||script==='dados/flashcards-aud02-2015-atualizados-lote03.js'?'20261116-cards-aud03':script==='dados/flashcards-aud02-2015-atualizados-lote02.js'?'20261115-cards-aud02':script==='dados/flashcards-aud02-2015-atualizados-lote01.js'?'20261115-cards-aud01':script==='leitor-juridico.js'?readerVersion:script==='dados/legislacao-oficial-bloco02.js'?'20261203-oficial02':script==='dados/legislacao-oficial-bloco01.js'?'20261203-oficial01':script==='dados/legislacao-lei001.js'?'20261203-lei001':script==='dados/codigos-cc-cpc.js'?'20261115-codigos01':script==='backup-local-s20.js'?(aa02?'20261213-leitor-aa02':'20261123-metodo03'):script==='catalogo-disciplinas.js'?'20261115-ux01':script==='meu-estudo.js'?homeVersion:script==='estudo-integrado.js'?'20261115-leg09':script==='leitor-consolidacao.js'?searchVersion:script==='dados/legislacao-s13.js'?'20261114-leg06':'20261113-s35a','versão de cache '+script);
    const remoteJs=await get(BASE+script+'?v='+m[1]);
    const local=fs.readFileSync(path.join(__dirname,'..',script));
    assert.equal(sha(remoteJs),sha(local),'hash do asset diverge '+script);
   }
   const l9469Asset='dados/legislacao-lei9469-integral.js',l9469Route=l9469Asset+'?v=20261214-lei9469';
   if(home.includes(l9469Route)){
    assert.equal(markup.split(l9469Route).length,2,'loader explícito e único L9469');
    assert.equal(sha(await get(BASE+l9469Route)),sha(fs.readFileSync(path.join(__dirname,'..',l9469Asset))),'bytes da Lei 9.469/1997');
   }
   const l8112Asset='dados/legislacao-lei8112-integral.js',l8112Route=l8112Asset+'?v=20261215-lei8112';
   if(home.includes(l8112Route)){
    assert.equal(markup.split(l8112Route).length,2,'loader explícito e único L8112');
    assert.equal(sha(await get(BASE+l8112Route)),sha(fs.readFileSync(path.join(__dirname,'..',l8112Asset))),'bytes da Lei 8.112/1990');
   }
   const l13874="dados/legislacao-l13874-integral.js", l13874Route=l13874+"?v=20261218a";
   if(home.includes(l13874Route)){
    assert.equal(markup.split(l13874Route).length,2,"loader único da Lei de Liberdade Econômica");
    assert.equal(sha(await get(BASE+l13874Route)),sha(fs.readFileSync(path.join(__dirname,"..",l13874))),"bytes da Lei de Liberdade Econômica");
   }
   const l12527="dados/legislacao-l12527-integral.js", l12527Route=l12527+"?v=20261218a";
   if(home.includes(l12527Route)){
    assert.equal(markup.split(l12527Route).length,2,"loader único da LAI");
    assert.equal(sha(await get(BASE+l12527Route)),sha(fs.readFileSync(path.join(__dirname,"..",l12527))),"bytes da LAI");
   }
   const l13140="dados/legislacao-l13140-integral.js", l13140Route=l13140+"?v=20261218a";
   if(home.includes(l13140Route)){
    assert.equal(markup.split(l13140Route).length,2,"loader único da Lei de Mediação");
    assert.equal(sha(await get(BASE+l13140Route)),sha(fs.readFileSync(path.join(__dirname,"..",l13140))),"bytes da Lei de Mediação");
   }
   const l9028="dados/legislacao-l9028-integral.js", l9028Route=l9028+"?v=20261217a";
   if(home.includes(l9028Route)){
    assert.equal(markup.split(l9028Route).length,2,"loader único da Lei 9.028");
    for(const [asset,route] of [[l9028,l9028Route],["lei-9028-anexos.html","lei-9028-anexos.html"]])
     assert.equal(sha(await get(BASE+route)),sha(fs.readFileSync(path.join(__dirname,"..",asset))),"bytes de "+asset);
   }
   if(home.includes(cpRoute)){
    assert.equal(markup.split(cpRoute).length,2,"loader único do Código Penal");
    assert.equal(sha(await get(BASE+cpRoute)),sha(fs.readFileSync(path.join(__dirname,"..",cpAsset))),"bytes do Código Penal");
   }
   if(home.includes(ctnRoute)){
    assert.equal(markup.split(ctnRoute).length,2,"loader único CTN");
    assert.equal(sha(await get(BASE+ctnRoute)),sha(fs.readFileSync(path.join(__dirname,"..",ctnAsset))),"bytes CTN");
   }
   if(home.includes(lot04Route)){
    assert.equal(markup.split(lot04Route).length,2,"loader explícito e único AU2023-004");
    assert.equal(sha(await get(BASE+lot04Route)),sha(fs.readFileSync(path.join(__dirname,"..",lot04Asset))),"bytes AU2023-004");
   }
   if(home.includes(lot03Route)){
    assert.equal(markup.split(lot03Route).length,2,"loader explícito e único AU2023-003");
    assert.equal(sha(await get(BASE+lot03Route)),sha(fs.readFileSync(path.join(__dirname,"..",lot03Asset))),"bytes AU2023-003");
   }
   if(home.includes(l4320Route)){
    assert.equal(markup.split(l4320Route).length,2,'loader explícito e único L4320');
    assert.equal(sha(await get(BASE+l4320Route)),sha(fs.readFileSync(path.join(__dirname,'..',l4320Asset))),'bytes correspondentes à L4320');
   }
   if(home.includes(au23Route)){
    assert.equal(markup.split(au23Route).length,2,'loader explícito e único AU2023');
    assert.equal(sha(await get(BASE+au23Route)),sha(fs.readFileSync(path.join(__dirname,'..',au23Asset))),'bytes das três leis AU2023');
   }
   if(cf){
    assert(markup.includes(cfTag),'loader explícito CF88');
    assert.equal(sha(await get(BASE+'dados/legislacao-cf88-integral.js?v=20261211-ec142')),sha(fs.readFileSync(path.join(__dirname,'../dados/legislacao-cf88-integral.js'))),'bytes correspondentes à CF e ao ADCT');
    console.log('CF88_INTEGRAL_PAGES_BYTES_OK');
   }
   if(civ04Active){
    assert.equal(markup.split('<script src="'+civ04.asset+'"></script>').length,2,'carregamento explícito CIV-PIL-004');
    assert.equal(sha(await get(BASE+civ04.asset)),civ04.assetSha256,'bytes do lote CIV-PIL-004');
   }
   const pc04=require('./fixtures/aut240-pc04-projection.json');
   if(home.includes(pc04.tag)){
    assert.equal(markup.split(pc04.tag).length,2,'carregamento explícito e único AUT240-PC04');
    assert.equal(sha(await get(BASE+pc04.path)),pc04.scriptSha256,'bytes do lote AUT240-PC04');
   }
   if(df6Active){
    assert.equal(markup.split(df6Tag).length,2,'carregamento explícito e único DF006');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df6.asset))),df6.assetSha,'SHA congelado DF006');
    assert.equal(sha(await get(BASE+df6.asset)),df6.assetSha,'hash do lote DF006 diverge');
   }
   if(df7Active){
    assert.equal(markup.split(df7Tag).length,2,'carregamento explícito e único DF007');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df7.asset))),df7.assetSha,'SHA congelado DF007');
    assert.equal(sha(await get(BASE+df7.asset)),df7.assetSha,'hash do lote DF007 diverge');
   }   if(df8Active){
    assert.equal(markup.split(df8Tag).length,2,'carregamento explícito e único DF008');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df8.asset))),df8.assetSha,'SHA congelado DF008');
    assert.equal(sha(await get(BASE+df8.asset)),df8.assetSha,'hash do lote DF008 diverge');
   }
   if(df9Active){
    assert.equal(markup.split(df9Tag).length,2,'carregamento explícito e único DF009');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df9.asset))),df9.assetSha,'SHA congelado DF009');
    assert.equal(sha(await get(BASE+df9.asset)),df9.assetSha,'hash do lote DF009 diverge');
   }
   if(df10Active){
    assert.equal(markup.split(df10Tag).length,2,'carregamento explícito e único DF010');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df10.asset))),df10.assetSha,'SHA congelado DF010');
    assert.equal(sha(await get(BASE+df10.asset)),df10.assetSha,'hash do lote DF010 diverge');
   }
   if(finActive){
    assert.equal(markup.split(finTag).length,2,'carregamento explícito e único FIN_LDO27');
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',fin.asset))),fin.assetSha,'SHA congelado FIN_LDO27');
    assert.equal(sha(await get(BASE+fin.asset)),fin.assetSha,'hash do lote FIN_LDO27 diverge');
   }
   if(df4){
    assert.ok(markup.includes(df4Tag),'carregamento explícito dos seis cartões DF004');
    const checksum=require('./fixtures/tjdft-df004-projection.json').assets[df4File];
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df4File))),checksum,'SHA congelado DF004');
    assert.equal(sha(await get(BASE+df4File)),checksum,'hash do lote DF004 diverge');
   }
   if(df2){
    assert.ok(markup.includes(df2Tag),'carregamento explícito dos 11 cartões DF002');
    const checksum=require('./fixtures/tjdft-df002-projection.json').assets[df2File];
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',df2File))),checksum,'SHA congelado DF002');
    assert.equal(sha(await get(BASE+df2File)),checksum,'hash do lote DF002 diverge');
   }
   if(df){
    assert.ok(markup.includes(dfTag),'carregamento explícito dos nove cartões DF001');
    const checksum=require('./fixtures/tjdft-df001-projection.json').assets[dfFile];
    assert.equal(sha(fs.readFileSync(path.join(__dirname,'..',dfFile))),checksum,'SHA congelado DF001');
    assert.equal(sha(await get(BASE+dfFile)),checksum,'hash do lote DF001 diverge');
   }
   if(fc){
    assert.ok(markup.includes(fcTag),'carregamento explícito do lote de 49 cartões');
    const ours=fs.readFileSync(path.join(__dirname,'..',fcFile));
    assert.equal(sha(ours),'8f523ac7175fb945541d9289496aece2caeba40c979c4929465c54caec04d24c','SHA congelado da primeira leva');
    assert.equal(sha(await get(BASE+fcFile)),sha(ours),'hash do lote de 49 cartões diverge');
   }
   if(enap){
    const file='dados/flashcards-enap-tgpfh01.js';
    assert.equal(sha(await get(BASE+file)),sha(fs.readFileSync(path.join(__dirname,'..',file))),'hash do lote ENAP diverge');
   }
   if(home.toString('utf8').includes('<script src="dados/questoes-autorais-enap-tgpfh01.js"></script>')){
    const file='dados/questoes-autorais-enap-tgpfh01.js';assert.equal(sha(await get(BASE+file)),sha(fs.readFileSync(path.join(__dirname,'..',file))),'hash das questões ENAP diverge');
   }
   const admFile='dados/questoes-autorais-adm-spr01.js', admTag='<script src="'+admFile+'"></script>';
   if(home.toString('utf8').includes(admTag)){
    assert.ok(markup.includes(admTag),'carregamento explícito ADM-SPR-01');
    assert.equal(sha(await get(BASE+admFile)),sha(fs.readFileSync(path.join(__dirname,'..',admFile))),'hash do lote ADM-SPR-01 diverge');
   }
   if(esp){
    for(const file of ['dados/flashcards-esp-ia01.js','dados/questoes-autorais-esp-ia01.js']){
     assert.ok(markup.includes('<script src="'+file+'"></script>'),'carregamento explícito ESP '+file);
     assert.equal(sha(await get(BASE+file)),sha(fs.readFileSync(path.join(__dirname,'..',file))),'hash do lote ESP diverge '+file);
    }
    assert.match(markup,/<script src="praticar-agu\.js\?v=20261207-esp-ia01-fit"><\/script>/);
    assert.equal(sha(await get(BASE+'praticar-agu.js?v=20261207-esp-ia01-fit')),sha(fs.readFileSync(path.join(__dirname,'../praticar-agu.js'))),'hash do Praticar ESP diverge');
   }
   assert.match(markup,/href="baralhos-ux\.css\?v=20261115-ux02"/);
   assert.equal(sha(await get(BASE+'baralhos-ux.css?v=20261115-ux02')),sha(fs.readFileSync(path.join(__dirname,'../baralhos-ux.css'))));
   const questionJs=await get(BASE+'questoes-leitor-s18.js?v=20261115-leg10');
   assert.equal(sha(questionJs),sha(fs.readFileSync(path.join(__dirname,'..','questoes-leitor-s18.js'))),'hash do leitor de questões diverge');
   console.log('PAGES_VERIFICADO: URL HTTPS, HTML, 14 scripts (incluindo códigos e três lotes de cartões auditados), CSS e leitor de questões correspondem ao checkout.');
   return;
  }catch(e){
   console.error('Pages tentativa',attempt,'falhou:',e.message);
   if(attempt===7)throw e;
   await delay(5000);
  }
 }
}
main().catch(e=>{console.error('PAGES_FALHA:',e.message);process.exitCode=1});

