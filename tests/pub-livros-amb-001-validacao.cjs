'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert'),crypto=require('crypto');
const R=path.resolve(__dirname,'..');const rd=p=>fs.readFileSync(path.join(R,p),'utf8');
const J=p=>JSON.parse(rd(p));const order=["amb-001","amb-04","amb-05","amb-06","amb-07","amb-08","amb-09-10","amb-11"];const added=["amb-001","amb-04","amb-05","amb-07","amb-09-10"];
const shaBlob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+String.fromCharCode(0)+s).digest('hex');
const legacyHashes={"amb-03":"1ef017d5766fdf75f47abbd27d333f844c6d91d6","amb-06":"83b2eca5ccd5846936a57778b4ce70fb8fc5d864","amb-08":"e77fadf313f16fc2f83a3d4cb57e5eb1cea990e5","amb-11":"b5c79c1b6dc5db87a766e7634b15c66229f848ac"};
for(const [id,sha] of Object.entries(legacyHashes))assert.strictEqual(shaBlob(rd('livros/'+id+'.json')),sha,'regressão em publicação anterior '+id);
const c=J('livros/catalogo.json'),legacy=c.disciplines.find(x=>x.id==='AMB').chapters;
assert.deepStrictEqual(legacy.map(x=>x.id),['amb-03','amb-11','amb-06','amb-08'],'catálogo histórico deve permanecer intacto');
const supplement=J('livros/catalogo-ambiental-2026-11.json');
assert.deepStrictEqual(supplement.order,[...order,'amb-03']);
const combined=new Map([...legacy,...supplement.chapters].map(x=>[x.id,x]));
assert.ok(supplement.order.every(id=>combined.has(id)),'livro sem registro no catálogo aditivo');
assert.strictEqual(supplement.collection,'livros/colecoes/ambiental-2026-11.json');
const col=J('livros/colecoes/ambiental-2026-11.json');assert.strictEqual(col.chapters.length,8);
const all=col.chapters.flatMap(x=>x.curricular.map(q=>q.id));assert.strictEqual(new Set(all).size,11);
const html=rd('livros-agu.html');for(const id of [...order,'amb-03'])assert.ok(html.includes('data-book="'+id+'"'));
for(const id of added){
 const book=J('livros/'+id+'.json'),method=J('livros/metodo/'+id+'.json'),canon=rd('livros/fontes/'+id+'.md');
 assert.strictEqual(book.id,id);assert.strictEqual(method.id,id);assert.ok(book.pages.length>=18);
 assert.strictEqual(book.pages.length,method.sections.length);
 const body=canon.startsWith('---\n')?canon.slice(canon.indexOf('\n---\n',4)+5):canon;
 assert.strictEqual(book.pages.map(x=>x.text).join('').trimEnd(),body.trimEnd(),'perda textual do conteúdo original '+id);
 assert.ok(book.pages.every(x=>x.text.trim().length>100&&x.label));
 assert.deepStrictEqual(method.resources,[]);assert.deepStrictEqual(method.activities,[]);
 assert.ok(!canon.includes('Talksxb/agu-auditoria'),'origem privada presente');
 assert.match(book.verification,/(?:sem|não há) certificação integral/i);
 if(id==='amb-05') assert.match(canon,/publication: candidato_em_pr_134_aguardando_aprovacao_editorial/,'metadado amb-05 requer revisão');
 if(id==='amb-07') assert.match(canon,/publicacao_repositorio: candidata_pr_134_aguardando_merge/,'metadado amb-07 requer revisão');
}
// GATE-PR134: fingerprints SHA-256 reproduzíveis; NÃO constituem assinatura editorial.
const candidateDigests=Object.fromEntries(added.map(id=>[id,{
  markdown:crypto.createHash('sha256').update(rd('livros/fontes/'+id+'.md')).digest('hex'),
  reader:crypto.createHash('sha256').update(rd('livros/'+id+'.json')).digest('hex'),
  metadata:crypto.createHash('sha256').update(rd('livros/metodo/'+id+'.json')).digest('hex')
}]));
const freeze=rd('docs/PUB-LIVROS-AMB-001_SHA256SUMS').trim().split('\n');
assert.strictEqual(freeze.length,15,'cinco edições em três representações congeladas');
const paths=new Set();
for(const line of freeze){
 const fields=line.match(/^([0-9a-f]{64})  (livros\/(?:fontes\/|metodo\/)?amb-(?:001|04|05|07|09-10)\.(?:md|json))$/);
 assert.ok(fields,'linha de manifesto inválida '+line);const [,sha,file]=fields;
 assert.ok(!paths.has(file),'caminho de congelamento repetido '+file);paths.add(file);
 assert.strictEqual(crypto.createHash('sha256').update(fs.readFileSync(path.join(R,file))).digest('hex'),sha,'congelamento '+file);
}
for(const id of added)for(const file of ['livros/fontes/'+id+'.md','livros/'+id+'.json','livros/metodo/'+id+'.json'])assert.ok(paths.has(file),'faltou congelar '+file);
console.log('PUB-LIVROS-AMB-001-DIGESTS',JSON.stringify(candidateDigests));
console.log('PUB-LIVROS-AMB-001-VALIDACAO_OK: 5 novos + 3 publicações 1.1 intocadas + legado AMB-03; 11 IDs.');
