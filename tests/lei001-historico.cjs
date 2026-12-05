'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/lei001-delta.json');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const project=(source,file)=>{
 source=require('./oficial01-historico.cjs')(source,file);
 source=require('./lei002-historico.cjs')(source,file);
 const d=delta[file];A(d,'arquivo sem delta LEI-001');
 if(sha(source)===d.before)return source;
 A.equal(sha(source),d.after,'bytes candidatos LEI-001 '+file);
 for(const x of [...d.changes].reverse()){
  A.equal(source.split(x.after).length,2,'delta único '+file);
  source=source.replace(x.after,()=>x.before);
 }
 A.equal(sha(source),d.before,'restituição literal LEI-001 '+file);
 return source;
};
project.ifActive=(source,file)=>{
 source=require("./enap-tgpfh-cards-historico.cjs")(source,file);
 source=require('./oficial01-historico.cjs').ifActive(source,file);
 source=require('./lei002-historico.cjs').ifActive(source,file);
 return delta[file]?.after===sha(source)?project(source,file):source;
};
module.exports=project;
