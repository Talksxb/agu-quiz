'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto');
const j=require('./fixtures/jornada01-projection.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=(s,f)=>{
 s=require('./cf88-integral-historico.cjs')(s,f);
 s=require('./civ-leitura01-historico.cjs')(s,f);
 const e=j[f];if(!e||!e.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),e.after,'entrada exata Jornada01 '+f);
 for(const c of [...e.changes].reverse()){
  A.equal(s.split(c.after).length,2,'delta literal Jornada01 '+f);
  s=s.replace(c.after,()=>c.before);
 }
 A.equal(sha(s),e.before,'restituição exata Jornada01 '+f);return s;
};
