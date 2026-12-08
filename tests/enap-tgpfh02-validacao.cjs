'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),P=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const here=P.resolve(__dirname,'..'),hash=s=>createHash('sha256').update(s).digest('hex'), data=require('../docs/ENAP-TGPFH-02/revisao-publica.json'),manifest=require('./fixtures/enap-tgpfh02-projection.json');
const Q='dados/questoes-autorais-enap-tgpfh02.js',F='dados/flashcards-enap-tgpfh02.js';
const r=f=>fs.readFileSync(P.join(here,f),'utf8'),w={AGU_AUTHORED_BACKLOG:[]};
for(const f of [Q,F])vm.runInNewContext(r(f),{window:w});
const plain=x=>JSON.parse(JSON.stringify(x)),qs=plain(w.AGU_AUTHORED_BACKLOG),cs=plain(w.AGU_ENAP_TGPFH02_CARDS);
const sort=x=>Array.isArray(x)?x.map(sort):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;
A.equal(data.manifestSha256,'aa0bb11ebc6d360490b2fdae64cbf61b41cc9e316e60039bf3901e16935aa67c');
A.equal(data.opinionSha256,'72db18554397b0e0de217072fea52cbffeebe4023ebc718c234b3ce93c9d2b85');
A.equal(data.sourceEdition,'0.2');
A.equal(qs.length,10);A.equal(cs.length,8);A.equal(new Set([...qs,...cs].map(x=>x.id)).size,18);A.equal(Object.keys(data.resources).length,18);
for(const o of [...qs,...cs]){
 const e=data.resources[o.id];A.ok(e,o.id);A.equal(hash(JSON.stringify(sort(o))),e.projectionSha256);A.equal(o.reviewedCandidateSha256,e.originalSha256);A.equal(o.notOfficial,true);A.equal(o.publicavel,true);A.equal(o.reviewId,data.reviewId);
}
A.deepEqual(data.reusedNotRepublished,['metodo-con-v1-fecha011-cand-11','metodo-con-v1-fecha011-cand-12']);
A.ok(data.reusedNotRepublished.every(id=>!(id in data.resources)));
A.ok(qs.every(q=>q.type==='ce'&&q.opts.length===2&&q.curricularIds.length===1&&q.curricularIds[0]==='ENAP-TGPFH-02'&&/^https:\/\/www\.planalto\.gov\.br\//.test(q.source.url)));
A.ok(cs.every(c=>c.kind==='flashcard'&&c.code==='ENAP-TGPFH-02'&&/^https:\/\/www\.planalto\.gov\.br\//.test(c.link)));
A.equal(data.resources['enap-tgpfh02-p04-f02'].originalSha256,'72f01a3c40991c28acb1f00968ce2c0ccc9458b97d78c5ccbda0e6a7e5157146');
A.equal(data.resources['enap-tgpfh02-p04-f07'].originalSha256,'baaf73b11dafac22dc7824f99f8df3a2bcb902d78d0f015947b89927dff3dc19');
A.deepEqual(Object.keys(manifest).sort(),['catalogo-disciplinas.js','index.html','revisao-inteligente.js']);
const restore=require('./enap-tgpfh-cards-historico.cjs').restoreTgpfh02;
for(const f of Object.keys(manifest)){
 const b=require('./enap-tgpfh-cards-historico.cjs').restoreFcAcelerado001(r(f),f);A.equal(hash(b),manifest[f].after);const restored=restore(b,f);A.equal(hash(restored),manifest[f].before);
 A.throws(()=>restore(b+'\n',f));A.doesNotMatch(restored,/ENAP-TGPFH-02|AGU_ENAP_TGPFH02/);
}
if(require.main===module)console.log('ENAP_TGPFH02_VALIDACAO_OK 10+8, integridade, sem reuso duplicado');
module.exports={qs,cs,Q,F};
