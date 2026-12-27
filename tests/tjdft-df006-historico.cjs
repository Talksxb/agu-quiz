'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const f=require('./fixtures/tjdft-df006-projection.json');
module.exports=(input,file)=>{
 input=require('./tjdft-df007-historico.cjs')(input,file);
 const e=f.files[file];if(!e)return input;
 const binary=Buffer.isBuffer(input),raw=binary?input.toString('utf8'):input;
 if(!raw.includes(file==='index.html'?'flashcards-tjdft-df006.js':'const DF006_CODES='))return input;
 A.equal(sha(raw),e.after,'DF006: entrada exata '+file);
 let s=raw;
 for(const [a,b] of [...e.changes].reverse()){A.equal(s.split(b).length,2,'DF006: delta literal único '+file);s=s.replace(b,()=>a);}
 A.equal(sha(s),e.before,'DF006: restituição autenticada '+file);
 return binary?Buffer.from(s):s;
};
if(require.main===module){
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p)), w={};
 for(const [file,e] of Object.entries(f.files)){
  const live=require('./tjdft-df007-historico.cjs')(read(file),file);A.equal(sha(module.exports(live,file)),e.before);
  A.throws(()=>module.exports(Buffer.concat([live,Buffer.from('\n')]),file),/entrada exata/);
 }
 const data=read(f.asset);A.equal(sha(data),f.assetSha);
 vm.runInNewContext(data.toString(),{window:w});
 const cards=Array.from(w.AGU_DF006_CARDS);A.equal(cards.length,3);
 A.deepEqual(Object.fromEntries(cards.map(c=>[c.id,c.code])),f.ids);
 for(const c of cards){
  A.equal(sha(JSON.stringify(c)),f.cardSha256[c.id]);
  A.ok(c.publicavel&&c.notOfficial);
  A.ok(['www2.camara.leg.br','www.planalto.gov.br'].includes(new URL(c.link).hostname));
  A.equal(new URL(c.curatorialSources[0].url).hostname,'www.tjdft.jus.br');
 }
 console.log('DF006_DADOS_OK',cards.length);
}
