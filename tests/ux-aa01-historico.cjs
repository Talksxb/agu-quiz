'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),v=require('./fixtures/ux-aa01-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
function restore(s,f){
 s=require('./civ-pag03-historico.cjs')(s,f);
 const r=v[f];if(!r||!s.includes(r.marker))return s;
 A.equal(sha(s),r.after,'entrada exata UX-AA01 '+f);
 const rows=s.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...r.changes].reverse()){
  A.equal(rows.slice(op.at,op.at+op.lines).join(''),op.current,'delta literal UX-AA01 '+f);rows.splice(op.at,op.lines,op.previous);
 }
 const old=rows.join('');
 A.equal(sha(old),r.before,'saída exata UX-AA01 '+f);
 return old;
}
module.exports=restore;
if(require.main===module){
 for(const [f,x] of Object.entries(v)){
  const s=require('./civ-pag03-historico.cjs')(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),f);
  A.equal(sha(s),x.after,f);
  const old=restore(s,f);A.equal(sha(old),x.before);
  A.equal(restore(old,f),old);
  A.throws(()=>restore(s+'\n',f),/entrada exata UX-AA01/);
 }
 console.log('UX_AA01_DADOS_OK',Object.keys(v).length);
}
