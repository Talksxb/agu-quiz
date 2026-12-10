'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const r=p.resolve(__dirname,'..'),read=x=>fs.readFileSync(p.join(r,x),'utf8'),j=x=>JSON.parse(read(x));
const {compile,hash}=require('../scripts/metodo-agu.cjs');
const v='pc-volume-5',ans='livros/respostas/'+v+'.html',ids=['PC-19','PC-29','PC-30','PC-31','PC-33','PC-35','PC-36','PC-37'];
const m=j('livros/editorial/'+v+'.json'),book=j(m.readerPath),out=compile(r,m);
A.deepEqual(m.curricularIds,ids);A.deepEqual(book,out.reader);
A.deepEqual(j('livros/metodo/'+v+'.json'),{...out.data,reviewCards:[]});A.deepEqual(j('livros/relatorios/'+v+'.json'),out.fidelity);
A.deepEqual(m.coverage.map(x=>x.curricularId),ids);
A.equal(m.approval.evidenceSha256,'6621721653b88797886a383dcbc0253fc09834cbc7351f9702795e9907f2a585');
A.equal(m.approval.deltaProofSha256,'43b90443492c2fddd9d150bb2f6df3aea8ab395ff00db737c52c4dbab099d094');
A.equal(m.approval.editorialManifestSha256,'8395cb60b9304092bf1037fe7ce1ffac71678ed2d6f33b494b33025329015bd3');
A.equal(m.approval.answersSha256,'ae6d2fed826246b6cb6822c00cc961504d0625ac6500e8ed71dcbbd51e71fc30');
A.equal(book.pages.length,9);A.deepEqual(out.candidates,[]);A.deepEqual(out.data.activities,[]);
A.equal(book.pages[0].text.includes(ans),false);
let restored=book.pages[0].text;
for(const [i,code] of ids.entries()){
 const slug=code.toLowerCase(),entry=book.pages[i+1].text,link=ans+'#r-'+slug;
 const n=[2,1,1,1,1,1,2,2][i];
 A.equal(entry.split(link).length,n+1);A.equal(entry.split(ans).length,n+1);A.ok(entry.includes('<a id="'+slug+'"></a>'));
 restored+=entry.replaceAll(link,'LIVRO-PC_VOLUME-V_RESPOSTAS_MONTAGEM_INTERNA_v0.2.md#r-'+slug);
}
A.equal(m.approval.baseReaderSha256,'06923947a05d1402d74a4154055136c81d3973e45abd2be8cab0f6a65f5cf6f4');
A.equal(m.approval.differentialSha256,'fe341bd14c05d7bb1daf7c0d4704b66d128d2a41c690ea30162b6a5e68dbedc1');
A.equal(m.approval.differentialProofSha256,'c7d037f74a2cbbf8635a16dd8dda6dd1eb743241484a79c64986cd5bbbd92788');
A.equal(m.approval.differentialEvidenceSha256,'7dee30e22488682e9167bfa9f37dc4cc5b44aec3654df6351c9c7451352bac85');
A.equal(hash(restored),'ae5f6ce59b268b1ed7ca64b412d9e60d426c199de607579ac528691a931ed137');
A.equal(hash(restored),m.approval.readerSha256);
const html=read(ans);A.doesNotMatch(html,/<(?:script|iframe|img|link|base|object)\b|\son[a-z]+=/i);
A.equal(hash(html),'cbd6e3055ca55f66ac88f571e0ba33b6f14d3287f71fe46367b660d835bef506');
for(const c of ids){const k=c.toLowerCase();A.equal(html.split('id="r-'+k+'"').length,2);A.equal(html.split('livro='+v+'&amp;secao='+v+'-'+k+'"').length,2);}
const catalog=j('livros/catalogo-processo-civil.json').disciplines[0].chapters;
A.deepEqual(catalog.map(x=>x.id),['pc-volume-1','pc-volume-2','pc-volume-3','pc-volume-4',v]);
A.deepEqual(catalog.at(-1).curricularIds,ids);
console.log('PC_VOLUME_V_VALIDACAO_OK',ids.join(' '));
