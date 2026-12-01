'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto'),A=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
module.exports=function preview(){
 const source=path.resolve(__dirname,'..'),root=fs.mkdtempSync(path.join(os.tmpdir(),'agu-acervo002-'));
 const delta=JSON.parse(fs.readFileSync(path.join(source,'tests/fixtures/acervo002-delta.json'),'utf8'));
 try{
  fs.cpSync(source,root,{recursive:true,filter:p=>!p.split(path.sep).some(x=>x==='.git'||x==='node_modules'||x.startsWith('artifacts-'))});
  for(const [file,d]of Object.entries(delta))A.equal(hash(fs.readFileSync(path.join(root,file))),d.before,'base literal '+file);
  const patch=path.join(root,'docs/ACERVO-002/adaptacao-pen03.patch');
  cp.execFileSync('git',['apply','--check','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  cp.execFileSync('git',['apply','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  for(const [file,d]of Object.entries(delta))A.equal(hash(fs.readFileSync(path.join(root,file))),d.after,'delta literal '+file);
  return {root,cleanup:()=>fs.rmSync(root,{recursive:true,force:true})};
 }catch(e){fs.rmSync(root,{recursive:true,force:true});throw e}
};
