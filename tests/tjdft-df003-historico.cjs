'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const f=require('./fixtures/tjdft-df003-projection.json'),sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(input,file)=>{
 input=require('./tjdft-df006-historico.cjs')(input,file);
 input=require('./ctn-integral-historico.cjs').restoreCtn(input,file);
 const e=f.files[file];if(!e)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!raw.includes(file==='index.html'?'flashcards-tjdft-df003.js':'const DF003_CODES='))return input;
 A.equal(sha(raw),e.after,'DF003: entrada exata '+file);
 let s=raw;
 for(const [a,b] of [...e.changes].reverse()){A.equal(s.split(b).length,2,'DF003: delta literal '+file);s=s.replace(b,()=>a);}
 A.equal(sha(s),e.before,'DF003: restituição autenticada '+file);
 return binary?Buffer.from(s):s;
};
if(require.main===module){
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p)),w={};
 for(const [file,e] of Object.entries(f.files)){const live=read(file);A.equal(sha(module.exports(live,file)),e.before);A.throws(()=>module.exports(Buffer.concat([live,Buffer.from('\n')]),file),/entrada exata/);}
 const data=read(f.asset);A.equal(sha(data),f.assetSha);vm.runInNewContext(data.toString(),{window:w});
 A.equal(w.AGU_DF003_CARDS.length,8);
 A.deepEqual(Object.fromEntries(w.AGU_DF003_CARDS.map(x=>[x.id,x.code])),f.ids);
 console.log('DF003_DADOS_OK',8);
}
