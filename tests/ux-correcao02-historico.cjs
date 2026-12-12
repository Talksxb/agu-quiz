'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const v=require('./fixtures/ux-correcao02-projection.json');
const sha=b=>C.createHash('sha256').update(b).digest('hex');
function restore(s,f){
 s=require('./cf88-integral-historico.cjs')(s,f);
 if(f!==v.file||!s.includes(v.marker))return s;
 A.equal(sha(s),v.after,'entrada exata UX-CORRECAO-02');
 for(const {old,new:line} of [...v.changes].reverse()){
  A.equal(s.split(line).length,2,'delta literal UX-CORRECAO-02');
  s=s.replace(line,()=>old);
 }
 A.equal(sha(s),v.before,'saída exata UX-CORRECAO-02');
 return s;
}
module.exports=restore;
if(require.main===module){
 const raw=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 A.equal(sha(restore(raw,'index.html')),v.before);
 A.throws(()=>restore(require('./cf88-integral-historico.cjs')(raw,'index.html')+'\n','index.html'),/entrada exata UX-CORRECAO-02/);
 A.equal(restore(restore(raw,'index.html'),'index.html'),restore(raw,'index.html'));
 console.log('UX_CORRECAO02_DADOS_OK');
}
