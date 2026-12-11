'use strict';
const a=require('node:assert/strict'),c=require('node:crypto');
const d=require('./fixtures/aut240-lote02-projection.json');
const sha=s=>c.createHash('sha256').update(s).digest('hex');
module.exports=(s,f)=>{
 s=require('./jornada01-historico.cjs')(s,f);
 if(f!=='index.html')return s;
 for(const e of [...d.layers].reverse()){
  if(!s.includes(e.path))continue;
  a.equal(sha(s),e.after,'bytes integrais da edição AUT240 '+e.path);
  a.equal(s.split(e.new).length,2,'delta literal AUT240 '+e.path);
  s=s.replace(e.new,()=>e.old);
  a.equal(sha(s),e.before,'restituição AUT240 '+e.path);
 }
 return s;
};
