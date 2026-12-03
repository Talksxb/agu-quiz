'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),d=require('./fixtures/au2015-q151-153-delta.json');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
module.exports=(text,file)=>{
 if(file!==d.file)return text;
 const data=Buffer.from(text,'utf8');
 if(sha(data)===d.oldSha256)return text;
 A.equal(sha(data),d.newSha256,'lote AU2015 Q151–153 exato');
 const prefix=data.subarray(0,d.oldBytes),end=data.subarray(d.oldBytes);
 A.equal(sha(prefix),d.oldSha256,'17 itens anteriores exatos');
 A.equal(sha(end),d.deltaSha256,'três itens e adição exata');
 return prefix.toString('utf8');
};
