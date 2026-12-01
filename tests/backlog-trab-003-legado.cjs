'use strict';
const crypto=require('node:crypto'),assert=require('node:assert/strict'),d=require('./fixtures/backlog-trab-003.json');
const blob=s=>{const b=Buffer.from(s,'utf8');return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')};
module.exports=(s,f)=>{if(f==='index.html'){const j=require('./trab003-mobile003-reconciliation.cjs');if(j.isCombined(s))return j.split(s).common;}const x=d[f];if(!x)return s;assert.equal(blob(s),x.after,'TRAB003 entrada exata '+f);for(const c of [...x.changes].reverse()){assert.equal(s.split(c.after).length,2,'TRAB003 âncora única '+f);s=s.replace(c.after,()=>c.before)}assert.equal(blob(s),x.before,'TRAB003 restituição exata '+f);return s};
