'use strict';
const A=require('node:assert/strict'),C=require('node:crypto');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const after='e1c016160791a0952d2357d1a59200e1261407582c8e3ba6600b23ab00ba4bff';
function restore(source,file){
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
 return restore(source,file)!==source?after:null;
}
module.exports={restore,projectedSha};
