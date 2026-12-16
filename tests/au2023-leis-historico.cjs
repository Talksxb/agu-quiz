'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),sha=s=>C.createHash('sha256').update(s).digest('hex');
const line='<script src="dados/legislacao-au2023-001.js?v=20261215-au2023-001"></script>\n';
const tag='leitor-juridico.js?v=20261215-au2023-001';
const matter=",L13848:['Direito Administrativo'],L12846:['Direito Administrativo'],L13019:['Direito Administrativo']";
const foreign="\n   if(!external&&c.foreignAmendmentQuote===true)continue; // «desta lei» pertence ao diploma alterado, não ao que o cita.";
const exact={
 'index.html':['d9459d02d8fcbc07218a676e0c8ca1a2c9a836d84263bc9988229fb191043f0a','dcbbad62fd67988bf41f108bff007405262b58e003d87d1fa9403b111dea0bd8',[[line,''],[tag,'leitor-juridico.js?v=20261213-ec143']]],
 'leitor-juridico.js':['8fe9f11511db7bf183f0213c6ea812639b0767c799df9d8fc3ec3fa2a71386ca','45684fdbf78499e62f32747c643ce156282346d5ceb814709fe9eeb626c855fd',[[matter,''],[foreign,'']]]
};
const mciLine='<script src="dados/legislacao-au2023-mci.js?v=20261215-au2023-mci"></script>\n';
const mciAfter='acaf1f7270fa42496877a74fa0b40a9876f5ab3db0569270dae79c8c24c1b664';
function mciRestore(input,file){
 if(file!=='index.html')return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!raw.includes(mciLine))return input;
 A.equal(sha(raw),mciAfter,'AU2023-LEIS: entrada exata MCI '+file);
 A.equal(raw.split(mciLine).length,2,'loader único MCI');
 const prior=raw.replace(mciLine,'');
 A.equal(sha(prior),exact[file][0],'AU2023-LEIS: restituição autenticada MCI');
 return binary?Buffer.from(prior):prior;
}
function restore(input,file){
 input=mciRestore(input,file);
 const x=exact[file];
 if(!x)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'AU2023-LEIS: entrada exata '+file);
 let t=raw;
 for(const [a,b] of x[2]){A.equal(t.split(a).length,2,'delta único AU2023');t=t.replace(a,b);}
 A.equal(sha(t),x[1],'AU2023-LEIS: restituição autenticada');
 return binary?Buffer.from(t):t;
}
function projectedSha(input,file){if(mciRestore(input,file)!==input){restore(input,file);return mciAfter;}return restore(input,file)!==input?exact[file][0]:null;}
module.exports={restore,projectedSha};
