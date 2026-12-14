'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path'),h=require('node:crypto'),vm=require('node:vm'),z=require('node:zlib');
const root=p.resolve(__dirname,'..'),read=f=>fs.readFileSync(p.join(root,f)),sha=s=>h.createHash('sha256').update(s).digest('hex'),restore=require('./ec143-historico.cjs');
const {release,files,reviewSha256}=JSON.parse(z.gunzipSync(read('tests/fixtures/ec143-projection.json.gz')));
const j=f=>JSON.parse(read(f)),prior=f=>JSON.parse(restore(read(f),f));
A.equal(reviewSha256,'a760e2a7abfb428725156c0c46add56d9fdca3febd7347d3da3577941f287bae');
A.equal(Object.keys(release).length,13);
for(const [f,v] of Object.entries(release)){
 const b=require('./civ-formacao04-historico.cjs')(read(f),f);
 A.equal(sha(b),v.afterSha256,f);A.equal(b.length,v.bytes,f);
 if(v.beforeSha256){
  A.equal(sha(restore(b,f)),v.beforeSha256,f);
  A.deepEqual(restore(restore(b,f),f),restore(b,f));
  A.throws(()=>restore(Buffer.concat([b,Buffer.from('\n')]),f),/EC143: entrada exata/);
 }
}
const CF='dados/legislacao-cf88-integral.js',EC='dados/legislacao-cf88-ec143.js';
A.equal(sha(read(EC)),'c068eb6f19bda218f32c73bcace945a18e7897f5ce126046a4b3d185399baeb2');
const env={window:{AGU_LEGAL_CORPUS:{schema:'agu-legal-reader-v1',laws:[{id:'CF88',articles:[]},{id:'L-not-cf',articles:[]}]}}};
const corpus=env.window.AGU_LEGAL_CORPUS;
vm.runInNewContext(read(CF).toString('utf8'),env);const old=corpus.laws[0],other=corpus.laws[1];
vm.runInNewContext(read(EC).toString('utf8'),env);
const c=corpus.laws[0];A.equal(c.fullCf88Edition,'EC143');A.equal(corpus.laws[1],other);
A.equal(c.articles.filter(a=>a.id.startsWith('CF88:art')).length,283);
A.equal(c.articles.filter(a=>a.id.startsWith('CF88:adct')).length,151);
A.equal(c.articles.reduce((n,a)=>n+a.clauses.length,0),3605);
const articles=new Map(c.articles.map(a=>[a.id,a]));
A.equal(articles.size,434);
let substitutions=0,unitsBefore=0;
for(const a of old.articles){
 const now=articles.get(a.id);A.ok(now,a.id);
 const units=new Map(now.clauses.map(u=>[u.id,u]));A.equal(units.size,now.clauses.length);
 for(const u of a.clauses){const v=units.get(u.id);A.ok(v,u.id);if(u.text!==v.text)substitutions++;unitsBefore++;}
}
A.equal(substitutions,9);A.equal(3605-unitsBefore,108);
vm.runInNewContext(read(EC).toString('utf8'),env);A.equal(corpus.laws[0],c);
let sections=0;
for(const id of ['pc-volume-1','pc-volume-3','con-v5']){
 const r='livros/'+id+'.json',m='livros/metodo/'+id+'.json',z='livros/erratas/'+id+'-ec143.json';
 const oldR=prior(r),oldM=prior(m),l=j(r),n=j(m),d=j(z);
 A.equal(d.baseReaderSha256,sha(restore(read(r),r)));A.equal(d.baseMethodSha256,sha(restore(read(m),m)));
 A.equal(d.candidateReaderSha256,sha(read(r)));A.equal(d.candidateMethodSha256,sha(read(m)));
 for(const k of ['edition','curricularIds','activities','resources','reviewCards','approval'])A.deepEqual(n[k],oldM[k],id+' '+k);
 A.equal(l.edition,oldR.edition);A.equal(d.edition,n.edition);
 A.deepEqual(l.pages.map(x=>x.label),oldR.pages.map(x=>x.label));A.deepEqual(n.sections.map(x=>x.id),oldM.sections.map(x=>x.id));
 A.deepEqual(l.pages.flatMap((x,i)=>x.text!==oldR.pages[i].text?[i]:[]),d.sections.map(x=>x.pageIndex));
 for(const s of d.sections){const i=s.pageIndex;A.equal(sha(l.pages[i].text),s.afterSha256);A.equal(sha(oldR.pages[i].text),s.beforeSha256);A.equal(n.sections[i].sha256,s.afterSha256);A.equal(n.sections[i].id,s.sectionId);sections++;}
 if(id==='con-v5')A.equal(sha(read('livros/fontes/'+id+'.md')),n.sourceSha256);
}
A.equal(sections,6);
for(const [f,expected] of [['livros/respostas/pc-volume-1.html','7ca6c0cdb560af5a901e86ac0c37dc2e654b1088014847c2bbc560aadf30fa59'],['livros/respostas/pc-volume-3.html','09ae0f6f8de5cc250c39c40eb0dd6ced1876e7cc0d585e3284b3919a24c551f9']])A.equal(sha(read(f)),expected,f);
console.log('EC143_NODE_OK',Object.keys(files).length,'reversões autenticadas, 434 artigos, 3605 unidades, 6 seções, progressão intacta');
