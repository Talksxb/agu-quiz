'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const {validate}=require('../lib/catalogo-legislativo');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const j=x=>JSON.parse(JSON.stringify(x));
const e={};e.window=e;
for(const name of ['legislacao-s13','codigos-cc-cpc','legislacao-lei001','relacoes-juridicas-s14','legislacao-con-v1','legislacao-lei002','legislacao-lei002b']){
 const file='dados/'+name+'.js';vm.runInNewContext(read(file),e,{filename:file});
}
const baseline=j(e.AGU_LEGAL_CORPUS),beforeRelations=j(e.AGU_LEGAL_RELATIONS),baselineCount=validate(baseline);
const file='dados/legislacao-lei003.js', official=require('../'+file), locked=require('./fixtures/lei003-textos-oficiais.json');
const exact=[...Array.from({length:19},(_,i)=>'L10406:art'+(389+i)),...[183,496,509,510,511,512,534,535,910].map(n=>'L13105:art'+n)];
A.deepEqual(official.data.map(a=>a.id),exact);
A.deepEqual(Object.keys(locked.textDigest),exact);
A.doesNotMatch(read(file),/github\.com|agu-auditoria|lei003-evidencia-own|sha256|sourceMirror|archive_path/i);
for(const r of official.data){
 A.equal(sha(r.text),locked.textDigest[r.id],r.id);
 A.equal(r.unitId,r.id+':texto');
 A.match(r.source,/^https:\/\/www2\.camara\.leg\.br\//);
}
vm.runInNewContext(read(file),e,{filename:file});
const after=j(e.AGU_LEGAL_CORPUS);
A.deepEqual(validate(after,baseline),baselineCount,'nenhuma norma, artigo ou unidade nova');
A.deepEqual(j(e.AGU_LEGAL_RELATIONS),beforeRelations);
for(const [index,l] of baseline.laws.entries()){
 const c=after.laws[index];
 A.equal(c.id,l.id);
 const {articles:old,...oldMeta}=l,{articles:now,...nowMeta}=c;
 A.deepEqual(nowMeta,oldMeta,'proveniência e selo globais de '+l.id);
 A.deepEqual(now.map(x=>x.id),old.map(x=>x.id),'ordem legada '+l.id);
 for(const [i,a] of old.entries()){
  const b=now[i], expected=official.data.find(v=>v.id===a.id);
  if(!expected){A.deepEqual(b,a);continue}
  const oldUnit=a.clauses[0],unit=b.clauses[0];
  A.equal(sha(oldUnit.text),locked.legacyTextDigest[a.id]);
  A.deepEqual(b.clauses.map(x=>[x.id,x.parentId,x.kind,x.label]),a.clauses.map(x=>[x.id,x.parentId,x.kind,x.label]));
  A.equal(b.topic,a.topic);A.equal(b.excerpt,a.excerpt);
  A.equal(unit.text,expected.text);
  A.equal(b.textVersionId,a.id+'@2026-12-03-lei003-camara');
  A.deepEqual(b.textVerification,{status:'compared',scope:'selected_article',checkedOn:'2026-12-03',source:expected.source,sourceVersion:'Texto atualizado oficial da Câmara dos Deputados'});
  if(expected.editorialNotes.length)A.deepEqual(unit.editorialNotes,expected.editorialNotes.map(n=>({text:n.localizador+' · '+n.text,sourceLinks:[n.url]})));
 }
}
vm.runInNewContext(read(file),e,{filename:file});
A.deepEqual(j(e.AGU_LEGAL_CORPUS),after,'segunda inclusão não altera nem replica');
const bad=j(baseline);bad.laws.find(l=>l.id==='L13105').articles.find(a=>a.id==='L13105:art535').clauses[0].id='L13105:art535:erro';
const beforeBad=j(bad);
A.throws(()=>official.materialize(bad),/âncora legada diverge/);
A.deepEqual(bad,beforeBad,'sem aplicação parcial se o segundo código falhar');
const art535=official.data.find(a=>a.id==='L13105:art535');
A.match(art535.text,/na agência de banco oficial/);
A.match(art535.text,/§ 7º A decisão do Supremo Tribunal Federal/);
A.match(art535.text,/§ 8º Se a decisão referida/);
A.match(art535.sourceNotices[0].text,/§ 7º.*incidentalmente inconstitucional.*§ 8º.*ex nunc/);
A.match(art535.sourceNotices[0].text,/dois anos do trânsito em julgado.*cinco anos anteriores ao ajuizamento/);
A.match(art535.sourceNotices[0].text,/não se estende à rescisória no prazo ordinário/);
A.match(art535.sourceNotices[1].text,/Tema 360.*anterior ou posterior.*salvo preclusão/);
A.match(art535.sourceNotices[1].text,/Tema 100 distingue a via da simples petição/);
const reader=read('leitor-juridico.js');
A(reader.indexOf('for(const note of a.sourceNotices||[])mid+=')<reader.indexOf('for(const c of a.clauses)mid+='),'ressalvas do artigo vêm antes do seu texto');
A.doesNotMatch(art535.text,/declarada inconstitucional/);
A.ok(art535.sourceNotices.some(n=>n.text.includes('5.492 e 5.737')&&n.text.includes('pública ou privada')));
A.ok(art535.sourceNotices.some(n=>n.text.includes('5.534')&&n.text.includes('valor total')));
const delta=require('./fixtures/lei003-reader-delta.json');
for(const [f,d] of Object.entries(delta)){
 let v=read(f);
 A.equal(sha(v),d.after,'leitor derivado exato: '+f);
 for(const edit of d.changes.slice().reverse()){
  A.equal(v.split(edit.after).length,2);
  v=v.replace(edit.after,()=>edit.before);
 }
 A.equal(sha(v),d.before,'projeção restitui baseline exato: '+f);
}
A.match(read('leitor-juridico.js'),/mirror_unverified'&&articleSource/);
A.match(read('leitor-juridico.js'),/else if\(a\.law\.contentImport==='mirror_unverified'\)/);
A.match(read('leitor-consolidacao.js'),/av\?x\.article\.textVersionId/);
const h=read('index.html');A(h.indexOf('dados/legislacao-lei003.js')>h.indexOf('dados/legislacao-lei002c.js')&&h.indexOf('dados/legislacao-lei003.js')<h.indexOf('leitor-juridico.js'));
A.throws(()=>require('./lei003-historico.cjs')(h+' ','index.html'),/LEI-003/);
console.log('LEI003_CONTRATO_OK', JSON.stringify({selecionados:exact.length,coberturaGlobal:'partial',contagens:baselineCount,referenciaisNoEspelho:3128}));

