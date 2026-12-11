'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/ux-agu-mobile-003-delta.json');
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
module.exports=(s,file)=>{
 if(file==='backup-local-s20.js')s=require('./ux-aa01-historico.cjs')(s,file);
 if(file==='leitor-juridico.js')s=require('./lei001-historico.cjs').ifActive(s,file);
 if(file==='dados/questoes-vigentes-gov003.js')s=require('./aud02-135-legado.cjs')(s,file);
 if(file==='index.html'||file==='catalogo-disciplinas.js')s=require('./acervo002-legado.cjs')(s,file);
 const d=delta[file];if(!d)return s;
 assert.equal(blob(s),d.after,'MOBILE-003: somente delta explícito; entrada exata '+file);
 for(const c of [...d.changes].reverse()){assert.equal(s.split(c.after).length,2,'MOBILE-003 trecho único '+file);s=s.replace(c.after,()=>c.before)}
 assert.equal(blob(s),d.before,'MOBILE-003 restituição exata '+file);return s;
};
