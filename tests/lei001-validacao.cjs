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
const officialText=require('./fixtures/lei001-textos-oficiais.json');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const sourceJs=read('dados/legislacao-lei001.js');
A.doesNotMatch(sourceJs,/github\.com|agu-auditoria|sourceMirror|auditReferences|sourceCapture|publicavel|não publicar|rascunho|[a-f0-9]{40,64}/i);
for(const x of sourceJs.matchAll(/https:\/\/([^/\x22 ]+)/g))A.ok(['www2.camara.leg.br','www.planalto.gov.br','www.stf.jus.br'].includes(x[1]),x[0]);
A.deepEqual(additions.map(l=>l.id),['L5172','L8112','L9469','DL2848']);
A.deepEqual(additions.map(l=>({id:l.id,articles:l.articles.map(a=>({id:a.id,clauses:a.clauses.map(c=>({id:c.id,parentId:c.parentId,kind:c.kind}))}))})),JSON.parse(read('tests/fixtures/lei001-pr154-ids.json')),'IDs, pais e espécies imutáveis da PR #154');
for(const l of additions){
 A.equal(l.checkedOn,'2026-12-03');A.match(l.source,/^https:\/\/www2\.camara\.leg\.br\//);
 A.equal(l.contentImport,'primary_selected');
 const official=l.articles.flatMap(a=>a.clauses.map(c=>[a.id,c.id,c.label,c.text,c.textStatus||null,(c.editorialNotes||[]).map(n=>[n.text,n.url])]));
 A.deepEqual({articles:l.articles.length,units:official.length,sha256:sha(JSON.stringify(official))},officialText[l.id]);
 for(const a of l.articles)for(const c of a.clauses)A.ok(c.sourceLocator.startsWith(a.sourceLocator+' · '));
}
A.equal(additions.reduce((n,l)=>n+l.articles.length,0),34);
A.equal(additions.flatMap(l=>l.articles).flatMap(a=>a.clauses).length,129);
A(additions.every(l=>l.contentCoverage==='partial'&&l.auditStatus==='parcial_nao_certificado'&&l.textVerification.scope==='selected_articles'&&l.articles.every(a=>a.topic===null)));
A(additions.flatMap(l=>l.articles).flatMap(a=>a.clauses).filter(a=>a.textStatus==='revoked_in_source').length===1);
const before=validate(baseline),after=validate(actual,baseline);
A.equal(after.laws-before.laws,4);A.equal(after.integral,before.integral);A.equal(after.articles-before.articles,34);
A(read('index.html').indexOf('dados/legislacao-lei001.js')<read('index.html').indexOf('leitor-juridico.js'));
const reader=read('leitor-juridico.js');
const mock=['Art. 4º-A null Lei 9.469','Art. 4º null Lei 9.469','Art. 14-A null lei maior','Art. 4º-B null lei maior','Art. 108. null Código Tributário Nacional'].map(s=>({dataset:{search:s.toLowerCase()}}));
const start=reader.indexOf('function filter(v)'),end=reader.indexOf('\nfunction getRelations',start);
const filter=vm.runInNewContext(reader.slice(start,end)+'\nfilter',{document:{querySelectorAll:()=>mock}});
for(const [query, expected] of [['4-a',[0]],['4º-A',[0]],['ART. 4-A',[0]],['artigo 4 – A',[0]],['4-Z',[]],['Art. 108.',[4]],['tributário',[4]],['',[0,1,2,3,4]]]){
 filter(query);A.deepEqual(mock.flatMap((row,i)=>row.hidden?[]:[i]),expected,'resultado de '+query);
}
console.log('LEI001_VALIDACAO_OK', JSON.stringify({before,after}));
