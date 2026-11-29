'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),P=require('../lib/catalogo-legislativo.js'),S=require('../dados/legislacao-con-v1.js');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),copy=x=>JSON.parse(JSON.stringify(x));
const z={};z.window=z;vm.createContext(z);for(const f of ['dados/legislacao-s13.js','dados/relacoes-juridicas-s14.js'])vm.runInContext(read(f),z);
const before=copy(z.AGU_LEGAL_CORPUS),oldRelations=copy(z.AGU_LEGAL_RELATIONS.entries),book=JSON.parse(read('livros/editorial/con-v1.json'));
assert.deepEqual(Object.keys(S.references).sort(),book.curricularIds.slice().sort());assert.equal(S.data.articles.length,11);assert.equal(new Set(S.deviceIds).size,43);
for(const refs of Object.values(S.references))for(const r of refs){assert.ok(P.official(r.url));assert.ok(r.relation);if(r.unit){const a=S.data.articles.find(a=>a.clauses.some(c=>c.id===r.unit));assert.equal(a.topic,r.primaryCode)}}
assert.equal(S.install(z.AGU_LEGAL_CORPUS,z.AGU_LEGAL_RELATIONS),true);assert.equal(S.install(z.AGU_LEGAL_CORPUS,z.AGU_LEGAL_RELATIONS),false);P.validate(z.AGU_LEGAL_CORPUS,before);assert.deepEqual(copy(z.AGU_LEGAL_CORPUS.laws.slice(1)),before.laws.slice(1));assert.deepEqual(copy(z.AGU_LEGAL_CORPUS.laws[0].articles.slice(0,4)),before.laws[0].articles);assert.deepEqual(copy(z.AGU_LEGAL_RELATIONS.entries.slice(0,oldRelations.length)),oldRelations);assert.equal(z.AGU_LEGAL_RELATIONS.entries.length,oldRelations.length+43);
const index=read('index.html');assert.ok(index.indexOf('dados/legislacao-con-v1.js')<index.indexOf('caderno-contextual.js'));assert.ok(read('dados/legislacao-con-v1.js').includes('install(root.AGU_LEGAL_CORPUS,root.AGU_LEGAL_RELATIONS)'));
console.log('FECHA013_CON_LEGISLACAO_OK',JSON.stringify({ids:17,articles:11,devices:43,legacyPreserved:true}));
