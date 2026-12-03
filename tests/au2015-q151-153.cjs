'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const m=require('../questoes-vigentes.js'),legacy=require('../dados/questoes-agu-2015.js'),data=require('../dados/questoes-vigentes-gov003.js');
const d=require('./fixtures/au2015-q151-153-delta.json'),historical=require('./au2015-q151-153-legado.cjs');
const raw=fs.readFileSync(path.join(__dirname,'..',d.file),'utf8');
const before=historical(raw,d.file);
const load=s=>{const w={};vm.runInNewContext(s,w);return JSON.parse(JSON.stringify(w.AGUCurrentQuestions.items))};
const past=load(before),present=load(raw),lot=present.slice(past.length);
A.equal(past.length,17);A.equal(present.length,20);A.deepEqual(present.slice(0,17),past);
A.deepEqual(lot,data.au2015_q151_153);A.deepEqual(lot.map(x=>x.n),[151,152,153]);
A.equal(new Set(present.map(q=>q.id)).size,20);A(!present.some(q=>q.n===154));
A.equal(legacy.length,200);A.equal(legacy.filter(q=>q.key==='X').length,8);A.equal(legacy.find(q=>q.n===154).key,'C');
A.deepEqual(lot.map(q=>q.pages),[[76],[76],[77]]);
A.deepEqual(lot.map(q=>q.code),['PEN-02','PEN-02','PEN-03']);
A.equal(new Set(lot.map(q=>q.command)).size,1);
for(const q of lot){
 A.equal(q.id,'AGU-2015-187AGU-001-07-Q'+q.n);A.equal(q.discipline,'Direito Penal');A.equal(q.source.date,'2015-10-11');
 A.match(q.abbreviations,/Grupo III/);A.match(q.source.license,/exclusivamente didática, com indicação da fonte/);
 A.match(q.source.examUrl,/187AGU_001_07\.pdf$/);A.match(q.source.keyUrl,/Gab_Definitivo_187AGU_001_07_SUPER-A4\.pdf#page=1$/);
 A.equal(q.historicalKey,legacy.find(r=>r.n===q.n).key);A.equal(q.historicalKey,'E');A.equal(q.currentKey,'E');
 A.equal(q.reproductionStatus,'admissivel_verificada');A(m.eligible(q));A(m.grade(q,'E'));A.equal(m.grade(q,'C'),false);A.equal(m.grade(q,'X'),null);
}
A.equal(historical(before,d.file),before);A.throws(()=>historical(raw+'\n',d.file));A.throws(()=>historical(raw.replace('exclusivamente','somente'),d.file));
const history={schema:1,attempts:[past[0],...lot].map((q,i)=>({id:String(i),question:q.id,selected:q.currentKey,correct:true,date:'2026-12-02T00:00:00Z'}))};
A(m.validHistory(history,present));A(m.validHistory({schema:1,attempts:history.attempts.slice(0,1)},present));
const catalog=require('../recursos-curriculares.js').collect({AGUCurrentQuestions:{items:present},AGUVigenteContract:m});
A.equal(catalog.topics.reduce((sum,t)=>sum+t.official.length,0),20);
console.log('AU2015_Q151_153_NODE_OK: 20 ativos na candidata, 17 anteriores idênticos, 3 E/E, licença e histórico.');
module.exports=lot;
