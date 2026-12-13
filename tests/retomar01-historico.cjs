'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const fixture=require('./fixtures/retomar01-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const restoreCurrent=(source,file)=>require('./atual-leg-1210-historico.cjs')(require('./tjdft-df002-historico.cjs')(source,file),file);
module.exports=(source,file)=>{
 source=restoreCurrent(source,file);
 const e=fixture[file];if(!e)return source;
 const bytes=Buffer.isBuffer(source),s0=bytes?source.toString('utf8'):source;
 if(!e.markers.some(m=>s0.includes(m)))return source;
 A.equal(sha(s0),e.after,'Retomar01: entrada exata '+file);
 let s=s0;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'Retomar01: delta literal único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(sha(s),e.before,'Retomar01: restituição exata '+file);
 return bytes?Buffer.from(s):s;
};
if(require.main===module){
 for(const [file,hashes] of Object.entries(fixture)){
  const bytes=restoreCurrent(fs.readFileSync(path.join(__dirname,'..',file)),file),prev=module.exports(bytes,file);
  A.equal(sha(bytes),hashes.after); A.equal(sha(prev),hashes.before);
  A.deepEqual(module.exports(prev,file),prev);
  A.throws(()=>module.exports(Buffer.concat([bytes,Buffer.from('\n')]),file),/entrada exata/);
 }
 console.log('RETOMAR01_PROJECAO_OK');
}
