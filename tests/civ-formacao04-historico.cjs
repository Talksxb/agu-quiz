'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const f=require('./fixtures/civ-formacao04-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(source,file)=>{
 source=require('./lei9469-integral-historico.cjs').restore(source,file);
 const e=f.files[file];if(!e)return source;
 const buf=Buffer.isBuffer(source),s=buf?source.toString('utf8'):source;
 if(!s.includes(e.marker))return source;
 A.equal(sha(s),e.after,'CIV-FORMACAO04: entrada exata '+file);
 const rows=s.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...e.ops].reverse()){
  A.equal(rows.slice(op.start,op.start+op.size).join(''),op.current,'CIV-FORMACAO04: delta literal '+file);
  rows.splice(op.start,op.size,op.before);
 }
 const prior=rows.join('');
 A.equal(sha(prior),e.before,'CIV-FORMACAO04: restituição autenticada '+file);
 return buf?Buffer.from(prior):prior;
};
