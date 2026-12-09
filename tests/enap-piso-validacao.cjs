'use strict';
const A=require('node:assert/strict'),f=require('node:fs'),P=require('node:path'),vm=require('node:vm'),hash=require('node:crypto');
const T=P.resolve(__dirname,'..'), html=f.readFileSync(P.join(T,'index.html'),'utf8'), manifest=require('./fixtures/enap-piso-releases.json');
const sha=s=>hash.createHash('sha256').update(s).digest('hex');
const rows=[],activeFiles=[], all=new Set,evidence={};
for(const [file,entry] of Object.entries(manifest)){
 const marker='<script src="'+file+'"></script>';
 const hits=html.split(marker).length-1;A.ok(hits===0||hits===1);
 if(!hits)continue;
 const s=f.readFileSync(P.join(T,file),'utf8'), v={window:{AGU_AUTHORED_BACKLOG:[]}};
 A.equal(sha(s),entry.sha256,file);vm.runInNewContext(s,v);
 const entries=JSON.parse(JSON.stringify(v.window.AGU_AUTHORED_BACKLOG));
 A.deepEqual(entries.map(q=>q.id),entry.ids);
 for(const q of entries){
  A.ok(!all.has(q.id)&&q.topic.startsWith(entry.discipline+'/')&&q.notOfficial&&q.publicavel);all.add(q.id);
  A.ok(q.curricularIds?.length&&q.stem&&q.opts.length>1&&q.right>=0&&q.right<q.opts.length&&q.why);
  A.equal(q.evidence.url,q.source.url);A.equal(new URL(q.evidence.url).protocol,'https:');
  A.match(q.reviewedCandidateSha256,/^[a-f0-9]{64}$/);
 }
 rows.push(...entries);activeFiles.push(file);Object.assign(evidence,v.window.AGU_ENAP_PISO_EVIDENCE||{});
}
if(require.main===module){
 const projection=require('./fixtures/enap-piso-civ-dig-projection.json')['index.html'];
 const restored=require('./enap-tgpfh-cards-historico.cjs').restorePiso(html,'index.html');
 A.equal(sha(restored),projection.before);
 A.deepEqual(activeFiles,Object.keys(manifest));A.equal(rows.length,60);
 A.deepEqual(Object.keys(evidence),['pc5','c1','con4','con5']);
 A.throws(()=>require('./enap-tgpfh-cards-historico.cjs').restorePiso(html+'\n','index.html'));
 console.log('ENAP_PISO_NOVE_TRILHAS_VALIDADO',rows.length);
}
module.exports={rows,activeFiles,evidence};
