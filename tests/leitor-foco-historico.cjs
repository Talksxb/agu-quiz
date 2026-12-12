'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/leitor-foco-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=(s,file)=>{
 s=require('./cf88-integral-historico.cjs')(s,file);
 s=require("./praticar-agu-historico.cjs")(s,file);
 const f=d[file];if(!f||!f.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),f.after,'bytes candidatos Leitor Foco '+file);
 for(const x of [...f.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),f.before,'restauração Leitor Foco '+file);
 return s;
};
