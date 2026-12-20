/* Executa o verificador HTTP real com respostas artificiais byte a byte. */
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),cp=require('node:child_process');
const ROOT=path.resolve(__dirname,'..');
const harness=String.raw`
const fs=require('node:fs'),path=require('node:path');
const mode=process.argv[1];
global.setTimeout=fn=>{queueMicrotask(fn);return 1};
global.fetch=async url=>{
 const name=new URL(url).pathname.replace(/^\/agu-quiz\//,'')||'index.html';
 let bytes=fs.readFileSync(path.join(process.cwd(),name));
 if((mode==='ctn-divergente'&&name==='dados/legislacao-ctn-integral.js')||(mode==='l004-divergente'&&name==='dados/legislacao-au2023-004.js')||(mode==='l003-divergente'&&name==='dados/legislacao-au2023-003.js')||(mode==='l4320-divergente'&&name==='dados/legislacao-au2023-4320.js')||(mode==='cf88-divergente'&&name==='dados/legislacao-cf88-integral.js')||(mode==='divergente'&&name==='backup-local-s20.js')||(mode==='df006-divergente'&&name==='dados/flashcards-tjdft-df006.js')||(mode==='df001-divergente'&&name==='dados/flashcards-tjdft-df001.js'))bytes=Buffer.concat([bytes,Buffer.from('/* diferença artificial */')]);
 return new Response(bytes,{status:200,headers:{etag:'fixture'}});
};
require('./tests/sprint21-pages.cjs');
`;
const df001=String(require('node:fs').readFileSync(path.join(ROOT,'index.html'))).includes('<script src="dados/flashcards-tjdft-df001.js"></script>');
const cf88=String(require('node:fs').readFileSync(path.join(ROOT,'index.html'))).includes('dados/legislacao-cf88-integral.js?v=20261211-ec142');
const l4320=require('node:fs').readFileSync(path.join(ROOT,'index.html'),'utf8').includes('dados/legislacao-au2023-4320.js?v=20261216-au2023-4320');
const l003=require('node:fs').readFileSync(path.join(ROOT,'index.html'),'utf8').includes('dados/legislacao-au2023-003.js?v=20261216-au2023-003');
const l004=require('node:fs').readFileSync(path.join(ROOT,'index.html'),'utf8').includes('dados/legislacao-au2023-004.js?v=20261216-au2023-004');
const df006=require('node:fs').readFileSync(path.join(ROOT,'index.html'),'utf8').includes('dados/flashcards-tjdft-df006.js');
const ctn=require('node:fs').readFileSync(path.join(ROOT,'index.html'),'utf8').includes('dados/legislacao-ctn-integral.js?v=20261217a');
for(const mode of ['alinhado',...(ctn?['ctn-divergente']:[]),...(l004?['l004-divergente']:[]),...(l003?['l003-divergente']:[]),...(l4320?['l4320-divergente']:[]),'divergente',...(df001?['df001-divergente']:[]),...(df006?['df006-divergente']:[]),...(cf88?['cf88-divergente']:[])]){
 const r=cp.spawnSync(process.execPath,['-e',harness,mode],{cwd:ROOT,encoding:'utf8',timeout:15000});
 assert.equal(r.error,undefined);assert.equal(r.status,mode==='alinhado'?0:1,'verificador '+mode+': '+r.stdout+r.stderr);
 if(mode==='alinhado')assert.match(r.stdout,/PAGES_VERIFICADO/);else if(mode==='divergente')assert.match(r.stderr,/hash do asset diverge backup-local-s20.js/);else if(mode==='ctn-divergente')assert.match(r.stderr,/bytes CTN/);else if(mode==='l004-divergente')assert.match(r.stderr,/bytes AU2023-004/);else if(mode==='l003-divergente')assert.match(r.stderr,/bytes AU2023-003/);else if(mode==='l4320-divergente')assert.match(r.stderr,/bytes correspondentes à L4320/);else if(mode==='df006-divergente')assert.match(r.stderr,/hash do lote DF006 diverge/);else if(mode==='df001-divergente')assert.match(r.stderr,/hash do lote DF001 diverge/);else assert.match(r.stderr,/bytes correspondentes à CF e ao ADCT/);
 console.log('METODO_AGU_004_PAGES_FIXTURE_OK',mode);
}
