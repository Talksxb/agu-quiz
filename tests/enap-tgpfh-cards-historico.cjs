'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),d=require('./fixtures/enap-tgpfh-cards-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
function revert(s,f,manifest){
 const e=manifest[f];if(!e||!e.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),e.after,'produto exato Praticar ENAP '+f);
 for(const c of [...e.changes].reverse()){
  A.equal(s.split(c.after).length,2,'delta único ENAP '+f);
  s=s.replace(c.after,()=>c.before);
 }
 A.equal(sha(s),e.before,'restituição literal ENAP '+f);return s;
}
module.exports=(s,f)=>revert(revert(revert(revert(revert(revert(s,f,require('./fixtures/adm-spr01-projection.json')),f,require('./fixtures/esp-ia-001-projection.json')),f,require('./fixtures/garfo-teoria-geral-projection.json')),f,require('./fixtures/garfo-revisao-projection.json')),f,require('./fixtures/enap-tgpfh-questions-projection.json')),f,d);
