'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const fixture=require('./fixtures/tjdft-df004-projection.json'),sha=s=>C.createHash('sha256').update(s).digest('hex');
const asset='dados/flashcards-tjdft-df004.js';
module.exports=(source,file)=>{
 source=require('./tjdft-df003-historico.cjs')(source,file);
 source=require('./aut240-pc04-historico.cjs')(source,file);
 const e=fixture.files[file];if(!e)return source;
 const buffer=Buffer.isBuffer(source);const initial=buffer?source.toString('utf8'):source;
 if(!e.markers.some(m=>initial.includes(m)))return source;
 A.equal(sha(initial),e.after,'DF004: entrada exata '+file);
 let s=initial;
 for(const {before,after} of [...e.changes].reverse()){
  A.equal(s.split(after).length,2,'DF004: delta literal único '+file);
  s=s.replace(after,()=>before);
 }
 A.equal(sha(s),e.before,'DF004: restituição exata '+file);
 return buffer?Buffer.from(s):s;
};
if(require.main===module){
 const read=f=>fs.readFileSync(path.join(__dirname,'..',f));
 for(const [file,e] of Object.entries(fixture.files)){
  const live=require('./aut240-pc04-historico.cjs')(read(file),file),prior=module.exports(live,file);
  A.equal(sha(live),e.after);A.equal(sha(prior),e.before);
  A.deepEqual(module.exports(prior,file),prior);
  A.throws(()=>module.exports(Buffer.concat([live,Buffer.from('\n')]),file),/DF004: entrada exata/);
 }
 const data=read(asset),w={};A.equal(sha(data),fixture.assets[asset]);
 vm.runInNewContext(data.toString('utf8'),{window:w});
 const cards=JSON.parse(JSON.stringify(w.AGU_DF004_CARDS));A.equal(cards.length,6);
 A.deepEqual(Object.fromEntries(cards.map(c=>[c.id,c.code])),fixture.ids);
 A.equal(new Set(cards.map(c=>c.front)).size,6);A.equal(new Set(cards.map(c=>c.code)).size,4);
 for(const c of cards){
  A.equal(sha(JSON.stringify(c)),fixture.cardSha256[c.id],c.id);
  A.ok(c.publicavel&&c.notOfficial&&c.reviewedCandidateSha256===fixture.candidate&&!Object.hasOwn(c,'previewOnly'));
  A.equal(new URL(c.link).hostname,'www.planalto.gov.br');
  A.deepEqual(c.sourceUrls,[c.link]);A.deepEqual(c.curatorialSource,c.curatorialSources[0]);
  A.ok(c.curatorialSources.every(x=>new URL(x.url).hostname==='www.tjdft.jus.br'));
 }
 console.log('TJDFT_DF004_DADOS_OK',cards.length);
}
