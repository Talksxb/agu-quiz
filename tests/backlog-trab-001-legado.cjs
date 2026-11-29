'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/backlog-trab-001.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=(s,file)=>{s=require('./backlog-trab-002-legado.cjs')(s,file);const d=delta[file];if(!d)return s;assert.equal(hash(s),d.after,'BACKLOG-TRAB-001: somente o delta explícito; entrada exata '+file);for(const c of [...d.changes].reverse()){assert.equal(s.split(c.after).length,2,'BACKLOG-TRAB-001 trecho único '+file);s=s.replace(c.after,()=>c.before)}assert.equal(hash(s),d.before,'BACKLOG-TRAB-001 restituição exata '+file);return s};
