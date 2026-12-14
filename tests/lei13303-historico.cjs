'use strict';
const A=require('node:assert/strict'),c=require('node:crypto'),{files}=require('./fixtures/lei13303-projection.json');
const sha=b=>c.createHash('sha256').update(b).digest('hex');
module.exports=(source,file)=>{
 source=require("./tjdft-df004-historico.cjs")(source,file);
 const x=files[file];if(!x)return source;
 const isBuf=Buffer.isBuffer(source);let s=isBuf?source.toString('utf8'):source;
 if(!x.changes.some(v=>s.includes(v.after)))return source;
 A.equal(sha(s),x.after,'LEI-13303: entrada exata '+file);
 for(const {before,after} of [...x.changes].reverse()){
  A.equal(s.split(after).length,2,'LEI-13303: delta único '+file);s=s.replace(after,()=>before);
 }
 A.equal(sha(s),x.before,'LEI-13303: restituição autenticada '+file);
 return isBuf?Buffer.from(s):s;
};
