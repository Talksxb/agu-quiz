'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),vm=require('node:vm'),fs=require('node:fs'),P=require('node:path');
const d=require('./fixtures/pp-part01-projection.json');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
function split(s){
 const adm=require("./aut240-adm07-validacao.cjs");
 const {legacy:s0}=s.includes(adm.d.marker)?adm.split(s):{legacy:s};
 s=s0;
 const parts=s.split(d.marker);
 if(parts.length===1){A.equal(sha(s),d.before);return {legacy:s,rows:[]};}
 A.equal(parts.length,2);A.equal(sha(s),d.after);A.equal(sha(parts[0]),d.before);
 const delta=d.marker+parts[1];A.equal(sha(delta),d.deltaSha256);
 const ctx={window:{AGU_AUTHORED_BACKLOG:[]}};vm.runInNewContext(delta,ctx);
 const rows=JSON.parse(JSON.stringify(ctx.window.AGU_AUTHORED_BACKLOG));
 A.deepEqual(rows.map(q=>q.id),d.rows.map(q=>q.id));A.equal(rows.length,2);
 for(const [i,q] of rows.entries()){
  A.deepEqual(q.curricularIds,[d.rows[i].code]);A.equal(q.right,d.rows[i].key);
  A.equal(q.opts.length,5);A.equal(new Set(q.opts).size,5);A.equal(q.topic,'PP/Avaliação e controle de políticas');
  A.equal(q.publicavel,true);A.equal(q.notOfficial,true);A.equal(q.reviewStatus,'independent_review_ratified');
  A.equal(q.reviewCode,'ENAP-TGPFH-07');A.equal(q.reviewId,'PP-PART01-REV-CEGA');A.equal(q.independentReviewSha256,d.review);
  A.equal(q.source.url,q.evidence.url);A.equal(new URL(q.source.url).protocol,'https:');
  const before={...q,publicavel:false};
  delete before.reviewStatus;delete before.independentReviewSha256;
  A.equal(sha(JSON.stringify(before)),d.rows[i].sha,'objeto revisado intacto: '+q.id);
 }
 return {legacy:parts[0],rows};
}
module.exports={split,d,sha};
if(require.main===module){
 const s=fs.readFileSync(P.join(__dirname,'..',d.asset),'utf8'),{legacy,rows}=split(s);
 A.equal(rows.length,2);A.equal(split(legacy).rows.length,0);
 A.throws(()=>split(s+'\n'));A.throws(()=>split(legacy+'\n'));
 console.log('PP_PART01_OK · 2 objetos revisados e 10 questões anteriores preservadas');
}
