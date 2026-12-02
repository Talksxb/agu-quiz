'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),A=require('node:assert/strict'),preview=require('./acervo002-preview.cjs');
const ROOT=path.resolve(__dirname,'..'),KEY='agu_quiz_revisao_inteligente_v1',copy=x=>JSON.parse(JSON.stringify(x)),read=(r,f)=>fs.readFileSync(path.join(r,f),'utf8');
function boot(root,active=false,initial){
 const data=new Map(initial?[[KEY,JSON.stringify(initial)]]:[]),z={Date,Math,Blob,URL,URLSearchParams,crypto:crypto.webcrypto,console,location:{pathname:'/agu-quiz/',search:''},history:{replaceState(){}},document:{querySelector(){return null},getElementById(){return null},createElement(){return{}}},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))},render(){},setView(v){z.view=v},alert(){}};z.window=z;vm.createContext(z);
 const run=f=>vm.runInContext(read(root,f),z,{filename:f});
 for(const f of ['dados/flashcards-editoriais.js','dados/flashcards-aud03-lote01.js','dados/flashcards-aud02-2015-atualizados-lote01.js','dados/flashcards-aud02-2015-atualizados-lote02.js','dados/flashcards-aud02-2015-atualizados-lote03.js','dados/flashcards-seg001.js','dados/flashcards-trab001.js','dados/flashcards-trab002.js',...(active?['dados/flashcards-acervo002-pen03.js']:[]),'catalogo-disciplinas.js','revisao-inteligente.js'])run(f);
 for(const f of ['adm001','adm002','seg001','trab001','trab002'])run('dados/questoes-autorais-backlog-'+f+'.js');
 if(active)run('dados/questoes-autorais-acervo002-pen03.js');
 for(const f of ['dados/questoes-agu-2023.js','dados/questoes-agu-2015.js','dados/questoes-agu-pf-2023.js','dados/metodo-agu-referencias.js','recursos-curriculares.js'])run(f);
 const html=read(root,'index.html'),start=html.indexOf('const $=s=>');vm.runInContext(html.slice(start,html.indexOf('const STORE=',start)),z);
 return {z,data,questions:JSON.parse(vm.runInContext('JSON.stringify(Q)',z)),html};
}
const projected=preview();
try{
 A.equal(projected.mode,'activated-source');A.equal(projected.root,ROOT);
 const before=boot(projected.baselineRoot),after=boot(ROOT,true),oldCards=copy(before.z.AGUReview.deckList()).flatMap(x=>x.cards),newCards=copy(after.z.AGUReview.deckList()).flatMap(x=>x.cards),oldIds=new Set(oldCards.map(x=>x.id)),all=after.questions;
 A.equal(before.questions.length,60);A.equal(all.length,72);A.deepEqual(all.slice(0,60),before.questions);A.equal(new Set(all.map(x=>x.id)).size,72);
 A.equal(oldCards.length,66);A.equal(newCards.length,74);A.deepEqual(newCards.filter(x=>oldIds.has(x.id)),oldCards,'objetos legados de revisão preservados integralmente');
 const addedQ=all.slice(60),addedC=newCards.filter(x=>!oldIds.has(x.id)),ids=new Set([...addedQ,...addedC].map(x=>x.id));A.equal(ids.size,20);
 const manifest=JSON.parse(read(ROOT,'docs/ACERVO-002/revisao-publica.json'));A.deepEqual([...ids].sort(),manifest.aprovados.map(x=>x.id).sort());
 for(const blocked of manifest.ids_bloqueados_sem_conteudo_ativo){A.ok(!ids.has(blocked));A.ok(!read(ROOT,'dados/questoes-autorais-acervo002-pen03.js').includes(blocked));A.ok(!read(ROOT,'dados/flashcards-acervo002-pen03.js').includes(blocked))}
 for(const q of addedQ){A.deepEqual(q.curricularIds,['PEN-03']);A.equal(q.reviewCode,'PEN-03');A.equal(q.topic,'PEN/Ilicitude e excludentes');A.equal(q.notOfficial,true);A.equal(q.opts[q.right].toUpperCase(),q.gabarito);A.ok(q.why.startsWith(q.gabarito+'.'));A.equal(q.sourceObjectSha256,manifest.aprovados.find(r=>r.id===q.id).sha256_objeto_fonte);A.ok(q.cartoes_relacionados.every(id=>ids.has(id)));A.equal(!!q.redacao_corrigida,q.right===1)}
 for(const c of addedC){A.equal(c.code,'PEN-03');A.equal(c.notOfficial,true);A.equal(c.sourceObjectSha256,manifest.aprovados.find(r=>r.id===c.id).sha256_objeto_fonte);A.ok(c.questoes_relacionadas.every(id=>ids.has(id)));A.equal(after.z.AGUReview.notebookHistoricCard(c.id).topic,null);A.equal(after.z.AGUReview.notebookEligibleCard(c.id).id,c.id)}
 A.equal(after.z.AGUReview.deck().flashcards,74);A.equal(after.z.AGUReview.deckList().length,18);A.equal(after.z.AGUReview.exactDeck('PEN-03').count,8);for(const code of ['PEN','PEN-0','PEN-030','PEN-04'])A.equal(after.z.AGUReview.exactDeck(code),null);
 A.equal(after.z.AGUDisciplines.byCode('PEN').name,'Direito Penal');A.deepEqual(copy(after.z.AGUDisciplines.list()).filter(x=>x.code!=='PEN'),copy(before.z.AGUDisciplines.list()));
 A.equal(after.z.AGUAuthoredQuestions.forCode('PEN-03').length,12);A.equal(after.z.AGUAuthoredQuestions.forCode('PEN-0').length,0);
 const topic=after.z.AGUCurriculum.collect().topics.find(x=>x.id==='PEN-03');A.equal(topic.cards.length,8);A.equal(topic.authored.length,12);A.equal(topic.books.length,0);A.equal(topic.laws.length,0);A.equal(topic.historical.length,1);A.equal(topic.historical[0].n,153);
 A.equal(after.data.size,0,'carregar catálogo não grava aprendizagem');
 before.z.AGUReview.deckStart('CON-02');before.z.AGUReview.reveal();before.z.AGUReview.rate('facil');const prior=JSON.parse(before.data.get(KEY));
 const resumed=boot(projected.root,true,prior);A.equal(resumed.data.get(KEY),JSON.stringify(prior));A.equal(resumed.z.AGUCurriculum.cards(true,'PEN-03'),true);A.equal(resumed.data.get(KEY),JSON.stringify(prior),'seleção voluntária não avalia');A.equal(resumed.z.AGUReview.deckDecide('novo'),true);resumed.z.AGUReview.reveal();resumed.z.AGUReview.rate('lembrei');
 const next=JSON.parse(resumed.data.get(KEY));A.deepEqual(next.attempts.slice(0,prior.attempts.length),prior.attempts);A.deepEqual(next.cards['ri-con-01'],prior.cards['ri-con-01']);A.equal(next.cards['acv001-pen03-f001'].seen,1);A.equal(resumed.z.AGUReview.validateBackupObject({schema:'agu-review-backup-v1',exported:new Date().toISOString(),data:next}).length,next.attempts.length);
 const baseReview=read(projected.baselineRoot,'revisao-inteligente.js'),nextReview=read(ROOT,'revisao-inteligente.js');A.equal(nextReview.slice(nextReview.indexOf('const esc=')).replace('+TRAB002_CARDS.length+ACERVO002_CARDS.length,lotAud03:','+TRAB002_CARDS.length,lotAud03:'),baseReview.slice(baseReview.indexOf('const esc=')),'motor integral após configuração permanece byte a byte; único delta final é o contador de acervo');
 const delta=JSON.parse(read(ROOT,'tests/fixtures/acervo002-delta.json'));for(const[file,d]of Object.entries(delta)){let s=read(ROOT,file);for(const c of [...d.changes].reverse()){A.equal(s.split(c.after).length,2);s=s.replace(c.after,()=>c.before)}A.equal(s,read(projected.baselineRoot,file),'restituição literal '+file)}
 console.log('ACERVO002_NODE_OK: produto ativado na árvore da branch; origem editorial intacta; 12 questões/8 cartões ativos; 4 segregados; 60 questões/66 cartões legados, motor, IDs, Q153, agenda e backup preservados; reversão literal conferida.');
}finally{projected.cleanup()}
