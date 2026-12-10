'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const r=p.resolve(__dirname,'..'),read=x=>fs.readFileSync(p.join(r,x),'utf8'),j=x=>JSON.parse(read(x));
const {compile,hash}=require('../scripts/metodo-agu.cjs');
const id='pc-volume-4',ans='livros/respostas/'+id+'.html',ids=['PC-24','PC-25','PC-26','PC-27'];
const m=j('livros/editorial/'+id+'.json'),book=j(m.readerPath),out=compile(r,m);
A.deepEqual(m.curricularIds,ids);A.deepEqual(book,out.reader);
A.deepEqual(j('livros/metodo/'+id+'.json'),{...out.data,reviewCards:[]});
A.deepEqual(j('livros/relatorios/'+id+'.json'),out.fidelity);
A.deepEqual(m.coverage.map(x=>x.curricularId),ids);
A.equal(m.approval.evidenceSha256,'2f3eaf0f24a045dd5a0bb616a4a9dc3cdf757803798810581a5bb6244cdd98e3');
A.equal(book.pages.length,5);A.deepEqual(out.candidates,[]);
A.equal(book.pages[0].text.includes(ans),false);
let restored=book.pages[0].text;
for(const [i,code] of ids.entries()){
 const slug=code.toLowerCase(),entry=book.pages[i+1].text,link='\n[Conferir respostas de '+code+']('+ans+'#r-'+slug+')\n';
 A.equal(entry.split(link).length,2);A.ok(entry.includes('<a id="'+slug+'"></a>'));
 restored+=entry.replace(link,'');
}
A.equal(hash(restored),'4d93552dd7fd45b5b7367da7bdabc260cffe8536f4048c736b927508db0f8af6');
A.equal(hash(restored),m.approval.readerSha256);
A.equal(m.approval.answersSha256,'9d2e8dff57317ca65611f9447dcff6f286d3fcb5b384596413b9ff8084e3bd30');
const html=read(ans);A.doesNotMatch(html,/<(?:script|iframe|img|link|base|object)\b|\son[a-z]+=/i);
for(const i of ids){const k=i.toLowerCase();A.equal(html.split('id="r-'+k+'"').length,2);A.equal(html.split('livro=pc-volume-4&amp;secao=pc-volume-4-'+k+'"').length,2);}
A.deepEqual(j('livros/catalogo-processo-civil.json').disciplines[0].chapters.filter(x=>!['pc-volume-2','pc-volume-5'].includes(x.id)).map(x=>x.id),['pc-volume-1','pc-volume-3',id]);
console.log('PC_VOLUME_IV_VALIDACAO_OK',ids.join(' '));
