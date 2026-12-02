'use strict';
// Reconstituição exata dos artefatos e testes da edição anterior, sem trocar hashes antigos.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),delta=require('./fixtures/fecha013-con-delta.json'),testDelta=require('./fixtures/fecha013-test-delta.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const ids=new Set(delta.addedIds),added=c=>ids.has(c.id),prefix='/* Gerado pelo pipeline; candidatos nunca entram neste arquivo. */\nwindow.AGU_EDITORIAL_CARDS = ';
module.exports=(s,file)=>{
 s=require('./fecha013-legislacao-legado.cjs')(s,file);
 if(testDelta[file]){for(const c of [...testDelta[file]].reverse()){assert.equal(s.split(c.after).length-1,c.count,'FECHA-013 delta teste exato '+file);s=s.split(c.after).join(c.before)}return s}
 const d=delta.files[file];if(!d)return s;
 // Permite encadear reversores já aplicados, somente se os bytes forem os originais.
 if(hash(s)===d.before)return s;
 assert.equal(hash(s),d.after,'FECHA-013 bytes atuais '+file);let v;
 if(file==='dados/flashcards-editoriais.js'){assert.ok(s.startsWith(prefix));v=JSON.parse(s.slice(prefix.length).replace(/;\s*$/,''));assert.equal(v.filter(added).length,27);s=prefix+JSON.stringify(v.filter(c=>!added(c)),null,2)+';\n';}
 else{v=JSON.parse(s);if(file==='livros/editorial/cartoes-aprovados.json'){assert.equal(v.records.filter(r=>added(r.card)).length,27);v.records=v.records.filter(r=>!added(r.card));}
 else if(file==='livros/candidatos/cartoes.json'){assert.equal(v.cards.filter(added).length,27);v.cards=v.cards.filter(c=>!added(c));}
 else if(file==='livros/editorial/con-v1.json'||file==='livros/metodo/con-v1.json'){assert.equal(v.propositions.filter(added).length,27);v.propositions=v.propositions.filter(c=>!added(c));v.sources=v.sources.filter(c=>!c.id.startsWith('fecha012-src-'));v.metadataVersion=delta.oldMeta.metadataVersion;v.approval=delta.oldMeta.approval;if(file==='livros/metodo/con-v1.json'){v.inputSha256=delta.oldMeta.approval.inputSha256;v.reviewCards=v.reviewCards.filter(c=>!ids.has(c.cardId));}}
 else if(file==='livros/relatorios/con-v1.json')v.inputSha256=delta.oldMeta.approval.inputSha256;
 else assert.fail('arquivo desconhecido '+file);
 s=JSON.stringify(v,null,2)+'\n';}
 assert.equal(hash(s),d.before,'FECHA-013 restituição histórica '+file);return s;
};
