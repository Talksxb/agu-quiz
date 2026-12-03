'use strict';
const A=require('node:assert/strict'),fixture=require('./fixtures/lei002-delta.json');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
module.exports=(s,file)=>{
 if(file!=='index.html'||!s.includes(fixture.added))return s;
 A.equal(sha(s),fixture.after,'bytes candidatos LEI-002');
 A.equal(s.split(fixture.added).length,2,'script LEI-002 único');
 s=s.replace(fixture.added,'');
 A.equal(sha(s),fixture.before,'restauração exata anterior a LEI-002');
 return s;
};
