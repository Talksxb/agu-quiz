'use strict';
// Restituição estrita, sem substituir hashes anteriores por hashes arbitrários.
const A=require('node:assert/strict'),C=require('node:crypto'),delta=require('./fixtures/fecha013-legislacao-delta.json');
const blob=s=>{const b=Buffer.from(s,'utf8');return C.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};
module.exports=(s,file)=>{if(file==='recursos-curriculares.js')s=require('./enap-tgpfh-cards-historico.cjs')(s,file);const d=delta[file];if(!d)return s;if(blob(s)===d.beforeBlob)return s;A.equal(blob(s),d.afterBlob,'FECHA-013 legislação: entrada exata '+file);for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'delta único '+file);s=s.replace(c.after,()=>c.before)}A.equal(blob(s),d.beforeBlob,'FECHA-013 legislação: restituição '+file);return s};
