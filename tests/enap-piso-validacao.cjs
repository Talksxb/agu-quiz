'use strict';
const A=require('node:assert/strict'),f=require('node:fs'),P=require('node:path'),vm=require('node:vm'),hash=require('node:crypto');
const T=P.resolve(__dirname,'..'), html=f.readFileSync(P.join(T,'index.html'),'utf8'), manifest=require('./fixtures/enap-piso-releases.json');
const sha=s=>hash.createHash('sha256').update(s).digest('hex');
const rows=[],activeFiles=[], all=new Set,evidence={},dh05=require('./aut240-dh05-validacao.cjs');
const ppPart=require('./pp-part01-validacao.cjs');
const adm=require("./aut240-adm07-validacao.cjs");
let dh05Count=0,ppPartCount=0,adm07Count=0;
for(const [file,entry] of Object.entries(manifest)){
 const marker='<script src="'+file+'"></script>';
 const hits=html.split(marker).length-1;A.ok(hits===0||hits===1);
 if(!hits)continue;
 const current=f.readFileSync(P.join(T,file),'utf8'), v={window:{AGU_AUTHORED_BACKLOG:[]}};
 const {legacy:s,rows:extras}=file===dh05.d.asset?dh05.split(current):file===ppPart.d.asset?ppPart.split(current):{legacy:current,rows:[]};
 if(file===dh05.d.asset)dh05Count+=extras.length;
 const added=file===adm.d.asset?adm.split(current).rows:[];
 if(file===ppPart.d.asset)ppPartCount+=extras.length;
 adm07Count+=added.length;
 A.equal(sha(s),entry.sha256,file);vm.runInNewContext(s,v);
 const entries=JSON.parse(JSON.stringify(v.window.AGU_AUTHORED_BACKLOG));
 A.deepEqual(entries.map(q=>q.id),entry.ids);
 for(const q of entries){
  A.ok(!all.has(q.id)&&q.topic.startsWith(entry.discipline+'/')&&q.notOfficial&&q.publicavel);all.add(q.id);
  A.ok(q.curricularIds?.length&&q.stem&&q.opts.length>1&&q.right>=0&&q.right<q.opts.length&&q.why);
  A.equal(q.evidence.url,q.source.url);A.equal(new URL(q.evidence.url).protocol,'https:');
  A.match(q.reviewedCandidateSha256,/^[a-f0-9]{64}$/);
 }
 for(const q of [...extras,...added]){A.ok(!all.has(q.id));all.add(q.id);}
 rows.push(...entries,...extras,...added);activeFiles.push(file);Object.assign(evidence,v.window.AGU_ENAP_PISO_EVIDENCE||{});
}
if(require.main===module){
 const projection=require('./fixtures/enap-piso-civ-dig-projection.json')['index.html'];
 const restored=require('./enap-tgpfh-cards-historico.cjs').restorePiso(html,'index.html');
 A.equal(sha(restored),projection.before);
 A.deepEqual(activeFiles,Object.keys(manifest));A.equal(rows.length-dh05Count-ppPartCount-adm07Count,60);
 A.deepEqual(Object.keys(evidence),['pc5','c1','con4','con5']);
 A.throws(()=>require('./enap-tgpfh-cards-historico.cjs').restorePiso(html+'\n','index.html'));
 console.log('ENAP_PISO_NOVE_TRILHAS_VALIDADO',rows.length);
}
module.exports={rows,activeFiles,evidence,dh05Count,ppPartCount,adm07Count};
