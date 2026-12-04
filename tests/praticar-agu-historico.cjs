'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/praticar-agu-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=(s,file)=>{
 const p=d[file];
 if(!p||!s.includes('praticar-agu.js?v=20261204-praticar01'))return s;
 assert.equal(sha(s),p.after,'bytes candidatos Praticar '+file);
 for(const x of [...p.changes].reverse()){
  assert.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 assert.equal(sha(s),p.before,'restauração Praticar '+file);
 return s;
};
