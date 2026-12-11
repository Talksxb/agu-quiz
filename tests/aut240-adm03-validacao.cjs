'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const d=require('./fixtures/aut240-adm03-projection.json'),root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const sha=b=>C.createHash('sha256').update(b).digest('hex'),index=read('index.html'),restore=require('./aut240-adm03-historico.cjs');
const active=index.includes(d.tag),rows=[];
if(active){
 const bytes=read(d.path),w={AGU_AUTHORED_BACKLOG:[]};A.equal(sha(bytes),d.scriptSha256);
 vm.runInNewContext(bytes,{window:w},{filename:d.path});
 const parsed=JSON.parse(JSON.stringify(w.AGU_AUTHORED_BACKLOG));A.equal(sha(JSON.stringify(parsed)),d.rowsSha256);
 A.equal(parsed.length,6);A.deepEqual(parsed.map(q=>q.id),Object.keys(d.material));A.deepEqual(parsed.map(q=>q.right),d.keys);
 A.equal(parsed.filter(q=>q.type==='mc').length,4);
 for(const q of parsed){
  A.equal(q.topic,d.topic);A.deepEqual(q.curricularIds,[d.curricularIds[q.id]]);
  A.equal(q.materialSha256,d.material[q.id]);A.equal(q.reviewedCandidateSha256,d.candidate);A.equal(q.independentReviewSha256,d.review);
  A.equal(q.opts.length,q.type==='mc'?5:2);A.ok(q.publicavel===true&&q.notOfficial===true&&q.stem&&q.why);
  A.equal(q.source.url,q.evidence.url);A.equal(q.source.url,'https://www.planalto.gov.br/ccivil_03/leis/l9784.htm');
 }
 rows.push(...parsed);
}
if(require.main===module){
 A.equal(active,true);A.equal(index.split(d.tag).length,2);
 A.equal(sha(restore(index,'index.html')),d.index.before);
 const prior=require('./ux-correcao01-historico.cjs')(index,'index.html');
 A.throws(()=>restore(prior+'\n','index.html'),/entrada exata AUT240-ADM03/);
 A.throws(()=>restore(prior.replace(d.tag,d.tag+d.tag),'index.html'),/entrada exata AUT240-ADM03/);
 console.log('AUT240_ADM03_DADOS_OK',rows.length,d.candidate);
}
module.exports={rows,activeFiles:active?[d.path]:[],d};
