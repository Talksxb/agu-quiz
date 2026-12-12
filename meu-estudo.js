/* WORK 01 — apresentação da continuidade; os motores e seus dados continuam originais. */
(function(root){
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages={norma:'Leitura normativa',caderno:'Caderno AGU',questoes:'Questões verificadas',flashcards:'Flashcards',revisao:'Avaliação e revisão'};
// Atalho temático de interface, não vínculo de respostas nem certificação curricular.
const entries={'ADM/Atos administrativos':'L9784:art11:caput','CON/Funções essenciais à Justiça':'CF88:art131:caput'};
function units(){return (root.AGU_LEGAL_CORPUS?.laws||[]).flatMap(l=>l.articles.flatMap(a=>a.clauses.map(c=>({id:c.id,law:l.title,article:a.label,topic:a.topic,label:c.label}))))}
function context(){return root.AGUHomeContext?.()||{}}
// Ponteiro de navegação local; não guarda tentativas, notas ou respostas.
const lastKey='agu_ultimo_estudo_v1';
const kinds=new Set(['book','law','session','quiz','deck','deckSession']);
const code=/^[A-Za-z0-9][A-Za-z0-9:_-]{0,139}$/;
function validLast(x){
 if(!x||!kinds.has(x.kind)||typeof x.id!=='string'||!code.test(x.id))return false;
 if(x.kind==='book')return typeof x.title==='string'&&x.title.length>0&&x.title.length<=180&&
  (x.section===null||(typeof x.section==='string'&&code.test(x.section)));
 if(x.kind==='quiz')return typeof x.topic==='string'&&x.topic.length<=180;
 if(x.kind==='law')return ['juris','questoes','caderno','flashcards','comentarios','estudo','para_caderno'].includes(x.tab)&&['index','text','related'].includes(x.mobile);
 if(x.kind==='deckSession')return typeof x.startedAt==='string'&&Number.isFinite(Date.parse(x.startedAt));
 return true;
}
function last(){
 try{const x=JSON.parse(root.localStorage.getItem(lastKey)||'null');return validLast(x)?x:null}catch(_){return null}
}
let recordedView='';
function remember(x,demo=context().demo){
 if(demo||!validLast(x))return;
 try{
  const raw=JSON.stringify(x);
  if(root.localStorage.getItem(lastKey)===raw)return;
  root.localStorage.setItem(lastKey,raw);
 }catch(_){/* A navegação continua quando não há armazenamento local. */}
}
function record(view,question,demo){
 if(demo){recordedView='';return}
 let point=null;
 if(view==='quiz'&&question)point={kind:'quiz',id:question.id,topic:question.topic};
 if(view==='legal'&&!notebookFromHome&&root.document?.querySelector('#agu-reader')){
  const s=root.AGULegal?.peek?.(),open=root.AGUStudy?.active?.();
  if(s?.unit&&s.mobile!=='index'&&s.tab!=='para_caderno')point=s.tab==='estudo'&&s.mobile==='related'&&open?.status==='em_andamento'&&open.deviceId===s.unit?
   {kind:'session',id:open.id}:{kind:'law',id:s.unit,tab:s.tab,mobile:s.mobile};
 }
 if(view==='review'){
  const d=root.document,session=root.AGUReview?.deckSession?.();
  if(session?.status==='em_andamento'&&d?.querySelector('.agu-deck-session'))point={kind:'deckSession',id:session.code,startedAt:session.startedAt};
  else{
   const only=d?.querySelectorAll('.agu-deck-grid .agu-deck-code'),deck=only?.length===1?only[0].textContent:null;
   const typed=d?.querySelector('#agu-deck-filter-topic')?.value;
   if(deck&&(typed||d.querySelector('.agu-deck-topic-title')))point={kind:'deck',id:deck};
  }
 }
 const current=point?JSON.stringify(point):'';
 if(current!==recordedView){recordedView=current;if(point)remember(point,demo)}
}
function previous(catalog,sessions,ctx){
 const x=last();
 if(!x)return null;
 const details={minutes:null,reason:'Último ponto aberto neste navegador'};
 if(x.kind==='book')return {...x,...details,title:x.title,activity:'Leitura do livro'};
 if(x.kind==='law'){
  const u=catalog.find(u=>u.id===x.id);
  if(u)return {...x,...details,title:u.law+' · '+u.article,activity:u.label?'Leitura · '+u.label:'Leitura da norma'};
 }
 if(x.kind==='session'){
  const session=sessions.find(s=>s.id===x.id&&s.status==='em_andamento'),u=catalog.find(u=>u.id===session?.deviceId);
  if(u)return {...details,kind:'session',sessionId:session.id,deviceId:u.id,title:u.law+' · '+u.article,discipline:u.topic,activity:stages[session.stage]||'Estudo integrado'};
 }
 if(x.kind==='quiz'&&ctx.hasQuestion?.(x.id,x.topic))return {...route(x.topic,'questoes',details),kind:'quiz',questionId:x.id};
 if(x.kind==='deck'||x.kind==='deckSession'){
  const session=root.AGUReview?.deckSession?.(),deck=root.AGUReview?.deckList?.().find(d=>d.code===x.id);
  const active=x.kind==='deckSession'&&session?.status==='em_andamento'&&session.code===x.id&&session.startedAt===x.startedAt;
  if(active||deck)return {...details,kind:active?'deckSession':'deck',id:x.id,title:deck?.title||'Sessão curta de revisão',discipline:deck?.name,activity:'Flashcards'};
 }
 return null;
}
function next(){
 const ctx=context(),catalog=units();
 if(!ctx.demo){
  const state=root.AGUStudy?.peek?.(),sessions=state?.sessions||[];
  const latest=previous(catalog,sessions,ctx);if(latest)return latest;
  const open=sessions.filter(s=>s.status==='em_andamento'&&catalog.some(u=>u.id===s.deviceId));
  const session=open.find(s=>s.id===state.activeId)||open.slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
  if(session){const unit=catalog.find(u=>u.id===session.deviceId);return {kind:'session',sessionId:session.id,deviceId:session.deviceId,title:unit.law+' · '+unit.article,discipline:unit.topic,activity:stages[session.stage]||'Estudo integrado',reason:'Sessão em andamento · retome a etapa salva',minutes:null}}
  const week=root.AGUPlanner?.current?.();
  const task=week?root.AGUPlanner.next(week):null;
  if(task)return route(task.topic,task.type,{reason:'Próxima tarefa do plano semanal · '+task.date,minutes:task.minutes});
  if((root.AGUReview?.summary?.().due||0)>0)return {kind:'review',title:'Recuperação ativa',activity:'Revisões pendentes',reason:'Agenda original de revisão',minutes:null};
  if(ctx.legacyDue>0)return route(ctx.recommended,'questoes',{reason:'Revisão prioritária do treino autoral',minutes:null});
 }
 return route(ctx.recommended||'ADM/Atos administrativos','aula',{reason:ctx.demo?'Exemplo com dados fictícios':'Sugestão inicial · sem atividade concluída presumida',minutes:null},ctx.demo);
}
function route(topic,type,details,demo=false){
 const ctx=context(),disc=(ctx.disciplines||[]).find(d=>d[0]===String(topic).split('/')[0]);
 const base={title:String(topic).split('/').slice(1).join('/')||topic,discipline:disc?.[1]||String(topic).split('/')[0],topic,...details};
 if(demo)return {...base,kind:'quiz',activity:'Treino autoral de demonstração'};
 if(type==='revisao')return {...base,kind:'review',activity:'Recuperação ativa · acervo disponível',reason:details.reason+' · seleção de cartões pelo motor de revisão'};
 const entry=entries[topic],unit=units().find(u=>u.id===entry);
 if(type==='aula'&&unit)return {...base,kind:'lesson',deviceId:unit.id,activity:'Leitura e estudo integrado · '+unit.law+' · '+unit.article};
 if(ctx.practiceTopics?.includes(topic))return {...base,kind:'quiz',activity:'Treino autoral disponível',reason:details.reason+(type==='aula'?' · aula dialogada ainda não integrada':'')};
 return {...base,kind:'planner',activity:'Consultar roteiro no Plano',reason:details.reason+' · material deste tópico ainda não integrado'};
}
function focusTitle(){const title=root.document?.querySelector('#main h1');if(title){title.tabIndex=-1;title.focus({preventScroll:false})}}
// LEG-12: a Home consulta a categoria existente; não mantém lista ou contador próprios.
const readerKey='agu_leitor_juridico_s13_v1';
let notebookFromHome=false,notebookWarning='';
function notebookPending(){
 try{
  const raw=root.localStorage?.getItem(readerKey);
  if(raw===null)return 0;
  if(typeof raw!=='string')return null;
  const saved=JSON.parse(raw);
  if(!root.AGUBackup20?.validateRecord?.(readerKey,saved))return null;
  return (saved.forNotebook||[]).filter(x=>x.status==='pendente').length;
 }catch(_){return null}
}
function openNotebook(){
 if(context().demo||typeof root.setView!=='function'||!root.AGULegal?.tab)return false;
 const pending=notebookPending();
 notebookFromHome=true;notebookWarning=pending===null?'O armazenamento local está indisponível ou precisa de conferência. Nenhuma marcação foi alterada; preserve seu backup.':'';
 root.setView('legal');
 if(pending!==null){
  try{root.AGULegal.tab('para_caderno')}
  catch(_){notebookWarning='Não foi possível gravar a posição do leitor. As marcações anteriores foram preservadas.';root.render?.()}
 }
 const target=root.document?.querySelector(pending===null?'#agu-home-notebook-warning':'#agu-caderno-list');
 if(target){target.tabIndex=-1;target.focus({preventScroll:false})}
 return true;
}
function notebookReturnPanel(){
 if(!notebookFromHome)return '';
 return '<section class="agu-notice" aria-label="Retorno à Home"><button id="agu-home-notebook-return" type="button" class="secondary" onclick="AGUHome.returnFromNotebook()">Voltar ao meu estudo de hoje</button>'+
 (notebookWarning?'<p id="agu-home-notebook-warning" role="alert" tabindex="-1">'+esc(notebookWarning)+'</p>':'')+'</section>';
}
function returnFromNotebook(){
 notebookFromHome=false;notebookWarning='';root.setView?.('dashboard');
 const origin=root.document?.querySelector('#agu-home-notebook-open');
 const details=origin?.closest?.('details');if(details)details.open=true;
 origin?.focus({preventScroll:false});
}
function continueStudy(){
 const item=next();
 try{
  if(item.kind==='session'||item.kind==='lesson'){
   if(item.kind==='session'?!root.AGUStudy?.resume(item.sessionId):!root.AGUStudy?.start(item.deviceId))throw Error('Sessão indisponível. Abra a Biblioteca para consultar o material.');
   root.setView('legal');root.AGULegal.unit(item.deviceId);root.AGULegal.tab('estudo');
  }else if(item.kind==='book'){
   const query=new URLSearchParams({livro:item.id});
   if(item.section)query.set('secao',item.section);
   root.location.assign('livros-agu.html?'+query);
   return;
  }else if(item.kind==='law'){
   const legal=root.AGULegal;
   root.setView('legal');
   if(legal.peek().unit!==item.id)legal.unit(item.id);
   if(legal.peek().tab!==item.tab)legal.tab(item.tab);
   if(legal.peek().mobile!==item.mobile)legal.mobile(item.mobile);
   const unit=item.mobile==='text'?root.document?.querySelector('#agu-reader .agu-unit.selected'):null;
   if(unit){unit.focus({preventScroll:true});unit.scrollIntoView({block:'nearest'});return;}
  }else if(item.kind==='deckSession'){
   root.setView('review');if(!root.AGUReview.deckResume(true))throw Error('A sessão de cartões já não está disponível.');
   return;
  }else if(item.kind==='deck'){
   root.location.assign('./?'+new URLSearchParams({abrir:'baralhos',tema:item.id}));
   return;
  }else if(item.kind==='review'){root.setView('review');root.AGUReview.go('auto')}
  else if(item.kind==='quiz')root.startQuiz(item.topic,item.questionId);
  else root.setView('planner');
  focusTitle();
 }catch(e){root.alert('Não foi possível continuar: '+e.message+' Preserve seu histórico e consulte Dados e backup.');}
}
function panel({study=false,detailsContent=''}={}){
 notebookFromHome=false;notebookWarning='';
 const item=next(),ctx=context(),review=ctx.demo?{}:root.AGUReview?.summary?.()||{};
 const attempts=ctx.demo?[]:root.AGUReview?.attemptsInfo?.()||[];
 const notes=ctx.demo?[]:root.AGUCaderno?.peek?.().records||[];
 const time=Number(ctx.weekMinutes)||0;
 const minutes=Number.isInteger(item.minutes)?' · '+item.minutes+' min previstos':'';
 const pending=ctx.demo?null:notebookPending();
 const notebookInfo=ctx.demo?'Contagem não exibida na simulação.':pending===null?'Contagem indisponível; preserve os dados locais.':pending===0?'Nenhuma marcação pendente.':pending+' marcaç'+(pending===1?'ão pendente.':'ões pendentes.');
 const kicker=ctx.demo?'MISSÃO SIMULADA':item.kind==='session'||item.reason==='Último ponto aberto neste navegador'?'RETOME DE ONDE PAROU':item.reason.startsWith('Sugestão inicial')?'SUGESTÃO PARA COMEÇAR':'PRÓXIMA ATIVIDADE';
 const quick=study?'':'<div class="btnrow today-links" role="group" aria-label="Atalhos de estudo"><button type="button" class="secondary" onclick="setView(\'quiz\')">Praticar</button><button type="button" class="secondary" onclick="setView(\'review\')">Flashcards e revisões</button></div>';
 return '<section class="daily-mission" aria-labelledby="today-title"><div><span class="muted">'+kicker+'</span><h2 id="today-title">'+esc(item.title)+'</h2>'+
 (item.discipline?'<p class="today-discipline">'+esc(item.discipline)+'</p>':'')+'<p>'+esc(item.activity+minutes)+'</p></div>'+
 '<button id="continue-study" class="primary" onclick="AGUHome.continueStudy()">Continuar estudando</button></section>'+quick+
 '<details class="hub-details today-tools" id="agu-home-tools"><summary>Plano, caderno e progresso</summary><p class="small muted today-detail">'+esc(item.reason)+'</p>'+
 '<div class="btnrow today-links"><button type="button" class="secondary" onclick="setView(\'legal\')">'+(ctx.readerSaved&&!ctx.demo?'Retomar ponto salvo no leitor':'Consultar fontes jurídicas')+'</button><button type="button" class="secondary" onclick="setView(\'planner\')">Ver meu plano</button><button id="agu-home-notebook-open" type="button" class="secondary" onclick="AGUHome.openNotebook()"'+(ctx.demo?' disabled':'')+'>Para meu caderno</button></div><p class="small muted" id="agu-home-notebook-count" role="status">'+esc(notebookInfo)+'</p>'+
 '<div class="today-summary" role="region" aria-label="Atividade registrada neste navegador"><p><b>'+Number(review.due||0)+'</b> revisões pendentes no motor de revisão</p><p><b>'+Number(ctx.legacyDue||0)+'</b> revisões do treino autoral</p><p><b>'+time+'</b> min confirmados nesta semana</p></div>'+
 '<p class="small muted">'+(ctx.demo?'Simulação isolada do histórico real.':attempts.length+' avaliações no motor de revisão · '+notes.length+' notas contextuais. Atividade registrada não equivale a domínio ou certificação jurídica.')+'</p>'+detailsContent+'</details>';
}
root.AGUHome={panel,next,continueStudy,remember,record,notebookPending,openNotebook,notebookReturnPanel,returnFromNotebook};
})(window);
