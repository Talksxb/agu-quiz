'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const model=require('../questoes-vigentes.js'),prior=require('../dados/questoes-agu-2015.js'),legacy=require('../dados/questoes-vigentes-gov003.js');
const snapshot=require('./fixtures/aud02-135-delta.json'),restore=require('./aud02-135-legado.cjs');
const abs=path.join(__dirname,'..',snapshot.file),bytes=fs.readFileSync(abs,'utf8');
const env={};vm.createContext(env);vm.runInContext(require('./au2015-q151-153-legado.cjs')(bytes,snapshot.file),env);
const full=JSON.parse(JSON.stringify(env.AGUCurrentQuestions.items));
assert.deepEqual(full.slice(0,7),legacy.items);
assert.equal(full.length,17);
const lot=full.slice(7);assert.deepEqual(lot.map(x=>x.n),snapshot.q);
assert.equal(new Set(full.map(x=>x.id)).size,17);assert(!full.some(q=>[15,27,31,34,59,74,103,110,124,134,162,179,193].includes(q.n)));
const key=Object.fromEntries(prior.map(q=>[q.n,q.key]));
for(const q of lot){
 assert.equal(q.historicalKey,key[q.n]);assert.equal(q.currentKey,q.historicalKey);
 assert(q.command&&q.stem&&q.pages.length&&q.sources.length&&q.historical&&q.current);
 assert.equal(q.reproductionStatus,'admissivel_verificada');assert(q.source.license.includes('indicação da fonte'));
 assert(model.eligible(q));assert(model.grade(q,q.historicalKey));assert.equal(model.grade(q,'X'),null);
}
assert(lot.find(q=>q.n===56).stem.startsWith('O REP '));
assert.equal(lot.find(q=>q.n===58).status,'atualizada_sem_mudanca_de_resposta');
assert.equal(lot.find(q=>q.n===102).status,'atualizada_sem_mudanca_de_resposta');
assert.equal(restore(bytes,snapshot.file).includes('AUD02-135'),false);
assert.throws(()=>restore(bytes+'\n',snapshot.file));assert.throws(()=>restore(' '+bytes,snapshot.file));
const both={schema:1,attempts:[full[0],lot[0]].map((q,i)=>({id:String(i),question:q.id,selected:q.currentKey,correct:true,date:'2026-12-02T12:00:00Z'}))};
assert(model.validHistory(both,full));
const catalog=require('../recursos-curriculares.js').collect({AGUCurrentQuestions:{items:full},AGUVigenteContract:model});
assert.equal(catalog.topics.reduce((sum,t)=>sum+t.official.length,0),17);

module.exports=lot;
console.log('AUD02_135_NODE_OK: 10 publicáveis, 7 legados preservados e histórico compatível');
