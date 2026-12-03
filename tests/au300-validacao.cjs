'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),f=require('./fixtures/au300-provas.json'),crypto=require('node:crypto');
for(const y of [2015,2023]){
 const data=require('../dados/questoes-agu-'+y+'.js');
 A.equal(data.length,f[y].count);
 A.deepEqual(data.map(q=>q.n),Array.from({length:f[y].count},(_,i)=>i+1));
 A.equal(data.map(q=>q.key).join(''),f[y].key);
 A.equal(data.filter(q=>q.key==='X').length,y===2015?8:7);
}
A.equal(crypto.createHash('sha256').update(fs.readFileSync('fontes/au2015/187AGU_001_07.pdf')).digest('hex'),f[2015].officialExamSha256);
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('dados/au300-localizadores.js','utf8'),ctx);
A.equal(ctx.window.AU2023_PAGINAS.length,100);A.ok(ctx.window.AU2023_PAGINAS.every((x,i,a)=>Number.isInteger(x)&&x>=1&&x<=20&&(!i||x>=a[i-1])));
const page=fs.readFileSync('provas-oficiais.html','utf8');
A.match(page,/Direito vigente/);A.match(page,/sem pontuação|não entram nos acertos/);A.doesNotMatch(page,/questoes-agu-pf/);
const {execFileSync}=require('node:child_process');const files=execFileSync('git',['ls-files','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split('\n');A.ok(!files.some(x=>x.includes('804_AGU_ADVOGADO_001_01')||/au23\.(?:pdf|txt)$/i.test(x)));
console.log('AU300_NODE_OK: 300 chaves oficiais e 15 anulações; fontes separadas.');
