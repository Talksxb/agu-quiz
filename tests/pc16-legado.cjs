'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/pc16-delta.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function project(f,s){
 s=require('./ele001-legado.cjs').ifActive(f,s);
 const d=delta[f];A.ok(d,'PC-16 arquivo não autorizado '+f);
 A.equal(hash(s),d.after,'PC-16 produto exato '+f);
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'PC-16 trecho único '+f);s=s.replace(c.after,()=>c.before);}
 A.equal(hash(s),d.before,'PC-16 predecessor literal '+f);
 return s;
}
project.ifActive=(file,s)=>{s=require('./lei001-historico.cjs').ifActive(s,file);s=require('./ele001-legado.cjs').ifActive(file,s);return delta[file]?.after===hash(s)?project(file,s):s;};
module.exports=project;
