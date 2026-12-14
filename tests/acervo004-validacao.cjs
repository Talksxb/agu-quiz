'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),project=require('./acervo004-legado.cjs');
const J=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sorted=o=>Array.isArray(o)?o.map(sorted):o!==null&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sorted(o[k])])):o;
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(sorted(o))).digest('hex');
const r=J('docs/ACERVO-004/revisao-publica.json'),m=new Map(r.itens.map(x=>[x.id,x]));
const w={AGU_AUTHORED_BACKLOG:[]};w.window=w;vm.createContext(w);
for(const f of ['flashcards','questoes-autorais'])vm.runInContext(fs.readFileSync('dados/'+f+'-acervo004-pen05.js','utf8'),w);
const [C,Q]=JSON.parse(JSON.stringify([w.AGU_ACERVO004_CARDS,w.AGU_AUTHORED_BACKLOG]));
A.equal(m.size,17);A.equal(C.length,7);A.equal(Q.length,10);A.equal(new Set([...C,...Q].map(x=>x.id)).size,17);
A.deepEqual(Q.map(q=>q.right),[0,1,1,0,1,0,0,1,0,1]);
A.deepEqual([...m.values()].filter(x=>x.versao_fonte===2).map(x=>x.id).sort(),['acv004-pen05-f006','acv004-pen05-q005']);
A.equal(r.provas_sha256['PEN-05-PARECER-INDEPENDENTE.md'],'9d1fac4279b75bf6b59258f235e5fea21d6b5bd3ae00366f9337af800c7cc652');
for(const o of [...C,...Q]){
 const a=m.get(o.id);A.equal(a.decisao,'elegivel');A.equal(o.sourceObjectSha256,a.sha256_objeto);A.equal(o.version,a.versao_fonte);A.equal(o.notOfficial,true);A.equal(o.publicavel,true);A.equal(o.status,'elegivel_para_preparacao');
 const raw=JSON.parse(JSON.stringify(o));delete raw.sourceObjectSha256;delete raw.reviewRecord;
 raw.status='candidato_revisao_independente_pendente';raw.publicavel=false;
 if(o.kind==='flashcard'){delete raw.reviewedAt;delete raw.validation;A.equal(o.code,'PEN-05');for(const id of o.questoes_relacionadas)A.ok(Q.find(q=>q.id===id&&q.cartoes_relacionados.includes(o.id)));}
 else{raw.source.status='checagem do autor; revisão independente pendente';A.deepEqual(o.curricularIds,['PEN-05']);A.equal(o.topic,'PEN/Concurso de pessoas');A.ok(o.stem.includes(o.trecho_determinante));A.ok(o.why.startsWith(o.gabarito+'.'));A.equal(!!o.redacao_corrigida,o.right===1);}
 A.equal(hash(raw),a.sha256_objeto,'conteúdo revisado '+o.id);
}
A.match(Q[4].stem,/não chegou sequer à tentativa nem foi consumado/);A.match(C[5].front,/não chegou sequer à tentativa nem se consumou/);
A.equal(new Set([...Q,...C].flatMap(o=>o.ucj_ids)).size,5);
for(const f of ['index.html','revisao-inteligente.js']){
 const live=fs.readFileSync(f,'utf8'),actual=require('./pc16-legado.cjs').ifActive(f,live),prev=project(f,actual);
 A.notEqual(actual,prev);A.equal(project.history(f,prev),prev);
 const amb=require('./amb-piloto-001-legado.cjs');
 A.equal(amb.history(f,actual),amb.history(f,prev),'os consumidores legados diretos autenticam PEN-05 antes de AMB');
 A.throws(()=>amb.history(f,actual+'\n'),/produto exato/);
 A.equal(amb.history(f,live),amb.history(f,prev),'PC-16 e PEN-05 autenticados antes de AMB');
 const focus=require('./leitor-foco-historico.cjs');
 const preAa02=require('./leitor-aa02-historico.cjs')(live,f);
 if(preAa02!==live)A.throws(()=>amb.history(f,live+'\n'),/LEITOR-AA02: entrada exata/);
 const prePc04=require('./aut240-pc04-historico.cjs')(preAa02,f);
 if(prePc04!==preAa02)A.throws(()=>amb.history(f,preAa02+'\n'),/AUT240-PC04: entrada exata/);
 const beforeDf4=require('./tjdft-df004-historico.cjs')(prePc04,f);
 if(beforeDf4!==prePc04)A.throws(()=>amb.history(f,prePc04+'\n'),/DF004: entrada exata/);
 const beforeLei=require('./lei13303-historico.cjs')(beforeDf4,f);
 if(beforeLei!==beforeDf4)A.throws(()=>amb.history(f,beforeDf4+'\n'),/LEI-13303: entrada exata/);
 const beforeDf2=require('./tjdft-df002-historico.cjs')(beforeLei,f);
 if(beforeDf2!==beforeLei)A.throws(()=>amb.history(f,beforeLei+'\n'),/DF002: entrada exata/);
 const beforeUpdate=require('./atual-leg-1210-historico.cjs')(beforeDf2,f);
 if(beforeUpdate!==beforeDf2)A.throws(()=>amb.history(f,beforeDf2+'\n'),/antes da projeção Atual-Leg 10\/12/);
 const beforeResume=require('./retomar01-historico.cjs')(beforeUpdate,f);
 if(beforeResume!==beforeUpdate)A.throws(()=>amb.history(f,beforeUpdate+'\n'),/Retomar01: entrada exata/);
 const beforeLabels=require('./flash-materias-historico.cjs')(beforeResume,f);
 if(beforeLabels!==beforeResume)A.throws(()=>amb.history(f,beforeResume+'\n'),/Flashcards por matéria: entrada exata/);
 const afterPayment=require('./civ-pag03-historico.cjs')(beforeLabels,f);
 if(afterPayment!==beforeLabels)A.throws(()=>amb.history(f,beforeLabels+'\n'),/entrada exata CIV-PAG-001/);
 const afterCf=require('./cf88-integral-historico.cjs')(afterPayment,f);
 if(afterCf!==afterPayment)A.throws(()=>amb.history(f,afterPayment+'\n'),/CF88 integral: entrada exata/);
 const afterPilot=require('./ux-correcao02-historico.cjs')(afterCf,f);
 const beforePilot=require('./ux-correcao01-historico.cjs')(afterPilot,f);
 const beforeAdm03=require('./aut240-adm03-historico.cjs')(beforePilot,f);
 if(afterPilot!==afterCf)A.throws(()=>amb.history(f,afterCf+'\n'),/entrada exata UX-CORRECAO-02/);
 if(beforePilot!==afterPilot)A.throws(()=>amb.history(f,afterPilot+'\n'),/entrada exata UX-CORRECAO-01/);
 if(beforeAdm03!==beforePilot)A.throws(()=>amb.history(f,beforePilot+'\n'),/entrada exata AUT240-ADM03/);
 const preDf001=require('./tjdft-df001-historico.cjs')(beforeAdm03,f);
 if(preDf001!==beforeAdm03)A.throws(()=>amb.history(f,beforeAdm03+'\n'),/entrada exata TJDFT-DF001/);
 const preTheme=require('./ux-tema-001-historico.cjs')(preDf001,f);
 if(preTheme!==preDf001)A.throws(()=>amb.history(f,preDf001+'\n'),/entrada exata UX-TEMA-001/);
 const preCiv=require('./civ-leitura01-historico.cjs')(preTheme,f);
 if(preCiv!==preTheme)A.throws(()=>amb.history(f,preTheme+'\n'),/entrada exata CIV-LEITURA-01/);
 const atJornada=require('./jornada01-historico.cjs')(preCiv,f);
 if(atJornada!==preCiv)A.throws(()=>amb.history(f,preCiv+'\n'),/entrada exata Jornada01/);
 const atAut=require('./enap-tgpfh-cards-historico.cjs').restoreEspIa01a(atJornada,f);
 if(atAut!==atJornada)A.throws(()=>amb.history(f,atJornada+'\n'),/produto exato/);
 const atPractice=require('./aut240-lote02-historico.cjs')(atAut,f);
 if(atPractice!==atAut)A.throws(()=>amb.history(f,atAut+'\n'),/edição AUT240/);
 const prePractice=require('./praticar-agu-historico.cjs')(atPractice,f);
 if(prePractice!==atPractice)A.throws(()=>amb.history(f,atPractice+'\n'),/Praticar/);
 if(focus(prePractice,f)!==prePractice)A.throws(()=>amb.history(f,prePractice+'\n'),/Leitor Foco/);
 else A.throws(()=>amb.history(f,prePractice+'\n'),/produto exato/);

 A.throws(()=>project.history(f,actual+'\n'),/produto exato/);
 A.throws(()=>project.history(f,prev+'\n'),/produto exato/);
}
console.log('ACERVO004_NODE_OK: 17 SHA revisados, coorte 15 v1/2 v2, 5 UCJs, projeção literal, nenhum histórico alterado.');
