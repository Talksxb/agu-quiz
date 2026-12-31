'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/acervo002-delta.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
// Compõe a cadeia histórica sem alterar fixtures, hashes ou asserções anteriores.
const pen04Delta=require('./fixtures/acervo003-delta.json');
// Apenas a projeção exata do sucessor PEN-04 é admitida; checks ACERVO-002 permanecem.
function pen04(s,file){
 const d=pen04Delta[file];if(!d||hash(s)!==d.after)return s;
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'ACERVO-003 trecho único '+file);s=s.replace(c.after,()=>c.before)}
 A.equal(hash(s),d.before,'ACERVO-003 restituição literal '+file);return s;
}
module.exports=(s,file)=>{
 if(file==="catalogo-disciplinas.js")s=require("./esp-ia-002-historico.cjs")(s,file);
 if(file==='index.html'&&s.includes('dados/legislacao-lei001.js'))s=require('./lei001-historico.cjs')(s,file);
 s=require('./ele001-legado.cjs').ifActive(file,s);
 s=pen04(s,file);
 const d=delta[file];if(!d)return s;
 if(hash(s)===d.before)return s;
 A.equal(hash(s),d.after,'ACERVO-002: somente o delta explícito; entrada exata '+file);
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'ACERVO-002 trecho único '+file);s=s.replace(c.after,()=>c.before)}
 A.equal(hash(s),d.before,'ACERVO-002 restituição literal '+file);return s;
};

module.exports.pen04=pen04;
