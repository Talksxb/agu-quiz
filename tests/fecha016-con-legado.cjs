'use strict';
// Reconstitui somente arquivos com o delta constitucional congelado, antes das cadeias anteriores.
const A=require('node:assert/strict'),C=require('node:crypto'),delta=require('./fixtures/fecha016-con-delta.json');
const hash=b=>C.createHash('sha256').update(b).digest('hex');
module.exports=(input,file)=>{
 input=require("./esp-ia-002-historico.cjs")(input,file);
 input=require('./cf88-integral-historico.cjs')(input,file);
 if(file==='recursos-curriculares.js'){
  const restored=require('./enap-tgpfh-cards-historico.cjs')(input.toString(),file);
  input=Buffer.isBuffer(input)?Buffer.from(restored):restored;
 }
 const d=delta[file];if(!d)return input;const bytes=Buffer.from(input);
 if(hash(bytes)===d.before)return input;
 A.equal(hash(bytes),d.after,'FECHA-016 somente o delta explícito; entrada exata '+file);
 const out=[];let pos=0;
 for(const [offset,count,b64] of d.edits){out.push(bytes.subarray(pos,offset),Buffer.from(b64,'base64'));pos=offset+count;}
 out.push(bytes.subarray(pos)); const prior=Buffer.concat(out);
 A.equal(hash(prior),d.before,'FECHA-016 restituição exata '+file);return Buffer.isBuffer(input)?prior:prior.toString('utf8');
};
