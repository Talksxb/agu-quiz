'use strict';
const A=require('node:assert/strict'), crypto=require('node:crypto'), manifest=require('./fixtures/ele001-projection.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function project(file,s){
 s=require('./lei001-historico.cjs').ifActive(s,file);
 const d=manifest[file]; A.ok(d); A.equal(hash(s),d.after,'ELE candidato exato '+file);
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'ELE trecho único '+file);s=s.replace(c.after,()=>c.before);}
 A.equal(hash(s),d.before,'ELE predecessor literal '+file);return s;
}
project.ifActive=(file,s)=>{s=require('./lei001-historico.cjs').ifActive(s,file);return manifest[file]?.after===hash(s)?project(file,s):s;};
module.exports=project;
