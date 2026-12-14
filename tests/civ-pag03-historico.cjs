'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),f=require('./fixtures/civ-pag03-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
function restore(s,file){
 s=require('./leitor-aa02-historico.cjs')(s,file);
 s=require('./flash-materias-historico.cjs')(s,file);
 const r=f.files[file];if(!r)return s;
 const buf=Buffer.isBuffer(s),t=buf?s.toString('utf8'):s;
 if(!t.includes(r.marker))return s;
 A.equal(sha(t),r.after,'entrada exata CIV-PAG-001 '+file);
 const rows=t.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...r.ops].reverse()){
  A.equal(rows.slice(op.start,op.start+op.size).join(''),op.current,'delta literal CIV-PAG-001 '+file);
  rows.splice(op.start,op.size,op.before);
 }
 const prior=rows.join('');
 A.equal(sha(prior),r.before,'saída exata CIV-PAG-001 '+file);
 return buf?Buffer.from(prior):prior;
}
module.exports=restore;
