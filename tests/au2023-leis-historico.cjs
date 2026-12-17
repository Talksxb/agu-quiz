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
const l4320={"index.html": ["4da02a736f0e19198a67b47e9652d048f01d90021d1411d0acd695086c565cc5", "acaf1f7270fa42496877a74fa0b40a9876f5ab3db0569270dae79c8c24c1b664", [["<script src=\"dados/legislacao-au2023-4320.js?v=20261216-au2023-4320\"></script>\n", ""], ["leitor-juridico.js?v=20261216-au2023-4320", "leitor-juridico.js?v=20261215-au2023-001"]]], "leitor-juridico.js": ["0c05a6800099124fbc522d6522e083a575671ec6cab676763acb5eea35b38f79", "8fe9f11511db7bf183f0213c6ea812639b0767c799df9d8fc3ec3fa2a71386ca", [["   // A redação de 1976 remete à Constituição da época, não à CF/88.\n   if(c.id==='L4320:art59:p1'&&law==='CF88'&&m[1]==='67')continue;\n", ""], [",L4320:['Direito Financeiro']", ""]]]};
function restore4320(input,file){
 const x=l4320[file];
 if(!x)return input;
 const binary=Buffer.isBuffer(input), raw=binary?input.toString('utf8'):input;
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'AU2023-LEIS: entrada exata L4320');
 let prior=raw;
 for(const [a,b] of x[2]){A.equal(prior.split(a).length,2,'delta único L4320');prior=prior.replace(a,b);}
 A.equal(sha(prior),x[1],'AU2023-LEIS: restituição autenticada L4320');
 return binary?Buffer.from(prior):prior;
}
const l003={"index.html": ["32c7734ef6dcc381735a5330b3ea4eb71036c28648fc829e4d1d4f4804030dba", "4da02a736f0e19198a67b47e9652d048f01d90021d1411d0acd695086c565cc5", [["<script src=\"dados/legislacao-au2023-003.js?v=20261216-au2023-003\"></script>\n", ""], ["leitor-juridico.js?v=20261216-au2023-003", "leitor-juridico.js?v=20261216-au2023-4320"]]], "leitor-juridico.js": ["f00dd1549ca372c7c9bab4fb03f6ae2c9f5de528b7d624c5a5eb5387cea485b1", "0c05a6800099124fbc522d6522e083a575671ec6cab676763acb5eea35b38f79", [[",L8078:['Direito do Consumidor'],L9613:['Direito Penal e Processual Penal']", ""], ["'Direito Penal e Processual Penal','Direito do Consumidor','Transversal'];", "'Direito Penal e Processual Penal','Transversal'];"]]]};
function restore003(input,file){
 const x=l003[file];
 if(!x)return input;
 const binary=Buffer.isBuffer(input), raw=binary?input.toString('utf8'):input;
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'AU2023-LEIS: entrada exata AU2023-003');
 let prior=raw;
 for(const [a,b] of x[2]){A.equal(prior.split(a).length,2,'delta único AU2023-003');prior=prior.replace(a,b);}
 A.equal(sha(prior),x[1],'AU2023-LEIS: restituição autenticada AU2023-003');
 return binary?Buffer.from(prior):prior;
}
const l004={"index.html": ["7e57a8d69a241bc39e0d9539ea634754cf8487a02809a1429901c0da5621808a", "32c7734ef6dcc381735a5330b3ea4eb71036c28648fc829e4d1d4f4804030dba", [["<script src=\"dados/legislacao-au2023-004.js?v=20261216-au2023-004\"></script>\n", ""], ["leitor-juridico.js?v=20261216-au2023-004", "leitor-juridico.js?v=20261216-au2023-003"]]], "leitor-juridico.js": ["1041b5620143f7f4a6ec812458c97d451cbf35226be5ebe007eccf43bb64942b", "f00dd1549ca372c7c9bab4fb03f6ae2c9f5de528b7d624c5a5eb5387cea485b1", [["L9613:['Direito Penal e Processual Penal'],DL5452:['Direito do Trabalho e Processual do Trabalho'],L8213:['Direito Previdenciário']", "L9613:['Direito Penal e Processual Penal']"], [",'Direito do Consumidor','Direito do Trabalho e Processual do Trabalho','Direito Previdenciário','Transversal'];", ",'Direito do Consumidor','Transversal'];"]]]};

function restore004(input,file){
 const df3=require("./tjdft-df003-historico.cjs");const without=df3(input,file);
 if(without!==input)return restore004(without,file);

 const x=l004[file];if(!x)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'AU2023-LEIS: entrada exata AU2023-004');
 let prior=raw;
 for(const [a,b] of x[2]){A.equal(prior.split(a).length,2,'delta único AU2023-004');prior=prior.replace(a,b);}
 A.equal(sha(prior),x[1],'AU2023-LEIS: restituição autenticada AU2023-004');
 return binary?Buffer.from(prior):prior;
}
const {restoreCtn,ctn}=require('./ctn-integral-historico.cjs');
function restore(input,file){
 input=restoreCtn(input,file);
 input=restore004(input,file);
 input=restore003(input,file);
 input=restore4320(input,file);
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
function projectedSha(input,file){if(restoreCtn(input,file)!==input){restore(input,file);return ctn[file][0];}if(require('./tjdft-df003-historico.cjs')(input,file)!==input){restore(input,file);return sha(input);}if(restore004(input,file)!==input){restore(input,file);return l004[file][0];}if(restore003(input,file)!==input){restore(input,file);return l003[file][0];}if(restore4320(input,file)!==input){restore(input,file);return l4320[file][0];}if(mciRestore(input,file)!==input){restore(input,file);return mciAfter;}return restore(input,file)!==input?exact[file][0]:null;}
module.exports={restore,projectedSha};
