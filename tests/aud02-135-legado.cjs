'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const data=require('./fixtures/aud02-135-delta.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
module.exports=(text,file)=>{
  if(file!==data.file)return text;
  const raw=Buffer.from(require('./au2015-q151-153-legado.cjs')(text,file),'utf8');
  assert.equal(sha(raw),data.newSha256,'lote AUD02-135 exato');
  const prefix=raw.subarray(0,data.oldBytes),end=raw.subarray(data.oldBytes);
  assert.equal(sha(prefix),data.oldSha256,'sete itens e versão histórica exatos');
  assert.equal(sha(end),data.deltaSha256,'delta editorial fixado');
  return prefix.toString('utf8');
};
