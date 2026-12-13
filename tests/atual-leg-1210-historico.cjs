'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const targets=require('./fixtures/atual-leg-1210-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
// O teste histórico parte dos bytes exatos anteriores; apenas o delta de 10/12 é retirado.
module.exports=(source,file)=>{
 const e=targets[file];if(!e)return source;
 const bytes=Buffer.isBuffer(source),s0=bytes?source.toString('utf8'):source;
 if(!s0.includes(e.marker))return source;
 A.equal(sha(s0),e.after,'Retomar01: entrada exata antes da projeção Atual-Leg 10/12 — '+file);
 let s=s0;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'Atual-Leg 10/12: delta literal único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(sha(s),e.before,'Atual-Leg 10/12: restituição exata '+file);
 return bytes?Buffer.from(s):s;
};
