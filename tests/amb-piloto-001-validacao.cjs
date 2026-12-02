'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const R=path.resolve(__dirname,'..'),P='docs/AMB-PILOTO-001/',read=p=>fs.readFileSync(path.join(R,p)),J=p=>JSON.parse(read(P+p));
const manifest=read(P+'SHA256SUMS').toString().trim().split('\n');
A.equal(manifest.length,6);
for(const line of manifest){const [sha,file]=line.split('  ');A.equal(crypto.createHash('sha256').update(read(P+file)).digest('hex'),sha,file);}
const e=J('evidencias.json').find(e=>e.id==='E07');A.equal(e.chapter,'amb-11');A.equal(e.chapterSection,'10');A.match(e.chapterBasis,/contextual/);
const z={AGU_AUTHORED_BACKLOG:[]};z.window=z;
for(const file of ['flashcards','questoes-autorais'])vm.runInNewContext(read('dados/'+file+'-amb-piloto-001.js').toString(),z);
const C=JSON.parse(JSON.stringify(z.AGU_AMB_PILOTO_001_CARDS)),Q=JSON.parse(JSON.stringify(z.AGU_AUTHORED_BACKLOG));
A.equal(C.length,8);A.equal(Q.length,6);A.equal(new Set([...C,...Q].map(x=>x.id)).size,14);
const same=(a,b,l)=>{for(const p of l)A.deepEqual(a[p],b[p],a.id+' '+p);A.equal(a.origin,b.origin);A.equal(a.notOfficial,true);A.equal(a.publicavel,true);};
C.forEach((x,i)=>same(x,J('flashcards.json')[i],['id','code','front','back','source','link','trap','caseNote','questoes_relacionadas','evidence_ids']));
Q.forEach((x,i)=>same(x,J('questoes.json')[i],['id','curricularIds','stem','opts','right','gabarito','why','evidence','cartoes_relacionados','evidence_ids']));
A.deepEqual(Q.map(q=>q.right),[0,1,1,0,0,1]);
for(const q of Q){A.match(q.topic,/^AMB\//);A.doesNotMatch(q.title,/Lei|LC|art\.\s*[0-9]/);A.ok(q.cartoes_relacionados.every(id=>C.find(c=>c.id===id&&c.questoes_relacionadas.includes(q.id))));}
const delta=require('./fixtures/amb-piloto-001-delta.json'),project=require('./amb-piloto-001-legado.cjs');
A.deepEqual(Object.keys(delta).sort(),['index.html','revisao-inteligente.js']);
for(const file of Object.keys(delta)){
 const raw=read(file).toString('utf8'),prior=project(file,raw);
 A.equal(crypto.createHash('sha256').update(prior).digest('hex'),delta[file].before);
 A.doesNotMatch(prior,/AMB_PILOTO_001|AMB_PILOTO_CARDS|amb-piloto-001/);
 A.throws(()=>project(file,raw+'\n'),'a projeção deve rejeitar diferença não auditada '+file);
}
console.log('AMB-PILOTO-001-VALIDACAO_OK: revisão congelada, E07 contextual, conteúdo jurídico intacto, 14 IDs.');
