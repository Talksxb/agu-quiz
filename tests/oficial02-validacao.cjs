'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8'),validate=require('../lib/catalogo-legislativo').validate;
const w={};w.window=w;
const run=n=>vm.runInNewContext(read('dados/'+n+'.js'),w,{filename:n}),plain=x=>JSON.parse(JSON.stringify(x));
for(const n of ['legislacao-s13','codigos-cc-cpc','legislacao-lei001','relacoes-juridicas-s14','legislacao-con-v1','legislacao-lei002','legislacao-lei002b','legislacao-lei002c','legislacao-oficial-bloco01'])run(n);
const before=plain(w.AGU_LEGAL_CORPUS);
const source='legislacao-oficial-bloco02';
A.equal(crypto.createHash('sha256').update(read('dados/'+source+'.js')).digest('hex'),'37deeb6a4044372f9c4065740161bec32cbe75bfb33a8d728eb5757a932b7f73');
run(source);const after=plain(w.AGU_LEGAL_CORPUS);run(source);A.deepEqual(plain(w.AGU_LEGAL_CORPUS),after);A.deepEqual(after.laws.slice(0,before.laws.length),before.laws);
const b=validate(before),a=validate(after,before);
A.deepEqual(a,{...b,laws:b.laws+4,articles:b.articles+155,units:b.units+155});
const laws=after.laws.slice(before.laws.length);A.deepEqual(laws.map(l=>[l.id,l.articles.length]),[['L13874',21],['L13140',48],['L9028',37],['L12527',49]]);
for(const l of laws){A.equal(l.contentImport,'official_snapshot');A.equal(l.textVerification.status,'pending');A.match(l.source,/^https:\/\/www2\.camara\.leg\.br/);A.ok(l.articles.every(x=>x.topic===null&&x.clauses[0].id===x.id+':texto'));}
A.equal(laws[2].articles.find(x=>x.id==='L9028:art8-A').clauses[0].textStatus,'revoked_in_source');
A.equal(laws[3].articles.find(x=>x.id==='L12527:art19').clauses[0].textStatus,'veto_placeholder');
A.match(laws[2].articles.at(-1).sourceNotices[0].text,/Anexos I a V/);
A.match(laws[0].articles.find(x=>x.id==='L13874:art7').clauses[0].text,/Art\. 50\./);
const history=require('./oficial02-historico.cjs');
for(const f of ['index.html','leitor-juridico.js']){const s=read(f);A.notEqual(history(s,f),s);A.throws(()=>history(require('./ec142-historico.cjs')(s,f)+' ',f),/OFICIAL02/);}
console.log('OFICIAL02_VALIDACAO_OK',a);
