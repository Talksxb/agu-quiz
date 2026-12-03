'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto'),A=require('node:assert/strict');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
// O produto testado é a própria árvore ativada. Só o predecessor é temporário.
module.exports=function activatedProduct(){
 const source=path.resolve(__dirname,'..'),root=fs.mkdtempSync(path.join(os.tmpdir(),'agu-acervo002-')),predecessor=fs.mkdtempSync(path.join(os.tmpdir(),'agu-acervo003-predecessor-'));
 const currentDelta=require('./fixtures/acervo003-delta.json'),currentOrigin=require('./fixtures/acervo003-origem.json'),project=require('./acervo002-legado.cjs').pen04;
 const constitutional=require('./fecha016-con-legado.cjs'),active=fs.mkdtempSync(path.join(os.tmpdir(),'agu-acervo003-ativado-'));
 const amb=require('./amb-piloto-001-legado.cjs'),ambDelta=require('./fixtures/amb-piloto-001-delta.json');
 const ele=require('./ele001-legado.cjs');
 const frozenRead=file=>{
  const s=ele.ifActive(file,fs.readFileSync(path.join(source,file),'utf8'));
  if(!Object.hasOwn(ambDelta,file))return constitutional(s,file);
  if(process.env.AGU_AMB_HISTORICAL_PROJECTION==='1'){
   A.equal(hash(s),ambDelta[file].before,'AMB projeção composta já autenticada '+file);
   return constitutional(s,file);
  }
  const prior=require('./acervo004-legado.cjs').history(file,s);
  return constitutional(amb.history(file,prior),file);
 };
 const delta=JSON.parse(fs.readFileSync(path.join(source,'tests/fixtures/acervo002-delta.json'),'utf8'));
 const origin=JSON.parse(fs.readFileSync(path.join(source,'tests/fixtures/acervo002-origem.json'),'utf8')),sourceFiles={};
 try{
  for(const [file,sha]of Object.entries(origin.sha256))A.equal(hash(fs.readFileSync(path.join(source,file))),sha,'origem editorial intacta '+file);
  for(const [file,sha]of Object.entries(currentOrigin.sha256))A.equal(hash(fs.readFileSync(path.join(source,file))),sha,'origem editorial PEN-04 intacta '+file);
  for(const [file,d]of Object.entries(currentDelta)){const s=frozenRead(file);A.equal(hash(s),d.after,'PEN-04 produto ativado literal '+file);A.equal(hash(project(s,file)),d.before,'PEN-04 predecessor literal '+file)}
  for(const [file,d]of Object.entries(delta)){const s=frozenRead(file);sourceFiles[file]=hash(fs.readFileSync(path.join(source,file)));A.equal(hash(project(s,file)),d.after,'PEN-03 produto preservado literal '+file)}
  fs.cpSync(source,root,{recursive:true,filter:p=>!p.split(path.sep).some(x=>x==='.git'||x==='node_modules'||x.startsWith('artifacts-'))});
  for(const file of new Set([...Object.keys(ambDelta),...Object.keys(require('./fixtures/fecha016-con-delta.json')),...Object.keys(require('./fixtures/ele001-projection.json'))])){fs.writeFileSync(path.join(root,file),frozenRead(file))}
  fs.cpSync(root,active,{recursive:true});
  for(const file of Object.keys(currentDelta)){const p=path.join(root,file);fs.writeFileSync(p,project(fs.readFileSync(p,'utf8'),file))}
  fs.cpSync(root,predecessor,{recursive:true});
  const patch=path.join(root,'docs/ACERVO-002/adaptacao-pen03.patch');
  cp.execFileSync('git',['apply','--reverse','--check','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  cp.execFileSync('git',['apply','--reverse','--unidiff-zero',patch],{cwd:root,stdio:'pipe'});
  for(const [file,d]of Object.entries(delta))A.equal(hash(fs.readFileSync(path.join(root,file))),d.before,'predecessor restituído literal '+file);
  return {mode:'activated-source',root:source,activatedRoot:active,baselineRoot:root,predecessorRoot:predecessor,sourceFiles,cleanup:()=>{fs.rmSync(active,{recursive:true,force:true});fs.rmSync(root,{recursive:true,force:true});fs.rmSync(predecessor,{recursive:true,force:true})}};
 }catch(e){fs.rmSync(active,{recursive:true,force:true});fs.rmSync(root,{recursive:true,force:true});fs.rmSync(predecessor,{recursive:true,force:true});throw e}
};
