'use strict';
const A=require('node:assert/strict'),fixture=require('./fixtures/lei003-activation-delta.json');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const project=(s,file)=>{
 const d=fixture[file];
 if(!d||sha(s)===d.before)return s;
 A.equal(sha(s),d.after,'bytes candidatos LEI-003 '+file);
 for(const x of [...d.changes].reverse()){
  A.equal(s.split(x.after).length,2,'delta único LEI-003 '+file);
  s=s.replace(x.after,()=>x.before);
 }
 A.equal(sha(s),d.before,'restituição literal anterior ao LEI-003 '+file);
 return s;
};
project.ifActive=(s,file)=>fixture[file]?.after===sha(s)?project(s,file):s;
module.exports=project;
