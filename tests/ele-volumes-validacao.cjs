'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=path.resolve(__dirname,'..'),{compile,hash}=require('../scripts/metodo-agu.cjs');
const read=f=>fs.readFileSync(path.join(R,f),'utf8'),j=f=>JSON.parse(read(f));
const cat=j('livros/catalogo-eleitoral.json');
A.deepEqual(cat.disciplines.map(d=>[d.id,d.chapters.map(c=>c.id)]),[['ELE',['ele-volume-1','ele-volume-2']]]);
const expected=[['e8583cca699b697dd3d69a4d8b4581577e163212170bdea4774721acc46f7151','9d5453b3abae726237bc3f1ac12ab39710afe9eb7943baf5c650a766fcecac60'],['101182be267d42beb5a6bbdf31d5066534b185a10a0482e56122894b86fba0ae','0fb6ea282f043e3c3ec3c3d1a12ea27b5893e0c7f3b3d11394a0e32da8a24bf9']];
for(const [index,d] of cat.disciplines[0].chapters.entries()){
 const id=d.id,m=j('livros/editorial/'+id+'.json'),source=read(m.canonical),answersPath='livros/respostas/'+id+'.html',answers=read(answersPath),compiled=compile(R,m);
 A.deepEqual([hash(source),hash(answers)],expected[index]);
 A.deepEqual(j(d.reader),compiled.reader);
 A.deepEqual(j(d.method),{...compiled.data,reviewCards:[]});
 A.deepEqual(j('livros/relatorios/'+id+'.json'),compiled.fidelity);
 A.deepEqual(d.curricularIds,compiled.data.curricularIds);
 A.deepEqual(compiled.candidates,[]);
 A.equal(compiled.reader.pages.length,7);
 A.doesNotMatch(source,/Caderno de respostas \{#respostas\}|## Respostas comentadas|### Gabarito comentado/);
 A.doesNotMatch(source+answers,/sandbox:|libfile_|\/workspace\/|\/home\/agent\/|chatgpt\.com\/(?:c|g)\/|github\.com\/Talksxb\/agu-auditoria/);
 for(let i=1;i<=6;i++){
  A.equal(source.split('<a id="'+id+'-cap-'+i+'"></a>').length,2);
  A.equal(source.split(answersPath+'#r-cap-'+i).length,2);
  A.equal(answers.split('id="r-cap-'+i+'"').length,2);
  A.equal(answers.split('&amp;secao='+id+'-cap-'+i+'"').length,2);
 }
}
console.log('Eleitoral: 2 volumes, 12 capítulos, manifestos e respostas separados OK');
