'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const here=(p)=>require('node:path').resolve(__dirname,'..',p);
const old='dados/questoes-vigentes-gov003.js', extra='dados/questoes-vigentes-au2015-11.js';
const b=fs.readFileSync(here(old));A.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'c75299648641e8f61bbf32bd858bde1e04e716ea');
const w={};vm.createContext(w);vm.runInContext(b.toString(),w);
const before=w.AGUCurrentQuestions.items.slice();A.equal(before.length,20);
const m=fs.readFileSync(here(extra),'utf8');vm.runInContext(m,w);vm.runInContext(m,w);
const data=w.AGUCurrentQuestions.items;A.equal(data.length,31);
for(let i=0;i<before.length;i++)A.equal(data[i],before[i]);
const add=require(here(extra)),legacy=require(here('dados/questoes-agu-2015.js')),contract=require(here('questoes-vigentes.js'));
A.deepEqual(add.map(q=>q.n),[1,2,4,5,8,11,26,51,52,53,139]);
for(const q of add){const h=legacy.find(x=>x.n===q.n);A.equal(q.historicalKey,h.key);A.equal(q.code,h.code);A.ok(contract.eligible(q));A.equal(q.reproductionStatus,'admissivel_verificada');A.ok(q.pages.every(p=>Number.isInteger(p)&&p>=1));}
A.equal(new Set(data.map(q=>q.id)).size,31);
A.equal(data.filter(q=>q.discipline==='Advocacia Pública').length,5);
A.equal(contract.KEY,'agu_gov_003_treino_vigente_v1');
console.log('AU2015 VIGENTES11: 31 total, 5 em Advocacia Pública, legado preservado');
