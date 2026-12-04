'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/oficial01-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const next=require('./oficial02-historico.cjs');
const project=(s,file)=>{
 s=next(s,file);
 const f=d[file];if(!f||!f.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),f.after,'bytes candidatos OFICIAL01 '+file);
 for(const x of [...f.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),f.before,'restauração OFICIAL01 '+file);
 return s;
};
project.ifActive=(s,file)=>{s=next.ifActive(s,file);return d[file]?.after===sha(s)?project(s,file):s;};
module.exports=project;
