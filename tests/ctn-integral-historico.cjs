'use strict';
const A=require('node:assert/strict'), sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const ctn={"index.html": ["1d665a5ef638029e995ee4e16f2de608723e8f0de78ab5b5809728b2f1c0bf7a", "60edfc4f86b5ca5a018fb4b60af204be7afa930ea9a9ef041bcd08d369b1ed91", [["<script src=\"dados/legislacao-ctn-integral.js?v=20261217a\"></script>\n", ""], ["leitor-juridico.js?v=20261217-ctn", "leitor-juridico.js?v=20261216-au2023-004"]]], "leitor-juridico.js": ["1334ed18bf94e80683bbe36c09690bdcd3e24f3ada49bc8aa04803b2ef2ba51d", "1041b5620143f7f4a6ec812458c97d451cbf35226be5ebe007eccf43bb64942b", [[":c.textStatus==='suspended_in_source'?'<p class=\"agu-notice\"><b>Execução suspensa segundo a fonte.</b> Texto preservado para consulta documental.</p>'", ""]]]};
function restoreCtn(input,file){
 const x=ctn[file];if(!x)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!x[2].some(([a])=>raw.includes(a)))return input;
 A.equal(sha(raw),x[0],'CTN: entrada exata');
 let prior=raw;
 for(const [a,b] of x[2]){A.equal(prior.split(a).length,2,'CTN: delta único');prior=prior.replace(a,b);}
 A.equal(sha(prior),x[1],'CTN: restituição autenticada');
 return binary?Buffer.from(prior):prior;
}
module.exports={restoreCtn,ctn};
