'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const after='e1c016160791a0952d2357d1a59200e1261407582c8e3ba6600b23ab00ba4bff';
const after8112='dcbbad62fd67988bf41f108bff007405262b58e003d87d1fa9403b111dea0bd8';
const loader8112='<script src="dados/legislacao-lei8112-integral.js?v=20261215-lei8112"></script>\n';
const au2023=require('./au2023-leis-historico.cjs');
const sumulasAfter='1ce6d3a4b2c8d14d770ca8e2ffe267f65911b2b369856dc0dbda930ba0ad4312';
const sumulasPrior='520e50880085b2995e7af7250ed9b4a0d233e00ea0547eb8b484e18701567f71';
const sumulasLink='<a href="sumulas-agu.html">Súmulas</a>';
function undoSumulas(source,file){
 if(file!=='livros-agu.html')return source;
 const binary=Buffer.isBuffer(source),raw=binary?source.toString('utf8'):source;
 if(!raw.includes(sumulasLink))return source;
 A.equal(sha(raw),sumulasAfter,'SUMULAS: entrada exata livros-agu.html');
 A.equal(raw.split(sumulasLink).length,2,'SUMULAS: link único');
 const legacy=raw.replace(sumulasLink,'');
 A.equal(sha(legacy),sumulasPrior,'SUMULAS: restituição autenticada');
 return binary?Buffer.from(legacy):legacy;
}
function undo8112(source,file){
 source=au2023.restore(source,file);
 if(file!=='index.html')return source;
 const binary=Buffer.isBuffer(source),raw=binary?source.toString('utf8'):source;
 if(!raw.includes(loader8112))return source;
 A.equal(sha(raw),after8112,'L8112: entrada exata index.html');
 A.equal(raw.split(loader8112).length,2,'L8112: loader único');
 const legacy=raw.replace(loader8112,'');
 A.equal(sha(legacy),after,'L8112: restituição autenticada');
 return binary?Buffer.from(legacy):legacy;
}
function restore(source,file){
 source=undoSumulas(undo8112(source,file),file);
 // Remove somente a inclusão autenticada do leitor integral antes da redução CIV04.
 if(file==='index.html'){
  const line='<script src="dados/legislacao-lei9469-integral.js?v=20261214-lei9469"></script>\n';
  const binary=Buffer.isBuffer(source),raw=binary?source.toString('utf8'):source;
  if(raw.includes(line)){
   A.equal(sha(raw),after,'L9469: entrada exata index.html');
   A.equal(raw.split(line).length,2,'L9469: loader único');
   const legacy=raw.replace(line,'');
   A.equal(sha(legacy),'b0c5ce8313085e106b40269f60b6be919a995cacc76a18eab6f905ef0e8b882f','L9469: restituição autenticada');
   source=binary?Buffer.from(legacy):legacy;
  }
 }
 return source;
}
function projectedSha(source,file){
 const preEsp=require('./esp-ia-002-historico.cjs')(source,file);
 if(preEsp!==source){projectedSha(preEsp,file);return sha(source);}
 if(undoSumulas(source,file)!==source)return sumulasAfter;
 const present=au2023.projectedSha(source,file);
 if(present){restore(source,file);return present;}
 const before8112=undo8112(source,file);
 if(before8112!==source){restore(before8112,file);return after8112;}
 return restore(source,file)!==source?after:null;
}
module.exports={restore,projectedSha,undo8112};
