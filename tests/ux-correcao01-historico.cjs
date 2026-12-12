'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const v=require('./fixtures/ux-correcao01-projection.json');
const sha=b=>C.createHash('sha256').update(b).digest('hex');
function restore(s,f){
 s=require('./cf88-integral-historico.cjs')(s,f);
 if(f!==v.file||!s.includes(v.marker))return s;
 s=require('./ux-correcao02-historico.cjs')(s,f);
 A.equal(sha(s),v.after,'entrada exata UX-CORRECAO-01');
 for(const {old,new:line} of [...v.changes].reverse()){
  A.equal(s.split(line).length,2,'delta literal UX-CORRECAO-01');
  s=s.replace(line,()=>old);
 }
 A.equal(sha(s),v.before,'saída exata UX-CORRECAO-01');
 return s;
}
module.exports=restore;
if(require.main===module){
 const raw=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 const one=require('./ux-correcao02-historico.cjs')(raw,'index.html');
 A.equal(sha(restore(raw,'index.html')),v.before);
 A.throws(()=>restore(one+'\n','index.html'),/entrada exata UX-CORRECAO-01/);
 A.equal(restore(restore(raw,'index.html'),'index.html'),restore(raw,'index.html'));
 console.log('UX_CORRECAO01_DADOS_OK');
}
