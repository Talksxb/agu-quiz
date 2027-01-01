'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),f=require('./fixtures/esp-ia-002-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(input,file)=>{
 input=require("./tjdft-df010-historico.cjs")(input,file);
 const e=f.files[file];if(!e)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!raw.includes('esp-ia-02')&&!raw.includes('esp-ia02')&&!raw.includes('ESP-IA-002'))return input;
 A.equal(sha(raw),e.after,'ESP-IA-002: entrada exata '+file);
 let s=raw;for(const [a,b] of [...e.changes].reverse()){A.equal(s.split(b).length,2,'ESP-IA-002: delta único '+file);s=s.replace(b,()=>a)}
 A.equal(sha(s),e.before,'ESP-IA-002: restituição literal '+file);return binary?Buffer.from(s):s;
}
