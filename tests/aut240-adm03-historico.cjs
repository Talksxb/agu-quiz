'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),d=require('./fixtures/aut240-adm03-projection.json');
const sha=b=>C.createHash('sha256').update(b).digest('hex');
module.exports=(s,f)=>{
 if(f!=='index.html'||!s.includes(d.path))return s;
 s=require('./ux-correcao01-historico.cjs')(s,f);
 A.equal(sha(s),d.index.after,'entrada exata AUT240-ADM03');
 A.equal(s.split(d.index.replacement).length,2,'carregamento único AUT240-ADM03');
 const before=s.replace(d.index.replacement,()=>d.index.old);
 A.equal(sha(before),d.index.before,'saída exata AUT240-ADM03');
 return before;
};
