'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const fixture=require('./fixtures/flash-materias-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(source,file)=>{
 source=require('./retomar01-historico.cjs')(source,file);
 const e=fixture[file];if(!e)return source;
 const bytes=Buffer.isBuffer(source),s0=bytes?source.toString('utf8'):source;
 if(!e.markers.some(m=>s0.includes(m)))return source;
 A.equal(sha(s0),e.after,'Flashcards por matéria: entrada exata '+file);
 let s=s0;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'Flashcards por matéria: delta literal único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(sha(s),e.before,'Flashcards por matéria: restituição exata '+file);
 return bytes?Buffer.from(s):s;
};
if(require.main===module){
 for(const [file,hashes] of Object.entries(fixture)){
  const bytes=require('./retomar01-historico.cjs')(fs.readFileSync(path.join(__dirname,'..',file)),file),prev=module.exports(bytes,file);
  A.equal(sha(bytes),hashes.after); A.equal(sha(prev),hashes.before);
  A.deepEqual(module.exports(prev,file),prev);
  A.throws(()=>module.exports(Buffer.concat([bytes,Buffer.from('\n')]),file),/entrada exata/);
 }
 console.log('FLASH_MATERIAS_PROJECAO_OK');
}
