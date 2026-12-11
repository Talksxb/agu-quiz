'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),m=require('./fixtures/ux-figura-foco01.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(s,f)=>{
 if(f!=='metodo-agu.js'||!s.includes(m.current))return s;
 A.equal(sha(s),m.after,'entrada exata UX-FIGURA-FOCO01');
 A.equal(s.split(m.current).length,2,'delta literal único UX-FIGURA-FOCO01');
 const out=s.replace(m.current,m.previous);
 A.equal(sha(out),m.before,'restituição UX-FIGURA-FOCO01');
 return out;
};
