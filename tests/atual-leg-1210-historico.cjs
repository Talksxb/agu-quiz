'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const targets=require('./fixtures/atual-leg-1210-projection.json');
const readerDelta=require('./fixtures/ux-leit-007a-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
// O teste histórico parte dos bytes exatos anteriores; apenas o delta de 10/12 é retirado.
function readerPrior(source,file){
 // UX-LEIT-007A: autentica os bytes novos e retira somente o delta congelado antes da cadeia anterior.
 const u=readerDelta[file];
 if(u){const bytes=Buffer.isBuffer(source),s0=bytes?source.toString('utf8'):source;
  if(s0.includes(u.marker)){A.equal(sha(s0),u.after,'UX-LEIT-007A: entrada exata '+file);let s=s0;
   for(const {before,after} of [...u.changes].reverse()){A.equal(s.split(after).length,2,'UX-LEIT-007A: delta literal único '+file);s=s.replace(after,()=>before)}
   A.equal(sha(s),u.before,'UX-LEIT-007A: restituição exata '+file);source=bytes?Buffer.from(s):s;
  }
 }
 return source;
}
module.exports=(source,file)=>{
 source=readerPrior(source,file);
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

module.exports.readerPrior=readerPrior;
