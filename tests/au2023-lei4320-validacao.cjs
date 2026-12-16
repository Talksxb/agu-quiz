'use strict';
const a=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), {createHash}=require('node:crypto');
const {validate,official}=require('../lib/catalogo-legislativo');
const w=vm.createContext({});w.window=w;
const run=f=>vm.runInContext(fs.readFileSync('dados/'+f,'utf8'),w,{filename:f});
for(const f of ['legislacao-s13.js','legislacao-lei001.js','legislacao-lei9469-integral.js','legislacao-lei8112-integral.js','legislacao-au2023-001.js','legislacao-au2023-mci.js'])run(f);
const snapshot=()=>JSON.parse(JSON.stringify(w.AGU_LEGAL_CORPUS));const b=snapshot(), stats=validate(b);
const file='legislacao-au2023-4320.js';
a.equal(createHash('sha256').update(fs.readFileSync('dados/'+file)).digest('hex'),'ad2a1584b1076d6b2b4fe15ef0e99d378b83c8b5fbc4dd30c70d401b1509ba5c');
run(file);const c=snapshot(), law=c.laws.at(-1);
a.deepEqual(c.laws.slice(0,-1),b.laws);a.deepEqual(c.relations,b.relations);
a.deepEqual(validate(c,b),{laws:stats.laws+1,articles:stats.articles+116,units:stats.units+344,integral:stats.integral});
a.equal(law.contentCoverage,'partial');a.equal(law.textVerification.scope,'articles_only_annexes_linked');
a.equal(law.structure.length,35);
a.deepEqual(law.articles.filter(x=>/^L4320:art\d+$/.test(x.id)).map(x=>x.id),Array.from({length:115},(_,i)=>'L4320:art'+(i+1)));
a.equal(law.articles.filter(x=>x.sourceNotices).length,9);
a.ok(law.articles.every(x=>(x.sourceNotices??[]).every(n=>official(n.url))));
a.match(law.articles[0].sourceNotices[0].text,/não foram transcritos/);
for(const n of [101,113]){
 const links=law.articles.find(x=>x.id==='L4320:art'+n).sourceNotices.map(n=>n.url);
 a.ok(links.some(u=>u.includes('anexo-pl.pdf')) && links.some(u=>u.includes('do-16-07-2012')) && links.some(u=>u.includes('manual-de-contabilidade')));
}
a.match(law.articles.find(x=>x.id==='L4320:art59').sourceNotices[0].text,/não aponta para o art. 67 da Constituição de 1988/);
a.ok(!fs.readFileSync('docs/REMISSOES-LEITOR-001.csv','utf8').includes('"L4320","L4320:art59","§ 1º","CF88"'));
run(file);a.deepEqual(snapshot(),c);
console.log('L4320_VALIDACAO_OK 116/344/35; anexos separados; nenhuma mudança em registros antigos.');
