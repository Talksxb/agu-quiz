'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path'),api=require('../recursos-curriculares.js'),ROOT=path.resolve(__dirname,'..');
const env={};env.window=env;vm.createContext(env);for(const f of ['dados/metodo-agu-referencias.js','dados/legislacao-s13.js','dados/questoes-agu-2023.js','dados/questoes-agu-2015.js','dados/questoes-agu-pf-2023.js','dados/questoes-vigentes-gov003.js'])vm.runInContext(require('./aud02-135-legado.cjs')(fs.readFileSync(path.join(ROOT,f),'utf8'),f),env);env.AGUVigenteContract=require('../questoes-vigentes.js');
const result=api.collect(env);assert.equal(result.localMatrix,false);assert.equal(result.matrixCount,0);assert.equal(new Set(result.topics.map(x=>x.id)).size,result.topics.length);
assert.deepEqual(result.topics.filter(x=>x.books.length).map(x=>x.id),['ADM-53','ADM-54','ADM-64b','AMB-03','AMB-06','AMB-08','AMB-11','CON-01','CON-02','CON-03','CON-04','CON-05','CON-06','CON-07','CON-08','CON-09','CON-18','CON-19','CON-20','CON-21','CON-22','CON-23','CON-24','CON-25']);assert.equal(result.topics.reduce((n,t)=>n+t.official.length,0),7);assert.equal(result.topics.reduce((n,t)=>n+t.historical.length,0),397);
const cfg=JSON.parse(fs.readFileSync(path.join(ROOT,'livros/editorial/catalogo.json')));assert.equal(cfg.chapters.length,8);assert.equal(cfg.chapters[7],'livros/editorial/con-v1.json');assert.deepEqual(cfg.chapters.slice(0,5),['livros/editorial/lgpd-adm64b.json','livros/editorial/adm-53.json','livros/editorial/adm-54.json','livros/editorial/amb-03.json','livros/editorial/amb-11.json']);assert.equal(cfg.chapters[5],'livros/editorial/amb-06.json');assert.equal(cfg.chapters[6],'livros/editorial/amb-08.json');assert.equal(result.topics.find(t=>t.id==='AMB-06').books[0].id,'amb-06');for(const f of cfg.chapters)assert.equal(JSON.parse(fs.readFileSync(path.join(ROOT,f))).approval.status,'aprovado');
const e={AGUReview:{searchCards:()=>[{code:'ADM-06',id:'one',front:'um'},{code:'ADM-60',id:'two',front:'outro'},{code:'<script>',id:'bad'}]}};const exact=api.collect(e);assert.deepEqual(exact.topics.map(x=>[x.id,x.cards.length]),[['ADM-06',1],['ADM-60',1]]);
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),src=html.slice(html.indexOf('function validateMatrix(m){'),html.indexOf('// Sprint 22:')),z={};vm.createContext(z);vm.runInContext(src,z);
const disciplines=Array.from({length:14},(_,i)=>({codigo:i===0?'ADM':'T'+String.fromCharCode(65+i),nome:'Fixture sintética '+i,quantidade_posicoes:i<6?30:29}));
const fixture={disciplinas:disciplines,itens:disciplines.flatMap(d=>Array.from({length:d.quantidade_posicoes},(_,i)=>({id:d.codigo+'-'+String(i+1).padStart(2,'0'),disciplina_codigo:d.codigo,titulo_operacional:'Teste sintético'})))};
for(const id of ['ADM-18a','ADM-18b','ADM-64a','ADM-64b']){fixture.itens[0].id=id;assert.equal(z.validateMatrix(fixture),true)}
env.AGUValidateMatrix=z.validateMatrix;vm.runInContext(fs.readFileSync(path.join(ROOT,'backup-local-s20.js'),'utf8'),env);assert.equal(env.AGUBackup20.validateRecord('agu_quiz_curriculo_repo_v1',fixture),true);for(const id of ['ADM-18a','ADM-18b','ADM-64a','ADM-64b'])assert.equal(env.AGUBackup20.validateRecord('agu_quiz_mapeamento_questoes_v1',{'questao-sintetica':id}),true);assert.equal(env.AGUBackup20.validateRecord('agu_quiz_mapeamento_questoes_v1',{'questao-sintetica':'ADM-64<script>'}),false);
fixture.itens[0].id='ADM-64<script>';assert.throws(()=>z.validateMatrix(fixture));fixture.itens[0].id=fixture.itens[1].id;assert.throws(()=>z.validateMatrix(fixture));
// PUB-LIVROS AMB-06: prova diferencial cumulativa, sem alterar o snapshot AUD-UX-004.
// Exige os bytes exatos da nova referência e reconstrói os bytes AUD-UX-004 removendo somente o capítulo acrescentado.
for(const file of Object.keys(require('./fixtures/aud-ux-004-delta.json'))){
 const s=fs.readFileSync(path.join(ROOT,file),'utf8');
 if(file==='dados/metodo-agu-referencias.js'){
  const crypto=require('node:crypto'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
  const prefix='/* Gerado dos índices publicados; não contém dados do estudante. */\nwindow.AGU_METHOD_BOOK_REFERENCES = ';
  assert.ok(s.startsWith(prefix),'Prefixo da referência mantido');
  const restoredCon=require('./fecha010-con-referencias-legado.cjs')(s);assert.throws(()=>require('./fecha010-con-referencias-legado.cjs')(s+'\n'));const expanded=JSON.parse(restoredCon.slice(prefix.length).replace(/;\s*$/,''));
  assert.equal(Object.keys(expanded.chapters).length,7);assert.deepEqual(expanded.chapters['amb-08'].curricularIds,['AMB-08']);
  delete expanded.chapters['amb-08'];
  const prior=prefix+JSON.stringify(expanded,null,2)+';\n';
  assert.equal(sha(prior),'d01ba217bc465335829735ba60b00d0d209ebcd2397a1fa9c36c69e094e700aa','Hash da entrada AMB-06 fora da edição revista');
  const suffix=/,\n    "amb-06": \{[\s\S]*?\n    \}\n  \}\n\};\n$/;
  assert.match(prior,suffix,'Acréscimo do AMB-06 deve ser o bloco final único');
  const restored=prior.replace(suffix,'\n  }\n};\n');
  assert.equal(sha(restored),require('./fixtures/aud-ux-004-delta.json')[file].after,'Diferença excedeu o bloco aprovado AMB-06');
  require('./aud-ux-004-legado.cjs')(restored,file);
  assert.throws(()=>{const wrong=prior+'\n';assert.equal(sha(wrong),'d01ba217bc465335829735ba60b00d0d209ebcd2397a1fa9c36c69e094e700aa')});
 }else{
  require('./aud-ux-004-legado.cjs')(s,file);
  assert.throws(()=>require('./aud-ux-004-legado.cjs')(s+'\n',file));
 }
}
console.log('AUD_UX_004_NODE_OK: IDs exatos, oito livros aprovados, sete vigentes, 397 vínculos referenciais, sufixos e validação sem matriz privada no pacote');


