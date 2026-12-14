'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const f=require('./fixtures/leitor-aa02-projection.json'),sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(source,file)=>{
 source=require("./ec143-historico.cjs")(source,file);
 const e=f[file];if(!e)return source;
 const isBuf=Buffer.isBuffer(source),s=isBuf?source.toString('utf8'):source;
 if(!s.includes(e.marker))return source;
 A.equal(sha(s),e.after,'LEITOR-AA02: entrada exata '+file);
 const rows=s.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...e.ops].reverse()){
  A.equal(rows.slice(op.start,op.start+op.size).join(''),op.current,'LEITOR-AA02: delta literal '+file);
  rows.splice(op.start,op.size,op.before);
 }
 const prior=rows.join('');
 A.equal(sha(prior),e.before,'LEITOR-AA02: restituição autenticada '+file);
 return isBuf?Buffer.from(prior):prior;
};
if(require.main===module){
 for(const [file,e] of Object.entries(f)){
  const current=require('./ec143-historico.cjs')(fs.readFileSync(path.join(__dirname,'..',file)),file),prior=module.exports(current,file);
  A.equal(sha(current),e.after);A.equal(sha(prior),e.before);
  A.deepEqual(module.exports(prior,file),prior);
  A.throws(()=>module.exports(Buffer.concat([current,Buffer.from('\n')]),file),/entrada exata/);
 }
 console.log('LEITOR_AA02_PROJECTION_OK',Object.keys(f).length);
}
