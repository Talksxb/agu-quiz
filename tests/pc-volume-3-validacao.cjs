'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {compile,hash}=require('../scripts/metodo-agu.cjs');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(require("./ec143-historico.cjs")(read(p),p));
const id='pc-volume-3', ids=['PC-21','PC-22','PC-23','PC-28'],recipient='livros/respostas/pc-volume-3.html';
const m=json('livros/editorial/'+id+'.json'),runtime=compile(root,m),reader=json(m.readerPath),method=json('livros/metodo/'+id+'.json');
assert.deepEqual(m.curricularIds,ids);
// O acervo originalmente aprovado é recompilado e testado sem alterar seus hashes.
const delta=json('livros/erratas/pc-volume-3-pc22-mapa.json'), before=runtime.reader.pages[2].text;
assert.deepEqual([delta.schema,delta.chapterId,delta.sectionId,delta.pageIndex,delta.edition],['agu-reader-section-delta-v1',id,'pc-volume-3-pc-22',2,m.edition]);
assert.equal(hash(before),delta.beforeSha256);
assert.equal(delta.delta.length,3);
let after=before;
for(const d of delta.delta){assert.equal(after.split(d.before).length,2,'trecho exato a substituir');after=after.replace(d.before,()=>d.after);}
assert.equal(hash(after),delta.afterSha256);
assert.equal(after.split('### 4. A data')[1],before.split('### 4. A data')[1],'preserva calendário, caso e recuperação');
assert.deepEqual({...runtime.reader,pages:runtime.reader.pages.map((p,i)=>i===2?{...p,text:after}:p)},reader);
assert.deepEqual({...runtime.data,sections:runtime.data.sections.map(s=>s.id===delta.sectionId?{...s,sha256:delta.afterSha256}:s),reviewCards:[]},method);
assert.deepEqual(runtime.fidelity,json('livros/relatorios/'+id+'.json'));
assert.deepEqual(method.activities,[]);assert.deepEqual(runtime.candidates,[]);
assert.equal(reader.pages.length,8);assert.equal(m.coverage.length,12);
const restored=runtime.reader.pages.map(p=>p.text).join('').replaceAll(recipient,'LIVRO-PC_VOLUME-III_RESPOSTAS_v0.4.md');
assert.equal(hash(restored),m.approval.readerSha256);
assert.equal(m.approval.readerSha256,'d1224ff0d50f8a59d50d5d0f1a24df8446538c0367575fd791bcd29a7e7418ed');
assert.equal(m.approval.answersSha256,'2d451dfa498f5efb17eec9d355da7f8f0004a8bd548cc12a8291c782eb89d5e1');
assert.equal(m.approval.editorialManifestSha256,'47ccfe88944de71b4422bddb9647b8e7c9409e79f30d310c7dcb8a584f010bda');
const answer=read(recipient);
assert.equal(hash(answer),'09ae0f6f8de5cc250c39c40eb0dd6ced1876e7cc0d585e3284b3919a24c551f9');
for(const suffix of ['21','22','23','28','transferencia']){
 const key='r-'+suffix;
 assert.equal(restored.split('LIVRO-PC_VOLUME-III_RESPOSTAS_v0.4.md#'+key).length,2);
 assert.equal(answer.split('id="'+key+'"').length,2);
}
assert.doesNotMatch(restored,/\*\*Respostas\.\*\*|id="r-|Conferência da transferência:/);
assert.doesNotMatch(restored+answer,/github\.com\/Talksxb|NORM-PC-|AUD0[1-4]|libfile_/i);
assert.doesNotMatch(answer,/<(?:script|iframe|img|link)\b|\son[a-z]+=/i);
const supplement=json('livros/catalogo-processo-civil.json');
assert.deepEqual(supplement.disciplines.map(d=>[d.id,d.chapters.filter(x=>!['pc-volume-2','pc-volume-4','pc-volume-5'].includes(x.id)).map(x=>x.id)]),[['PC',['pc-volume-1',id]]]);
assert.deepEqual(supplement.disciplines[0].chapters.find(c=>c.id===id).curricularIds,ids);
assert.equal(json('livros/catalogo.json').disciplines.some(d=>d.id==='PC'),false);
console.log('PC-VOLUME-III_OK: fontes e leitura recompiladas; gabarito isolado; 4 IDs e 12 vínculos curriculares.');