// PED-INT-001: catálogos correntes, sem alterar fixtures históricas.
{
 const live={};live.window=live;vm.createContext(live);
 for(const f of ['dados/questoes-agu-2015.js','dados/questoes-agu-2023.js','dados/questoes-agu-pf-2023.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),live);
 const catalog=api.collect(live),s=api.incidenceSummary(catalog.topics,catalog.incidence);
 assert.deepEqual(s[2015],{available:true,denominator:200,confirmed:161,partial:39,annulled:8,confirmedNotAnnulled:156});
 assert.deepEqual([s[2023].available,s[2023].confirmed,s[2023].partial,s[2023].annulled],[true,80,20,7]);
 assert.equal(catalog.topics.filter(t=>t.historical.some(x=>x.year===2015||x.year===2023)).length,180);
 assert.equal(catalog.topics.flatMap(t=>t.historical).filter(r=>r.year==='pf2023').length,97);
 assert.ok(catalog.topics.flatMap(t=>t.historical).every(r=>Object.keys(r).sort().join(',')==='annulled,n,year'),'contrato de registros históricos preservado');
 const t=catalog.topics.find(t=>t.id==='ELE-03');
 assert.deepEqual(t.historical.filter(x=>x.year===2023).map(x=>x.n),[96,98,100]);
 const altered={...live,AGUQuestionCatalog2015:live.AGUQuestionCatalog2015.map((row,i)=>i===0?{...row,code:'AGU-02'}:row)};
 assert.equal(api.collect(altered).incidence[2015],false);
 assert.equal(api.incidenceSummary(api.collect(altered).topics,api.collect(altered).incidence)[2015].confirmed,0);
 live.AGUPlannerContext=()=>({answers:[
  {origin:'oficial_cebraspe_2023',originalQuestionNumber:96,correct:false,confidence:'high'},
  {origin:'oficial_cebraspe_2023',originalQuestionNumber:96,correct:false,confidence:'high'},
  {origin:'oficial_cebraspe_pf2023',originalQuestionNumber:96,correct:false,confidence:'high'},
  {origin:'inédita',curricular_id:'ELE-03',question:'q',correct:true,confidence:'low'}
 ]});
 live.AGUReview={availableForTopic:code=>[{code,due:'2026-12-07'},{code,due:'2026-12-09'},{code:'ELE-02',due:'2026-12-07'}]};
 assert.deepEqual(api.localSignals(t,live,new Date(2026,11,8)),{due:1,currentErrors:0,historicalErrors:1,highErrors:1,lowCorrect:1,repeated:1});
 live.AGUReview={availableForTopic:()=>[]};
 assert.equal(api.suggestedTopic(catalog.topics.filter(t=>t.id.startsWith('ELE-')),live,catalog.incidence).id,'ELE-03');
}
console.log('PED_INT_001_NODE_OK: 300 AU, 180 IDs, PF segregado, classificação por versão, sinais locais');

// PED-INT-001: o teste ativo mantém os bytes correntes e a restituição histórica exata.
{
 const f='recursos-curriculares.js',s=require('./cf88-integral-historico.cjs')(fs.readFileSync(path.join(ROOT,f),'utf8'),f);
 const d=require('./fixtures/ped-int-001-projection.json')[f],sha=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
 assert.equal(sha(s),d.after);
 let previous=s;
 for(const c of [...d.changes].reverse()){assert.equal(previous.split(c.after).length,2);previous=previous.replace(c.after,()=>c.before);}
 assert.equal(sha(previous),d.before);
 const restore=require('./enap-tgpfh-cards-historico.cjs');
 assert.equal(restore(s,f),restore(previous,f));
 assert.throws(()=>restore(s+'\n',f));
}
