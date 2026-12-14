'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const d=require('./fixtures/aut240-pc04-projection.json'),restore=require('./aut240-pc04-historico.cjs');
const sha=b=>C.createHash('sha256').update(b).digest('hex'),read=f=>fs.readFileSync(path.join(__dirname,'..',f));
const index=read('index.html'),active=index.includes(d.tag);
let rows=[];
if(active){
 const script=read(d.path),w={AGU_AUTHORED_BACKLOG:[]};w.window=w;
 A.equal(sha(script),d.scriptSha256);vm.runInNewContext(script.toString('utf8'),w,{filename:d.path});
 rows=JSON.parse(JSON.stringify(w.AGU_AUTHORED_BACKLOG));
 A.equal(sha(JSON.stringify(rows)),d.rowsSha256);
 A.equal(rows.length,6);A.deepEqual(rows.map(q=>q.id),Object.keys(d.material));
 A.deepEqual(rows.map(q=>q.right),[2,3,0,4,1,2]);
 const original=rows.map(q=>{
  const e=d.material[q.id];
  A.deepEqual(q.curricularIds,e.curricularIds);A.equal(q.right,e.key);
  A.equal(q.kind,'questao_autoral_mc');A.equal(q.type,'mc');A.equal(q.origin,'autoral');A.equal(q.topic,d.topic);
  A.equal(q.publicavel,true);A.equal(q.notOfficial,true);A.equal(q.opts.length,5);A.equal(new Set(q.opts).size,5);
  A.equal(q.reviewStatus,'independent_review_ratified');
  A.equal(q.reviewedCandidateSha256,d.candidate);A.equal(q.independentReviewSha256,d.review);A.equal(q.differentialReviewSha256,d.differential);
  A.equal(q.materialSha256,e.materialSha256);
  A.equal(q.source.url,'https://www2.camara.leg.br/legin/fed/lei/2015/lei-13105-16-marco-2015-780273-normaatualizada-pl.html');A.equal(q.evidence.url,q.source.url);
  const prior={...q,publicavel:false,reviewStatus:'awaiting_independent_review'};
  for(const k of ['reviewedCandidateSha256','independentReviewSha256','differentialReviewSha256'])delete prior[k];
  A.equal(sha(JSON.stringify(prior)),e.rowSha256,q.id+' objeto da candidata ratificada');
  const {materialSha256,...object}=prior;
  A.equal(sha(JSON.stringify(object)),materialSha256,q.id+' impressão digital material');
  return prior;
 });
 A.equal(sha(JSON.stringify(original,null,2)+'\n'),d.candidate,'v0.2 autorizada, sem reescrever conteúdo');
}
if(require.main===module){
 A.equal(active,true);A.equal(sha(require('./leitor-aa02-historico.cjs')(index,'index.html')),d.index.after);
 const prior=restore(index,'index.html');A.equal(sha(prior),d.index.before);
 A.deepEqual(restore(prior,'index.html'),prior);
 A.throws(()=>restore(Buffer.concat([index,Buffer.from('\n')]),'index.html'),/entrada exata/);
 A.throws(()=>restore(index.toString('utf8').replace(d.tag,d.tag+'\n'+d.tag),'index.html'),/entrada exata/);
 A.equal(index.toString('utf8').split(d.tag).length,2);
 A.match(rows[3].stem,/valor defendido não pode ser extraído[^.]+memória do credor/);
 A.match(rows[3].additionalSources[0].url,/num_registro=202302721663/);
 console.log('AUT240_PC04_DADOS_OK', rows.length, d.candidate, d.index.before, d.index.after);
}
module.exports={rows,d,activeFiles:active?[d.path]:[]};
