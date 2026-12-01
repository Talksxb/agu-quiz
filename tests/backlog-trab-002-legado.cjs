'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/backlog-trab-002.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=(s,file)=>{if(file==='index.html')s=require('./ux-agu-mobile-003-legado.cjs')(s,file);if(file==='revisao-inteligente.js')s=require('./aud-ux-011-legado.cjs')(s);const d=delta[file];if(!d)return s;assert.equal(hash(s),d.after,'BACKLOG-TRAB-002: somente o delta explícito; entrada exata '+file);for(const c of [...d.changes].reverse()){assert.equal(s.split(c.after).length,2,'BACKLOG-TRAB-002 trecho único '+file);s=s.replace(c.after,()=>c.before)}assert.equal(hash(s),d.before,'BACKLOG-TRAB-002 restituição exata '+file);return s};
