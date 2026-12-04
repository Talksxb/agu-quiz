'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/ec142-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const refs=require("./artigos-relacionados-historico.cjs");
const project=(s,file)=>{
 s=refs(s,file);
 const f=d[file];if(!f||!f.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),f.after,'bytes candidatos EC142 '+file);
 for(const x of [...f.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),f.before,'restauração EC142 '+file);
 return s;
};
project.ifActive=(s,file)=>d[file]?.after===sha(refs.ifActive(s,file))?project(s,file):s;
module.exports=project;
