'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto'),A=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
// O produto testado é a própria árvore ativada. Só o predecessor é temporário.
module.exports=function activatedProduct(){
 const source=path.resolve(__dirname,'..'),root=fs.mkdtempSync(path.join(os.tmpdir(),'agu-acervo002-'));
 const delta=JSON.parse(fs.readFileSync(path.join(source,'tests/fixtures/acervo002-delta.json'),'utf8'));
 const origin=JSON.parse(fs.readFileSync(path.join(source,'tests/fixtures/acervo002-origem.json'),'utf8')),sourceFiles={};
 try{
  for(const [file,sha]of Object.entries(origin.sha256))A.equal(hash(fs.readFileSync(path.join(source,file))),sha,'origem editorial intacta '+file);
  for(const [file,d]of Object.entries(delta)){sourceFiles[file]=hash(fs.readFileSync(path.join(source,file)));A.equal(sourceFiles[file],d.after,'produto ativado literal '+file)}
  fs.cpSync(source,root,{recursive:true,filter:p=>!p.split(path.sep).some(x=>x==='.git'||x==='node_modules'||x.startsWith('artifacts-'))});
  const patch=path.join(root,'docs/ACERVO-002/adaptacao-pen03.patch');
  cp.execFileSync('git',['apply','--reverse','--check','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  cp.execFileSync('git',['apply','--reverse','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  for(const [file,d]of Object.entries(delta))A.equal(hash(fs.readFileSync(path.join(root,file))),d.before,'predecessor restituído literal '+file);
  return {mode:'activated-source',root:source,baselineRoot:root,sourceFiles,cleanup:()=>fs.rmSync(root,{recursive:true,force:true})};
 }catch(e){fs.rmSync(root,{recursive:true,force:true});throw e}
};
