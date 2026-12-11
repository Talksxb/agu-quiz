'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),P=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const dir=P.resolve(__dirname,'..'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const d=require('./fixtures/aut240-lote02-projection.json'),index=fs.readFileSync(P.join(dir,'index.html'),'utf8'),project=require('./aut240-lote02-historico.cjs');
const rows=[],activeFiles=[];
for(const layer of d.layers){
 const num=index.split('<script src="'+layer.path+'"></script>').length-1;
 a.ok(num===0||num===1,'loader separável '+layer.path);
 if(!num)continue;
 const file=fs.readFileSync(P.join(dir,layer.path),'utf8');
 a.equal(sha(file),layer.scriptSha256);const env={window:{AGU_AUTHORED_BACKLOG:[]}};vm.runInNewContext(file,env,{filename:layer.path});
 const qs=JSON.parse(JSON.stringify(env.window.AGU_AUTHORED_BACKLOG));
 a.equal(sha(JSON.stringify(qs)),layer.rowsSha256);a.deepEqual(qs.map(q=>q.id),layer.ids);a.equal(qs.length,6);a.equal(qs.filter(q=>q.type==='mc').length,4);
 for(const q of qs){
  a.equal(q.materialSha256,layer.materialSha256[q.id]);
  a.ok(q.stem&&q.why&&q.opts.length===(q.type==='mc'?5:2)&&q.right>=0&&q.right<q.opts.length);
  a.equal(q.source.url,q.evidence.url);a.equal(new URL(q.source.url).protocol,'https:');
  a.match(q.reviewedCandidateSha256,/^[a-f0-9]{64}$/);a.match(q.independentReviewSha256,/^[a-f0-9]{64}$/);
  a.ok(q.notOfficial);a.ok(q.curricularIds.length===1);
 }
 rows.push(...qs);activeFiles.push(layer.path);
}
if(require.main===module){
 const esp=require('./enap-tgpfh-cards-historico.cjs').restoreEspIa01a;
 const prePilot=require('./ux-correcao01-historico.cjs')(index,'index.html');
 const preAdm=require('./aut240-adm03-historico.cjs')(prePilot,'index.html');
 if(preAdm!==prePilot)a.throws(()=>esp(prePilot+'\n','index.html'),/entrada exata AUT240-ADM03/);
 const preDf001=require('./tjdft-df001-historico.cjs')(preAdm,'index.html');
 if(preDf001!==preAdm)a.throws(()=>esp(preAdm+'\n','index.html'),/entrada exata TJDFT-DF001/);
 const preTheme=require('./ux-tema-001-historico.cjs')(preDf001,'index.html');
 if(preTheme!==preDf001)a.throws(()=>esp(preDf001+'\n','index.html'),/entrada exata UX-TEMA-001/);
 const preCiv=require('./civ-leitura01-historico.cjs')(preTheme,'index.html');
 if(preCiv!==preTheme)a.throws(()=>esp(preTheme+'\n','index.html'),/entrada exata CIV-LEITURA-01/);
 const atJornada=require('./jornada01-historico.cjs')(preCiv,'index.html');
 if(atJornada!==preCiv)a.throws(()=>esp(preCiv+'\n','index.html'),/entrada exata Jornada01/);
 const atAut=esp(atJornada,'index.html');
 if(atAut!==atJornada)a.throws(()=>esp(atJornada+'\n','index.html'),/produto exato/);
 a.equal(sha(atAut),d.candidateIndexSha);
 a.equal(sha(project(atAut,'index.html')),d.baseIndexSha);
 a.throws(()=>project(atAut+'\n','index.html'));
 a.throws(()=>project(atAut.replace(d.layers.at(-1).path,d.layers.at(-1).path+' '),'index.html'));
 a.equal(rows.length,d.count);
 a.equal(new Set(rows.map(q=>q.id)).size,rows.length);
 a.equal(project(index,'dados/x.js'),index);
 console.log('AUT240_NODE_PREVIA_OK',rows.length,d.base_commit);
}
module.exports={rows,activeFiles,d};
