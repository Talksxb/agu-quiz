'use strict';
const A=require('node:assert/strict'),fixture=require('./fixtures/lei002b-delta.json');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const project=(s,file)=>{
 s=require('./lei002c-historico.cjs')(s,file);
 if(file!=='index.html'||!s.includes(fixture.added))return s;
 A.equal(sha(s),fixture.after,'bytes candidatos LEI-002B');
 A.equal(s.split(fixture.added).length,2,'script LEI-002B único');
 s=s.replace(fixture.added,'');
 A.equal(sha(s),fixture.before,'restauração anterior ao bloco B');
 return s;
};
project.ifActive=(s,file)=>{
 s=require('./lei002c-historico.cjs').ifActive(s,file);
 return file==='index.html'&&sha(s)===fixture.after?project(s,file):s;
};
module.exports=project;
