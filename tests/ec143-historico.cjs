'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),{files}=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync(require('node:path').join(__dirname,'fixtures/ec143-projection.json.gz'))));
const sha=b=>C.createHash('sha256').update(b).digest('hex');
module.exports=(input,file)=>{
 input=require('./civ-formacao04-historico.cjs')(input,file);
 const f=files[file];if(!f)return input;
 const binary=Buffer.isBuffer(input),s=binary?input.toString('utf8'):input;
 if(!s.includes(f.marker))return input;
 A.equal(sha(input),f.afterSha256,'EC143: entrada exata '+file);
 const lines=s.match(/[^\n]*\n|[^\n]+$/g);
 for(const op of [...f.ops].reverse()){
  A.equal(lines.slice(op.start,op.start+op.size).join(''),op.current,'EC143: delta literal '+file);
  lines.splice(op.start,op.size,op.before);
 }
 const prior=lines.join('');
 A.equal(sha(prior),f.beforeSha256,'EC143: restituição autenticada '+file);
 return binary?Buffer.from(prior):prior;
};
