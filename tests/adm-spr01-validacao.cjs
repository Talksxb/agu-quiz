'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),fs=require('node:fs'),P=require('node:path'),vm=require('node:vm');
const root=P.resolve(__dirname,'..'), file='dados/questoes-autorais-adm-spr01.js', read=p=>fs.readFileSync(P.join(root,p),'utf8');
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
const sha=x=>C.createHash('sha256').update(x).digest('hex'), box={AGU_AUTHORED_BACKLOG:[]};box.window=box;
vm.runInNewContext(read(file),box);const rows=JSON.parse(JSON.stringify(box.AGU_AUTHORED_BACKLOG)),ids=rows.map(q=>q.id);
const record=JSON.parse(read('docs/ADM-SPR-01/revisao-publica.json'));
A.deepEqual(ids,[1,3,4,5,6,7,8,10,11,12,13,14].map(n=>'adm-fund-q'+String(n).padStart(2,'0')));
A.deepEqual(rows.map(q=>q.right),[0,1,1,0,1,0,1,1,0,0,1,1]);
A.deepEqual(Object.keys(record.resources),ids);
A.ok(!ids.some(id=>Object.hasOwn(record.excluded,id)));
for(const q of rows){
 A.deepEqual(q.opts,['Certo','Errado']);A.equal(q.type,'ce');A.equal(q.notOfficial,true);
 A.match(q.curricularIds.join(','),/^ADM-0[123]$/);
 A.equal(q.reviewedCandidateSha256,record.resources[q.id].canonicalOriginalSha256);
 A.equal(sha(JSON.stringify(sorted(q))),record.resources[q.id].projectionSha256);
 A.equal(q.reviewId,record.reviewId);A.equal(q.source.url,q.evidence.url);A.ok(q.source.url.startsWith('https://'));
}
const html=read('index.html'), fixture=require('./fixtures/adm-spr01-projection.json')['index.html'];
const admHtml=require('./enap-tgpfh-cards-historico.cjs').restoreGarfoConstitucional(html,'index.html');
A.equal(sha(admHtml),fixture.after);A.equal(sha(admHtml.replace(fixture.changes[0].after,fixture.changes[0].before)),fixture.before);
const authors={AGU_AUTHORED_BACKLOG:[]};authors.window=authors;
for(const m of html.matchAll(/<script src="(dados\/questoes-autorais[^"]+\.js)"><\/script>/g))if(m[1]!==file)vm.runInNewContext(read(m[1]),authors);
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stems=new Set(authors.AGU_AUTHORED_BACKLOG.map(q=>norm(q.stem)));A.ok(rows.every(q=>!stems.has(norm(q.stem))&&!authors.AGU_AUTHORED_BACKLOG.some(old=>old.id===q.id)));
console.log('ADM_SPR01_DATA_OK',ids.length);
module.exports={rows,file};
