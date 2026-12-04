'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/artigos-relacionados-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const rem=require("./remissoes-historico.cjs");
const project=(s,file)=>{
 s=rem(s,file);
 const f=d[file];if(!f||!f.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),f.after,'bytes candidatos Artigos relacionados '+file);
 for(const x of [...f.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),f.before,'restauração Artigos relacionados '+file);
 return s;
};
project.ifActive=(s,file)=>d[file]?.after===sha(rem.ifActive(s,file))?project(s,file):s;
module.exports=project;
