'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/ux-agu-mobile-003-delta.json');
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
module.exports=(s,file)=>{
 const d=delta[file];if(!d){if(Object.hasOwn(require('./fixtures/fsrs-unico-protected-delta.json').files,file))return require('./fsrs-unico-protected-delta.cjs')(s,file);return s;}
 if(file==='index.html'&&blob(s)!==d.after)s=require('./fsrs-unico-index-delta.cjs')(s);
 assert.equal(blob(s),d.after,'MOBILE-003: somente delta explícito; entrada exata '+file);
 for(const c of [...d.changes].reverse()){assert.equal(s.split(c.after).length,2,'MOBILE-003 trecho único '+file);s=s.replace(c.after,()=>c.before)}
 assert.equal(blob(s),d.before,'MOBILE-003 restituição exata '+file);return s;
};
