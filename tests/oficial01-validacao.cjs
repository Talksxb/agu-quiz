'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),validate=require('../lib/catalogo-legislativo').validate;
const w={};w.window=w;
const run=n=>vm.runInNewContext(read('dados/'+n+'.js'),w,{filename:n}),plain=x=>JSON.parse(JSON.stringify(x));
for(const n of ['legislacao-s13','codigos-cc-cpc','legislacao-lei001','relacoes-juridicas-s14','legislacao-con-v1','legislacao-lei002','legislacao-lei002b','legislacao-lei002c'])run(n);
const before=plain(w.AGU_LEGAL_CORPUS);
const source='legislacao-oficial-bloco01';
A.equal(crypto.createHash('sha256').update(read('dados/'+source+'.js')).digest('hex'),'306fda0e833e12bac8ce19f13c15c2738779c9f7cbed1a624491040608611aa3');
run(source);const after=plain(w.AGU_LEGAL_CORPUS);run(source);A.deepEqual(plain(w.AGU_LEGAL_CORPUS),after);A.deepEqual(after.laws.slice(0,before.laws.length),before.laws);
const b=validate(before),a=validate(after,before);
A.deepEqual(a,{...b,laws:b.laws+3,articles:b.articles+312,units:b.units+312});
const laws=after.laws.slice(before.laws.length);A.deepEqual(laws.map(l=>[l.id,l.articles.length]),[['L13709',81],['L8429',35],['L14133',196]]);
for(const l of laws){A.equal(l.contentImport,'official_snapshot');A.equal(l.textVerification.status,'pending');A.match(l.source,/^https:\/\/www2\.camara\.leg\.br/);A.ok(l.articles.every(x=>x.topic===null&&x.clauses[0].id===x.id+':texto'));}
A.ok(laws[1].articles.filter(x=>[4,5,6].some(n=>x.id==='L8429:art'+n)).every(x=>x.clauses[0].textStatus==='revoked_in_source'));
A.ok(laws[2].articles.find(x=>x.id==='L14133:art178').clauses[0].text.includes('Art. 337-E.'));
A.ok(!laws[2].articles.some(x=>x.id==='L14133:art337-E'));
const history=require('./oficial01-historico.cjs');
for(const f of ['index.html','leitor-juridico.js']){const s=read(f);A.notEqual(history(s,f),s);A.throws(()=>history(require('./oficial02-historico.cjs')(s,f)+' ',f),/OFICIAL01/);}
console.log('OFICIAL01_VALIDACAO_OK',a);
