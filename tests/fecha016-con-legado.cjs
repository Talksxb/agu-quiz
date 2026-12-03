'use strict';
// Reconstitui somente arquivos com o delta constitucional congelado, antes das cadeias anteriores.
const A=require('node:assert/strict'),C=require('node:crypto'),delta=require('./fixtures/fecha016-con-delta.json');
const hash=b=>C.createHash('sha256').update(b).digest('hex');
// PC-16 tema: restituição única e compartilhada pelos dois ramos históricos.
// As versões anteriores passam intactas; os hashes e asserções originais permanecem.
function restorePC16Theme(input,file){
 if(file!=='recursos-curriculares.js')return input;
 const bytes=Buffer.from(input);
 if(hash(bytes)!=='1a157d077a4dbfb5d0e5da71ccb7ffe5d8bb755a5e71681d428b48b65f9bda45')return input;
 const prefix=bytes.subarray(0,8029);
 A.equal(hash(prefix),'5ab7eca8ae437e496fa8d8c00a451e48f455b4c748e407e2ca2b7f9629985396','PC-16 tema restituição literal do arquivo anterior');
 return Buffer.isBuffer(input)?prefix:prefix.toString('utf8');
}
module.exports=(input,file)=>{
 input=restorePC16Theme(input,file);
 const d=delta[file];if(!d)return input;const bytes=Buffer.from(input);
 if(hash(bytes)===d.before)return input;
 A.equal(hash(bytes),d.after,'FECHA-016 somente o delta explícito; entrada exata '+file);
 const out=[];let pos=0;
 for(const [offset,count,b64] of d.edits){out.push(bytes.subarray(pos,offset),Buffer.from(b64,'base64'));pos=offset+count;}
 out.push(bytes.subarray(pos)); const prior=Buffer.concat(out);
 A.equal(hash(prior),d.before,'FECHA-016 restituição exata '+file);return Buffer.isBuffer(input)?prior:prior.toString('utf8');
};
module.exports.restorePC16Theme=restorePC16Theme;
