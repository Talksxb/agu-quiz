'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{validate}=require('../lib/catalogo-legislativo');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const e={};e.window=e;
const js=f=>vm.runInNewContext(read(f),e,{filename:f});
const copy=x=>JSON.parse(JSON.stringify(x));
js('dados/legislacao-s13.js');js('dados/codigos-cc-cpc.js');
const baseline=copy(e.AGU_LEGAL_CORPUS);
js('dados/legislacao-lei001.js');
const actual=copy(e.AGU_LEGAL_CORPUS);js('dados/legislacao-lei001.js');A.deepEqual(copy(e.AGU_LEGAL_CORPUS),actual,'idempotência');
A.deepEqual(actual.laws.slice(0,baseline.laws.length),baseline.laws,'bytes semânticos anteriores intactos');
const historical=require('./lei001-historico.cjs');
for(const f of ['index.html','leitor-juridico.js']){
 const candidate=read(f),restored=historical(candidate,f);
 A.notEqual(candidate,restored);
 A.equal(historical(restored,f),restored);
 A.throws(()=>historical(candidate+' ',f),'alteração fora do delta não admitida');
}
const additions=actual.laws.slice(baseline.laws.length);
A.deepEqual(additions.map(l=>l.id),['L5172','L8112','L9469','DL2848']);
A.deepEqual(additions.map(l=>({id:l.id,articles:l.articles.map(a=>({id:a.id,clauses:a.clauses.map(c=>({id:c.id,parentId:c.parentId,kind:c.kind}))}))})),JSON.parse(read('tests/fixtures/lei001-pr154-ids.json')),'IDs, pais e espécies imutáveis da PR #154');
for(const l of additions){
 A.equal(l.publicavel,false);A.match(l.sourceCapture.sha256,/^[0-9a-f]{64}$/);
 A.equal(l.source,l.sourceCapture.source);A.equal(l.contentImport,'primary_selected');
 for(const a of l.articles)for(const c of a.clauses)A.ok(c.sourceLocator.startsWith(a.sourceLocator+' · '));
}
A.equal(additions.reduce((n,l)=>n+l.articles.length,0),34);
A.equal(additions.flatMap(l=>l.articles).flatMap(a=>a.clauses).length,129);
A(additions.every(l=>l.contentCoverage==='partial'&&l.auditStatus==='parcial_nao_certificado'&&l.textVerification.scope==='selected_articles'&&l.articles.every(a=>a.topic===null)));
A(additions.flatMap(l=>l.articles).flatMap(a=>a.clauses).filter(a=>a.textStatus==='revoked_in_source').length===1);
const before=validate(baseline),after=validate(actual,baseline);
A.equal(after.laws-before.laws,4);A.equal(after.integral,before.integral);A.equal(after.articles-before.articles,34);
A(read('index.html').indexOf('dados/legislacao-lei001.js')<read('index.html').indexOf('leitor-juridico.js'));
console.log('LEI001_VALIDACAO_OK', JSON.stringify({before,after}));
