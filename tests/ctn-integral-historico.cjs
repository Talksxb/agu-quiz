'use strict';
const A=require('node:assert/strict'), sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const ctn={"index.html": ["1d665a5ef638029e995ee4e16f2de608723e8f0de78ab5b5809728b2f1c0bf7a", "60edfc4f86b5ca5a018fb4b60af204be7afa930ea9a9ef041bcd08d369b1ed91", [["<script src=\"dados/legislacao-ctn-integral.js?v=20261217a\"></script>\n", ""], ["leitor-juridico.js?v=20261217-ctn", "leitor-juridico.js?v=20261216-au2023-004"]]], "leitor-juridico.js": ["1334ed18bf94e80683bbe36c09690bdcd3e24f3ada49bc8aa04803b2ef2ba51d", "1041b5620143f7f4a6ec812458c97d451cbf35226be5ebe007eccf43bb64942b", [[":c.textStatus==='suspended_in_source'?'<p class=\"agu-notice\"><b>Execução suspensa segundo a fonte.</b> Texto preservado para consulta documental.</p>'", ""]]]};
// O leitor posterior do CP é retirado apenas da projeção histórica, por reversão literal autenticada.
function restoreL13709(raw,file){
 const tag='<script src="dados/legislacao-l13709-integral.js?v=20261218a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'d31ea04fd6db242291f66c788d1baf11ddc9130b111d1fbc203ebb96f2cd0a4d','LGPD: entrada exata');
 A.equal(raw.split(tag).length,2,'LGPD: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),'6ec7636c57bcf4ba772f5f17467fa71055a8adfc7a42c429e363b6542c5236ae','LGPD: restituição autenticada');
 return prior;
}
function restoreL13874(raw,file){
 raw=restoreL13709(raw,file);
 const tag='<script src="dados/legislacao-l13874-integral.js?v=20261218a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'6ec7636c57bcf4ba772f5f17467fa71055a8adfc7a42c429e363b6542c5236ae','Liberdade Econômica: entrada exata');
 A.equal(raw.split(tag).length,2,'Liberdade Econômica: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),'9d3eccccd03f26877aa9189fd939517e645cd88a407c49e89f8c145ab9ffbf0e','Liberdade Econômica: restituição autenticada');
 return prior;
}
function restoreL12527(raw,file){
 raw=restoreL13874(raw,file);
 const tag='<script src="dados/legislacao-l12527-integral.js?v=20261218a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'9d3eccccd03f26877aa9189fd939517e645cd88a407c49e89f8c145ab9ffbf0e','LAI: entrada exata');
 A.equal(raw.split(tag).length,2,'LAI: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),'8605b3061fd038196e812b6a006ea943c51f138de233a75422a9892c898f7506','LAI: restituição autenticada');
 return prior;
}
function restoreL13140(raw,file){
 raw=restoreL12527(raw,file);
 const tag='<script src="dados/legislacao-l13140-integral.js?v=20261218a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'8605b3061fd038196e812b6a006ea943c51f138de233a75422a9892c898f7506','Lei de Mediação: entrada exata');
 A.equal(raw.split(tag).length,2,'Lei de Mediação: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),'8bc3f618a2839b65e9835d7ca4409e6ca994a45a4bed36c89ec0cfab4734cd46','Lei de Mediação: restituição autenticada');
 return prior;
}
function restoreL9028(raw,file){
 raw=restoreL13140(raw,file);
 const tag='<script src="dados/legislacao-l9028-integral.js?v=20261217a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'8bc3f618a2839b65e9835d7ca4409e6ca994a45a4bed36c89ec0cfab4734cd46','Lei 9.028: entrada exata');
 A.equal(raw.split(tag).length,2,'Lei 9.028: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),'047c2b5b5660b29f27d8831e179e4d3425df7c812742904be2a004e5fcfb62c3','Lei 9.028: restituição autenticada');
 return prior;
}
function restoreCp(raw,file){
 raw=restoreL9028(raw,file);
 const tag='<script src="dados/legislacao-cp-integral.js?v=20261217a"></script>\n';
 if(file!=='index.html'||!raw.includes(tag))return raw;
 A.equal(sha(raw),'047c2b5b5660b29f27d8831e179e4d3425df7c812742904be2a004e5fcfb62c3','CP: entrada exata');
 A.equal(raw.split(tag).length,2,'CP: delta único');
 const prior=raw.replace(tag,'');
 A.equal(sha(prior),ctn['index.html'][0],'CP: restituição autenticada');
 return prior;
}
function restoreCtn(input,file){
 const x=ctn[file];if(!x)return input;
 const binary=Buffer.isBuffer(input),raw=restoreCp(binary?input.toString('utf8'):input,file);
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'CTN: entrada exata');
 let prior=raw;
 for(const [a,b] of x[2]){A.equal(prior.split(a).length,2,'CTN: delta único');prior=prior.replace(a,b);}
 A.equal(sha(prior),x[1],'CTN: restituição autenticada');
 return binary?Buffer.from(prior):prior;
}
module.exports={restoreCtn,restoreCp,restoreL9028,restoreL13140,restoreL12527,restoreL13874,restoreL13709,ctn};
