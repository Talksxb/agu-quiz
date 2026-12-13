'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const fixture=require('./fixtures/tjdft-df002-projection.json'),sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(source,file)=>{
 source=require("./lei13303-historico.cjs")(source,file);
 const e=fixture.files[file];if(!e)return source;
 const bytes=Buffer.isBuffer(source),s0=bytes?source.toString('utf8'):source;
 if(!e.markers.some(m=>s0.includes(m)))return source;
 A.equal(sha(s0),e.after,'DF002: entrada exata '+file);
 let s=s0;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'DF002: delta literal único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(sha(s),e.before,'DF002: restituição exata '+file);
 return bytes?Buffer.from(s):s;
};
if(require.main===module){
 const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
 for(const [file,e] of Object.entries(fixture.files)){
  const live=require('./lei13303-historico.cjs')(read(file),file),prior=module.exports(live,file);
  A.equal(sha(live),e.after);A.equal(sha(prior),e.before);
  A.deepEqual(module.exports(prior,file),prior);
  A.throws(()=>module.exports(Buffer.concat([live,Buffer.from('\n')]),file),/DF002: entrada exata/);
 }
 const asset='dados/flashcards-tjdft-df002.js',data=read(asset),w={};A.equal(sha(data),fixture.assets[asset]);
 vm.runInNewContext(data.toString('utf8'),{window:w});
 const cards=JSON.parse(JSON.stringify(w.AGU_DF002_CARDS));A.equal(cards.length,11);
 A.deepEqual(Object.fromEntries(cards.map(c=>[c.id,c.code])),fixture.ids);
 A.equal(new Set(cards.map(c=>c.front)).size,11);
 A.equal(new Set(cards.map(c=>c.code)).size,3);
 for(const c of cards){
  A.equal(sha(JSON.stringify(c)),fixture.cardSha256[c.id],c.id);
  A.ok(c.publicavel&&c.notOfficial&&c.reviewedCandidateSha256===fixture.candidate);
  A.equal(new URL(c.curatorialSource.url).hostname,'www.tjdft.jus.br');
  A.equal(c.link,c.sourceUrls[0]);
  A.deepEqual(c.additionalSources.map(s=>s.url),c.sourceUrls.slice(1));
  A.ok(c.sourceUrls.every(s=>new URL(s).protocol==='https:'&&new URL(s).hostname!=='www.tjdft.jus.br'));
 }
 console.log('TJDFT_DF002_DADOS_OK',cards.length);
}
