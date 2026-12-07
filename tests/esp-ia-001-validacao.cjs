'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), crypto=require('node:crypto'), path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),json=p=>JSON.parse(read(p)),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const env={AGU_AUTHORED_BACKLOG:[]};env.window=env;
for(const p of ['dados/questoes-autorais-esp-ia01.js','dados/flashcards-esp-ia01.js'])vm.runInNewContext(read(p),env);
const questions=JSON.parse(JSON.stringify(env.AGU_AUTHORED_BACKLOG)),cards=JSON.parse(JSON.stringify(env.AGU_ESP_IA01_CARDS)),all=[...questions,...cards];
const ids=all.map(x=>x.id),review=json('docs/ESP-IA-001/revisao-publica.json'),byId=new Map(review.recursos.map(x=>[x.id,x]));
A.equal(questions.length,16);A.equal(cards.length,17);A.equal(new Set(ids).size,33);
A.deepEqual(questions.map(x=>x.gabarito==='CERTO'?'C':'E'),['C','C','E','E','E','C','C','C','C','E','E','E','C','C','C','E']);
for(const x of all){A.equal(x.reviewedCandidateSha256,byId.get(x.id).hash_v02);A.equal(x.notOfficial,true);A.equal(x.complementary,true);A.equal(x.publicavel,true);A.equal(byId.get(x.id).decisao,'elegivel_no_recorte');}
for(const q of questions){A.deepEqual(q.curricularIds,[]);A.equal(q.right,q.gabarito==='CERTO'?0:1);}
A.ok(cards.every(x=>x.code==='ESP-IA-01'));
const reader=json('livros/esp-ia-01.json'),method=json('livros/metodo/esp-ia-01.json');
A.equal(reader.pages.slice(0,16).map(x=>x.text).join(''),read('livros/esp-ia-01/CAPITULO.md'));
A.equal(sha(read('livros/esp-ia-01/CAPITULO.md')),'d7fe76e33ca35ced9ce7e65a66187a2805be94f43b5324b50594b35640f01c63');
A.equal(sha(read('livros/esp-ia-01/GLOSSARIO.md')),'08cbfb9e54fef8c2c5c3a311a60c23e3370b3fe0218f10d82748f5b8aef0df65');
A.equal(method.sections.length,reader.pages.length);
for(const [i,s] of method.sections.entries())A.equal(s.sha256,sha(reader.pages[i].text));
for(const q of questions)A.ok(method.sections.some(s=>s.id===q.sectionId));
const c02=method.activities.find(x=>x.id==='esp-ia-01-c02');
A.equal(c02.prompt,read('livros/esp-ia-01/CASO_AUTONOMO.md'));A.equal(c02.answer,read('livros/esp-ia-01/CASO_C02_SOLUCAO.md'));
A.ok(!reader.pages.some(p=>p.text.includes(c02.answer)));A.deepEqual(method.officialCurricularIds,[]);
A.deepEqual(method.reviewCards.map(c=>c.cardId),cards.map(c=>c.id));
console.log('ESP_IA_001_DATA_OK 16+17; C02 separado; capítulo e glossário íntegros');
module.exports={questions,cards};
