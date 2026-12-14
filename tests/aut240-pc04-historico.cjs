'use strict';
const A=require('node:assert/strict'),{createHash}=require('node:crypto'),d=require('./fixtures/aut240-pc04-projection.json');
const sha=s=>createHash('sha256').update(s).digest('hex');
module.exports=(source,file)=>{
 source=require('./leitor-aa02-historico.cjs')(source,file);
 if(file!=='index.html')return source;
 const asBuffer=Buffer.isBuffer(source),raw=asBuffer?source.toString('utf8'):source;
 if(!raw.includes(d.tag))return source;
 A.equal(sha(raw),d.index.after,'AUT240-PC04: entrada exata '+file);
 A.equal(raw.split(d.index.replacement).length,2,'AUT240-PC04: delta exclusivo');
 const old=raw.replace(d.index.replacement,()=>d.index.anchor);
 A.equal(sha(old),d.index.before,'AUT240-PC04: restituição exata do predecessor');
 return asBuffer?Buffer.from(old):old;
};
