'use strict';
const A=require('node:assert/strict'),fixture=require('./fixtures/lei002c-delta.json');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const project=(s,file)=>{
 s=require('./lei003-historico.cjs').ifActive(s,file);
 if(file!=='index.html'||!s.includes(fixture.added))return s;
 A.equal(sha(s),fixture.after,'bytes candidatos LEI-002C');
 A.equal(s.split(fixture.added).length,2,'script LEI-002C único');
 s=s.replace(fixture.added,'');
 A.equal(sha(s),fixture.before,'restauração anterior ao bloco C');
 return s;
};
project.ifActive=(s,file)=>{
 s=require('./lei003-historico.cjs').ifActive(s,file);
 return file==='index.html'&&sha(s)===fixture.after?project(s,file):s;
};
module.exports=project;
