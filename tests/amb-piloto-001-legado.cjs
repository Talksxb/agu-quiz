'use strict';
// Projeta somente o delta do piloto. O trabalho antigo é testado em cópia,
// nunca com hashes atualizados por conveniência ou com asserções omitidas.
const A=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),cp=require('node:child_process'),delta=require('./fixtures/amb-piloto-001-delta.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function project(file,s){
 const d=delta[file];A.ok(d,'projeção não autorizada para '+file);
 const ele=require('./ele001-legado.cjs');const before=ele.ifActive(file,s);
 if(before!==s)s=require('./acervo004-legado.cjs').history(file,before);
 A.equal(hash(s),d.after,'AMB produto exato '+file);
 for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2,'AMB trecho único '+file);s=s.replace(c.after,()=>c.before);}
 A.equal(hash(s),d.before,'AMB restituição literal '+file);return s;
}
// Para jornada que compara bytes HTTP, projeta apenas a entrada da
// restituição histórica. A fonte ativa e a URL continuam intactas.
project.history=(file,s)=>{
 const d=delta[file];A.ok(d,'projeção não autorizada para '+file);
 const fingerprint=hash(s);
 if(fingerprint===d.before)return s;
 if(fingerprint===d.after)return project(file,s);
 // Callers that validate the active branch (and Pages) may start from
 // PEN-05 + AMB. Authenticate and remove only PEN-05 before restoring AMB.
 return project(file,require('./acervo004-legado.cjs').history(file,s));
};
module.exports=project;
if(require.main===module){
 const test=process.argv[2];A.match(test,/^tests\/[a-z0-9-]+\.(?:[cm]?js)$/);
 A.ok(!test.startsWith('tests/amb-piloto-001-'),'não projetar os testes da versão em validação');
 A.ok(!process.env.AGU_TEST_URL,'não mascarar nem substituir os bytes HTTP da publicação');
 const source=path.resolve(__dirname,'..'),work=fs.mkdtempSync(path.join(os.tmpdir(),'agu-legacy-pre-amb-'));
 try{
  for(const item of fs.readdirSync(source)){
   const from=path.join(source,item),to=path.join(work,item);
   if(['.git','.pw','.chromium-cache','.npm-cache'].includes(item))continue;
   if(delta[item]){const prior=fs.readFileSync(from,'utf8');const pen=require('./acervo004-legado.cjs');fs.writeFileSync(to,project(item,pen.history(item,prior)));continue;}
   // Segue copiando a árvore real da candidata; somente index e review são projetados.
   if(item==='node_modules'){fs.symlinkSync(from,to,'dir');continue;}
   fs.cpSync(from,to,{recursive:true,filter:n=>!n.split(path.sep).some(x=>x.startsWith('artifacts-'))});
  }
  const env={...process.env,AGU_PEN05_HISTORICAL_PROJECTION:'1',AGU_AMB_HISTORICAL_PROJECTION:'1'};
  // LEG10 usa git show HEAD para conferir o mesmo dataset GOV001; consulta
  // o Git original somente para esse teste, sem modificar índice ou HEAD.
  if(test==='tests/leg10-validacao.js')env.GIT_DIR=cp.execFileSync('git',['rev-parse','--absolute-git-dir'],{cwd:source,encoding:'utf8'}).trim();
  const r=cp.spawnSync(process.execPath,[test,...process.argv.slice(3)],{cwd:work,stdio:'inherit',env});
  if(r.error)throw r.error;process.exitCode=r.status??1;
  for(const d of fs.readdirSync(path.join(work,'tests')).filter(d=>d.startsWith('artifacts-'))){
   fs.cpSync(path.join(work,'tests',d),path.join(source,'tests',d),{recursive:true});
  }
 }finally{fs.rmSync(work,{recursive:true,force:true});}
}
