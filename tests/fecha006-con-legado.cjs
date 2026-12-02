'use strict';
const A=require('node:assert/strict'),crypto=require('node:crypto'),expected=require('./fixtures/fecha006-con-publicacao.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
// Restituição exata do acervo anterior: os hashes históricos não são substituídos.
module.exports=(s,file)=>{
 s=require('./fecha013-con-legado.cjs')(s,file);
 const e=expected[file];A.ok(e,'delta constitucional não declarado '+file);A.equal(hash(s),e.after,'bytes da publicação CON '+file);
 let prior;
 if(file==='dados/metodo-agu-referencias.js')prior=require('./fecha010-con-referencias-legado.cjs')(s);
 else if(file==='dados/flashcards-editoriais.js'){
  const prefix='/* Gerado pelo pipeline; candidatos nunca entram neste arquivo. */\nwindow.AGU_EDITORIAL_CARDS = ';
  A.ok(s.startsWith(prefix));const cards=JSON.parse(s.slice(prefix.length).replace(/;\s*$/,''));A.equal(cards.length,9);A.equal(new Set(cards.map(c=>c.id)).size,9);A.ok(cards.every(c=>c.chapterId==='con-v1'&&c.editorialStatus==='aprovado'&&c.previousVersions.length===1));prior=prefix+'[];\n';
 }else{
  const value=JSON.parse(s);
  if(file==='livros/candidatos/cartoes.json'){A.equal(value.cards.filter(c=>c.chapterId==='con-v1').length,9);value.cards=value.cards.filter(c=>c.chapterId!=='con-v1');A.equal(value.cards.length,13)}
  else if(file==='livros/editorial/cartoes-aprovados.json'){A.equal(value.records.length,9);A.ok(value.records.every(r=>r.card.chapterId==='con-v1'));value.records=[]}
  else if(file==='livros/catalogo.json'){A.equal(value.disciplines.find(d=>d.id==='CON').chapters.length,1);value.disciplines=value.disciplines.filter(d=>d.id!=='CON');A.ok(value.collections.includes('livros/colecoes/constitucional.json'));value.collections=value.collections.filter(x=>x!=='livros/colecoes/constitucional.json')}
  else if(file==='livros/editorial/catalogo.json'){A.equal(value.chapters.filter(x=>x==='livros/editorial/con-v1.json').length,1);value.chapters=value.chapters.filter(x=>x!=='livros/editorial/con-v1.json');value.collections=value.collections.filter(x=>x!=='livros/colecoes/constitucional.json');A.equal(value.chapters.length,7)}
  else A.fail('arquivo sem restituição '+file);
  prior=JSON.stringify(value,null,2)+'\n';
 }
 A.equal(hash(prior),e.before,'acervo histórico restituído '+file);return prior;
};
