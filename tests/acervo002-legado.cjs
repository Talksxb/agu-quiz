'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/acervo002-delta.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
// Compõe a cadeia histórica sem alterar fixtures, hashes ou asserções anteriores.
module.exports=(s,file)=>{
 const d=delta[file];if(!d)return s;
 if(hash(s)===d.before)return s;
 A.equal(hash(s),d.after,'ACERVO-002: somente o delta explícito; entrada exata '+file);
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'ACERVO-002 trecho único '+file);s=s.replace(c.after,()=>c.before)}
 A.equal(hash(s),d.before,'ACERVO-002 restituição literal '+file);return s;
};
