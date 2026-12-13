'use strict';
const A=require('node:assert/strict'),C=require('node:crypto'),F=require('node:fs'),P=require('node:path'),VM=require('node:vm');
const get=f=>F.readFileSync(P.resolve(__dirname,'..',f),'utf8');
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const copy=x=>JSON.parse(JSON.stringify(x));
const indexes=require('./fixtures/atual-leg-1210-projection.json');
const restore=require('./atual-leg-1210-historico.cjs');
for(const [file,e] of Object.entries(indexes)){
 const live=get(file),projected=restore.readerPrior(live,file);
 if(projected!==live){A.throws(()=>restore.readerPrior(live+'\n',file),/UX-LEIT-007A: entrada exata/);A.equal(restore.readerPrior(projected,file),projected);}
 const html=require('./tjdft-df002-historico.cjs')(projected,file),prev=restore(html,file);
 A.equal(sha(html),e.after);A.equal(sha(prev),e.before);A.equal(restore(prev,file),prev);
 A.throws(()=>restore(html+'\n',file),/entrada exata/);
}
const delta='dados/cc-art206-lei15579.js',ccFile='dados/codigos-cc-cpc.js',index=get('index.html');
A.ok(index.indexOf(ccFile)<index.indexOf(delta)&&index.indexOf(delta)<index.indexOf('leitor-juridico.js'));
const w={};w.window=w;const run=f=>VM.runInNewContext(get(f),w,{filename:f});
for(const [,f] of index.matchAll(/<script src="(dados\/(?:legislacao-[\w-]+|codigos-cc-cpc|relacoes-juridicas-s14)\.js)(?:\?[^" ]*)?">/g))run(f);
const target=x=>x.laws.find(l=>l.id==='L10406').articles.find(a=>a.id==='L10406:art206');
const old=copy(w.AGU_LEGAL_CORPUS),before=target(old).clauses[0].text;
A.equal(sha(before),'4f3bc793c3511e58fa38fed1a375833f5438f955e7cbc1fdb629d90239b9f0e0');
run(delta);
const updated=copy(w.AGU_LEGAL_CORPUS),article=target(updated),clause=article.clauses[0];
A.equal(clause.id,'L10406:art206:texto');
A.equal(sha(clause.text),'316b06b6a3165c93215a7c6c4677907d86b14a2cc0b551c6e718305a52746ae0');
A.equal(clause.text.slice(0,before.length),before);
A.equal(article.sourceNotices.length,1);
A.equal(article.sourceNotices[0].url,'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15579.htm');
run(delta);A.deepEqual(copy(w.AGU_LEGAL_CORPUS),updated,'sem dupla inclusão');
clause.text=before;delete article.sourceNotices;A.deepEqual(old,updated,'nenhuma alteração fora do art. 206');
const foreign=copy(old);target(foreign).clauses[0].text+='\nbase divergente';w.AGU_LEGAL_CORPUS=copy(foreign);run(delta);
A.deepEqual(copy(w.AGU_LEGAL_CORPUS),foreign,'não aplica delta a edição inesperada');
const lgFile='livros/recursos/lgpd-adm64b-s07-errata-20261210.md',bookJson=get('livros/lgpd-adm64b.json'),rd=JSON.parse(bookJson),errata=get(lgFile);
A.equal(sha(bookJson),'94cfd2394c81816dae70592552bd988ad6383af14b814935272fd0e53fd232c9','preserva todos os bytes da edição-base');
A.equal(sha(errata),'ad1fb8d1d165f764b647e52a19843f97d83788be7bf4158e1d8279054bdfc41a','redação exata ratificada');
const page=rd.pages[6],prior=page.text.slice(page.text.indexOf('\nO Decreto 10.046/2019 disciplina compartilhamento')+1).split('\n\n')[0];
A.equal(sha(page.text),'dcb803f21ca70aa96a977a54729464acefd7452c36bdead1af9ff98b8cab0f65');
A.equal(sha(page.text.replace(prior,()=>errata.trimEnd())),'6be1755e07622b4bbc8f0de22343bd74247c5b52b90389a84fe42b666087e183');
console.log('ATUAL_LEG_1210_NODE_OK Lei 15.579 e Decreto 13.201: artigos, fontes, escopo, bytes e guardas.');
