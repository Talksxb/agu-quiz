'use strict';
const A=require('node:assert/strict'), C=require('node:crypto'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const fixture=require('./fixtures/tjdft-df001-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
module.exports=(s,f)=>{
 s=require('./civ-pag03-historico.cjs')(s,f);
 s=require('./aut240-adm03-historico.cjs')(s,f);
 const e=fixture.files[f];
 if(!e || !e.changes.some(op=>s.includes(op.current)))return s;
 A.equal(sha(s),e.after,'entrada exata TJDFT-DF001 '+f);
 for(const op of [...e.changes].reverse()){
  A.equal(s.split(op.current).length,2,'delta literal único TJDFT-DF001 '+f);
  s=s.replace(op.current,()=>op.source);
 }
 A.equal(sha(s),e.before,'restituição exata TJDFT-DF001 '+f);
 return s;
};
if(require.main===module){
 const restore=module.exports,read=f=>require('./civ-pag03-historico.cjs')(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),f);
 for(const [f,sum] of Object.entries(fixture.assets)) A.equal(sha(require('./aut240-adm03-historico.cjs')(read(f),f)),sum,f);
 for(const [f,e] of Object.entries(fixture.files)){
  const before=restore(read(f),f);
  A.equal(sha(before),e.before);
  A.equal(restore(before,f),before);
  const active=require('./aut240-adm03-historico.cjs')(read(f),f);
  if(active!==read(f)){
   const beforePilot=require('./ux-correcao01-historico.cjs')(read(f),f);
   A.throws(()=>restore(beforePilot+'\n',f),/entrada exata AUT240-ADM03/);
  }
  A.throws(()=>restore(active+'\n',f),/entrada exata TJDFT-DF001/);
 }
 const w={};vm.runInNewContext(read('dados/flashcards-tjdft-df001.js'),{window:w});
 const cards=JSON.parse(JSON.stringify(w.AGU_DF001_CARDS));
 A.deepEqual(Object.fromEntries(cards.map(c=>[c.id,c.code])),fixture.ids);
 A.equal(cards.length,9);A.equal(new Set(cards.map(c=>c.id)).size,9);
 A.equal(cards.filter(c=>c.code.startsWith('CIV-')).length,4);
 for(const c of cards){
  A.ok(c.kind==='flashcard'&&c.publicavel===true&&c.notOfficial===true&&c.reviewedCandidateSha256===fixture.candidate);
  A.equal(new URL(c.curatorialSource.url).hostname,'www.tjdft.jus.br');
  A.equal(c.link,c.sourceUrls[0]);
  A.deepEqual(c.additionalSources.map(s=>s.url),c.sourceUrls.slice(1));
  A.ok(c.sourceUrls.every(s=>new URL(s).protocol==='https:'&&new URL(s).hostname!=='www.tjdft.jus.br'));
 }
 console.log('TJDFT_DF001_DADOS_OK',cards.length,Object.keys(fixture.assets).length);
}
