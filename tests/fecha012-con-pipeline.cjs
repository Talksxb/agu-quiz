'use strict';
// FECHA-012: preflight real do compilador, somente em memória.
// Não altera os snapshots reais, não gera aprovação pública nem muda contagens legadas.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const P=require('../scripts/metodo-agu.cjs'),ROOT=path.resolve(__dirname,'..');
const get=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const cp=x=>JSON.parse(JSON.stringify(x));
const plan=get('docs/FECHA-012-CON-001-pareceres.json');
const prior=get('docs/FECHA-011-CON-001-candidatos-revisao.json');
const historical=p=>JSON.parse(require('./fecha013-con-legado.cjs')(fs.readFileSync(path.join(ROOT,p),'utf8'),p));
const m=historical('livros/editorial/con-v1.json'),md=fs.readFileSync(path.join(ROOT,m.canonical),'utf8');
assert.equal(P.hash(md),plan.sourceSha256);
assert.equal(m.edition,'0.9.7');
assert.equal(plan.cards.length,29);
assert.deepEqual(plan.cards.map(x=>x.id),prior.cards.map(x=>x.id));
const base=P.compile(ROOT,m);
const next=cp(m),accepted=plan.cards.filter(x=>x.decision==='favoravel_juridico_editorial_pendente_pipeline'),held=plan.cards.filter(x=>x.decision==='retido_fonte_parcial');
assert.equal(accepted.length,27);assert.equal(held.length,2);
assert.deepEqual(held.map(x=>x.id),['metodo-con-v1-fecha011-cand-05','metodo-con-v1-fecha011-cand-21']);
for(const c of plan.cards){
 const old=prior.cards.find(x=>x.id===c.id),a=m.activities.find(x=>x.id===c.activityId);
 assert.equal(c.code,old.curricularIds[0]);assert.equal(c.sectionId,old.sectionId);
 assert.ok(a&&a.sectionId===c.sectionId&&a.curricularIds.includes(c.code));
 assert.ok(P.sourceOK(c.source),c.id);
 assert.equal(c.source.status,held.includes(c)?'parcial':'confirmado_pontualmente');
}
for(const c of accepted){
 next.sources.push(c.source);
 next.propositions.push({id:c.id,sectionId:c.sectionId,activityId:c.activityId,curricularIds:[c.code],front:c.front,back:c.back,sourceRefs:[c.source.id],category:'direito_positivo',cognitiveType:'recuperacao_normativa',semanticKey:c.id,relation:'complemento_normativo_da_atividade',version:'1.0'});
}
next.metadataVersion='1.5-preflight';
next.approval={status:'aprovado',inputSha256:P.inputHash(ROOT,next,md),record:'ENSAIO LOCAL FECHA-012 em memória; não é aprovação de publicação'};
const staged=P.compile(ROOT,next);
assert.deepEqual(staged.reader,base.reader);assert.deepEqual(staged.data.activities,base.data.activities);
assert.deepEqual(staged.data.sections,base.data.sections);
assert.equal(staged.data.sourceSha256,base.data.sourceSha256);
assert.equal(staged.candidates.length,36);
const legacy=P.legacyCards(),other=get('livros/candidatos/cartoes.json').cards.filter(c=>c.chapterId!=='con-v1');
const dedup=P.deduplicate([...other,...staged.candidates],legacy);
const candidates=dedup.filter(c=>accepted.some(x=>x.id===c.id));
assert.equal(candidates.length,27);
for(const c of candidates){P.validateCandidate(c);assert.equal(c.status,'candidato');assert.equal(c.duplicateOf,null,c.id+' duplicado');assert.equal(c.dependencies.sections[c.sectionId],base.data.sections.find(s=>s.id===c.sectionId).sha256);}
const originalRecords=historical('livros/editorial/cartoes-aprovados.json').records;
assert.equal(originalRecords.length,9);
const trials=candidates.map(c=>{const card={...cp(c),status:'aprovado',approval:{reviewer:'ENSAIO técnico FECHA-012, não autorização de publicação',at:'2026-11-29',scope:'Simulação do portão em memória sobre pareceres favoráveis documentados',evidenceSha256:P.hash(plan)}};return {card,contentSha256:P.hash({front:card.front,back:card.back,sources:card.sources,chapterEdition:card.chapterEdition,cardVersion:card.cardVersion}),previousVersions:[]}});
const output=P.approvedEditorial([...originalRecords,...trials],[{m:next,data:staged.data}],dedup,legacy);
assert.equal(output.length,36);assert.ok(output.every(c=>c.editorialStatus==='aprovado'));
const previous=P.approvedEditorial(originalRecords,[{m,data:base.data}],base.candidates,legacy);
assert.deepEqual(output.slice(0,9),previous);
const dirty=cp(staged.data);dirty.sections.find(s=>s.id===candidates[0].sectionId).sha256='alterado';
assert.equal(P.approvedEditorial([trials[0]],[{m:next,data:dirty}],dedup,legacy)[0].editorialStatus,'suspenso');
const bad=cp(trials[0]);bad.card.sources[0].status='parcial';
assert.throws(()=>P.approvedEditorial([bad],[{m:next,data:staged.data}],dedup,legacy),/fontes pontualmente conferidas/);
assert.equal(get('livros/editorial/cartoes-aprovados.json').records.length,36);
assert.equal(get('livros/editorial/con-v1.json').propositions.length,36);
assert.equal(get('livros/metodo/con-v1.json').activities.length,85);
assert.equal(get('livros/metodo/con-v1.json').reviewCards.length,36);
assert.deepEqual(get('livros/editorial/cartoes-aprovados.json').records.slice(0,9),originalRecords);
assert.deepEqual(get('livros/editorial/cartoes-aprovados.json').records.slice(9).map(r=>r.card.id),accepted.map(c=>c.id));
for(const r of get('livros/editorial/cartoes-aprovados.json').records.slice(9)){assert.equal(r.card.approval.evidenceSha256,P.hash(plan));assert.equal(r.card.approval.reviewer,'revisão jurídico-editorial assistida por IA FECHA-012/013');}
assert.equal(plan.official.au.length+plan.official.pf.length,17);
assert.ok([...plan.official.au,...plan.official.pf].every(q=>q.currentTraining===false));
console.log('FECHA012_CON_PREFLIGHT_OK',JSON.stringify({candidates:27,held:2,oldApproved:9,simulatedApproved:36,sourceUnchanged:true,noRuntimeWrites:true}));
