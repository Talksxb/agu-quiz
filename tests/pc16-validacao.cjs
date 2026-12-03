'use strict';
const A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto'),project=require('./pc16-legado.cjs');
const R=JSON.parse(fs.readFileSync('docs/PC-16/release.json')),w={AGU_AUTHORED_BACKLOG:[]};w.window=w;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
for(const f of ['flashcards','questoes-autorais'])vm.runInNewContext(fs.readFileSync('dados/'+f+'-pc16.js','utf8'),w);
const [C,Q]=JSON.parse(JSON.stringify([w.AGU_PC16_CARDS,w.AGU_AUTHORED_BACKLOG]));
A.equal(C.length,10);A.equal(Q.length,8);A.equal(new Set([...C,...Q].map(x=>x.id)).size,18);
A.deepEqual(Q.map(q=>q.right),[1,0,0,1,1,0,1,3]);A.deepEqual(Q.map(q=>q.opts.length),[2,2,2,2,2,2,5,5]);A.deepEqual(Q.map(q=>q.type),['ce','ce','ce','ce','ce','ce','mc','mc']);
A.deepEqual([...C,...Q].map(x=>({id:x.id,sha256:hash(JSON.stringify(x))})),R.itens);
for(const c of C){A.equal(c.code,'PC-16');A.equal(c.notOfficial,true);A.equal(c.publicavel,true);A.match(c.link,/^https:\/\//);for(const s of c.additionalSources)A.match(s.url,/^https:\/\//);}
for(const q of Q){A.deepEqual(q.curricularIds,['PC-16']);A.equal(q.reviewCode,'PC-16');A.equal(q.origin,'autoral');A.equal(q.notOfficial,true);for(const s of q.evidence.additionalSources)A.match(s.url,/^https:\/\//);}
A.equal(Q[5].evidence.additionalSources[0].url,'https://www.stf.jus.br/arquivo/informativo/documento/informativo1021.htm');
const d=require('./fixtures/pc16-delta.json');
for(const f of Object.keys(d)){const actual=require('./lei001-historico.cjs').ifActive(fs.readFileSync(f,'utf8'),f),prior=project(f,actual);A.equal(hash(prior),d[f].before);A.throws(()=>project(f,actual+'\n'),/produto exato/);A.doesNotMatch(prior,/AGU_PC16_CARDS|questoes-autorais-pc16\.js/);}
console.log('PC16_NODE_OK: 18 objetos revisados, 6 C/E, 2 A–E; invariantes e projeção por hash.');
