'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const f=require('./fixtures/cf88-integral-projection.json');
const hash=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(input,file)=>{
 input=require('./civ-pag03-historico.cjs')(input,file);
 const e=f[file];if(!e)return input;
 const orig=input,s0=Buffer.isBuffer(orig)?orig.toString('utf8'):orig;
 if(!e.changes.some(c=>s0.includes(c.after)))return input;
 A.equal(hash(s0),e.after,'CF88 integral: entrada exata '+file);
 let s=s0;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'CF88 integral: delta único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(hash(s),e.before,'CF88 integral: saída exata '+file);
 return Buffer.isBuffer(orig)?Buffer.from(s):s;
};
