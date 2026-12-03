'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{validate}=require('../lib/catalogo-legislativo');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const e={};e.window=e;
const run=p=>vm.runInNewContext(read('dados/'+p+'.js'),e,{filename:p});
const json=x=>JSON.parse(JSON.stringify(x));
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
for(const p of ['legislacao-s13','codigos-cc-cpc','legislacao-lei001','relacoes-juridicas-s14','legislacao-con-v1'])run(p);
const before=json(e.AGU_LEGAL_CORPUS),beforeRelations=json(e.AGU_LEGAL_RELATIONS);
run('legislacao-lei002');
const after=json(e.AGU_LEGAL_CORPUS);run('legislacao-lei002');
A.deepEqual(json(e.AGU_LEGAL_CORPUS),after);
A.deepEqual(json(e.AGU_LEGAL_RELATIONS),beforeRelations);
const b=validate(before),a=validate(after,before);
A.deepEqual(a,{...b,articles:b.articles+11,units:b.units+159});
const cf=after.laws.find(x=>x.id==='CF88'),previous=before.laws.find(x=>x.id==='CF88');
A.deepEqual(after.laws.filter(x=>x.id!=='CF88'),before.laws.filter(x=>x.id!=='CF88'));
A.equal(cf.contentCoverage,'partial');
for(const [key,value] of Object.entries(previous))if(!['articles','structure'].includes(key))A.deepEqual(cf[key],value,key);
A.equal(cf.articles.length,26);
A.deepEqual(cf.articles.slice(0,previous.articles.length).map(x=>x.id),previous.articles.map(x=>x.id),'ordem de tabulação legada preservada');
const data=require('../dados/legislacao-lei002').data;
const audited=data.articles.map(x=>x.id);
A.deepEqual(audited,[1,2,3,4,5,6,70,71,72,73,74,75,131,132,133,134,135].map(n=>'CF88:art'+n));
for(const p of previous.articles){
 const actual=cf.articles.find(x=>x.id===p.id);
 if(!audited.includes(p.id)) A.deepEqual(actual,p);
 else {
   A.equal(actual.topic,p.topic);
   for(const c of p.clauses){
    const exact=actual.clauses.find(x=>x.id===c.id);
    for(const key of Object.keys(c))A.deepEqual(exact[key],c[key],c.id+':'+key);
   }
 }
}
const fingerprint=require('./fixtures/lei002-textos-oficiais.json');
for(const d of data.articles){
 const actual=cf.articles.find(x=>x.id===d.id), normalized=actual.clauses.map(x=>[x.id,x.parentId,x.kind,x.text]);
 A.equal(actual.excerpt,false,d.id);
 A.deepEqual(actual.textVerification,{status:'compared',checkedOn:'2026-12-03',scope:'selected_article'});
 A.match(actual.sourceNotices.at(-1).text,/03\/12\/2026/);
 A.equal(hash(JSON.stringify(normalized)),fingerprint.hashes[d.id],d.id);
 A.equal(actual.clauses.length,fingerprint.counts[d.id],d.id);
}
const clause=id=>cf.articles.flatMap(x=>x.clauses).find(x=>x.id===id);
A.equal(clause('CF88:art5:LXXIX').kind,'item');
A.equal(clause('CF88:art73:p1:I').parentId,'CF88:art73:p1');
A.match(clause('CF88:art75:caput').text,/instituições permanentes/);
A.ok(cf.articles.find(x=>x.id==='CF88:art5').sourceNotices.some(n=>n.url.includes('stf.jus.br')));
A.match(cf.articles.find(x=>x.id==='CF88:art135').sourceNotices[0].text,/remissão literal do dispositivo às Seções II e III/);
const index=read('index.html'),start=index.indexOf('dados/legislacao-lei002.js');
A(start>index.indexOf('dados/legislacao-con-v1.js')&&start<index.indexOf('leitor-juridico.js'));
A.notEqual(require('./lei002-historico.cjs')(index,'index.html'),index);
A.throws(()=>require('./lei002-historico.cjs')(index+' ','index.html'));
console.log('LEI002_VALIDACAO_OK',JSON.stringify({before:b,after:a,reviewed:audited.length}));
