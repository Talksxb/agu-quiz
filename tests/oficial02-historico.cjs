'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/oficial02-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const update=require('./ec142-historico.cjs');
const project=(s,file)=>{
 s=update(s,file);
 const f=d[file];if(!f||!f.changes.some(x=>s.includes(x.after)))return s;
 A.equal(sha(s),f.after,'bytes candidatos OFICIAL02 '+file);
 for(const x of [...f.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),f.before,'restauração OFICIAL02 '+file);
 return s;
};
project.ifActive=(s,file)=>{s=update.ifActive(s,file);return d[file]?.after===sha(s)?project(s,file):s;};
module.exports=project;
