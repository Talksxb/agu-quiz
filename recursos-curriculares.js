/* AUD-UX-004: índice de recursos públicos; matriz privada somente na memória local. */
(function(root){
'use strict';
const valid=id=>typeof id==='string'&&/^[A-Z]+(?:-[A-Z]+)*-\d{2,3}[a-z]?$/.test(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function collect(env=root,matrix=null){
 const topics=new Map(),get=(id,title='')=>{if(!valid(id))return null;if(!topics.has(id))topics.set(id,{id,title,cards:[],books:[],laws:[],official:[],historical:[],authored:[]});const t=topics.get(id);if(title&&!t.title)t.title=title;return t};
 for(const d of env.AGUReview?.deckList?.()||[])get(d.code,d.title);
 for(const c of env.AGUReview?.searchCards?.()||[])get(c.code)?.cards.push({id:c.id,front:c.front});
 for(const [id,b]of Object.entries(env.AGU_METHOD_BOOK_REFERENCES?.chapters||{}))for(const code of b.curricularIds||[])get(code,b.title)?.books.push({id,title:b.title,edition:b.edition});
 for(const law of env.AGU_LEGAL_CORPUS?.laws||[])for(const a of law.articles||[])if(a.clauses?.[0]?.id)get(a.topic)?.laws.push({lawId:law.id,unit:a.clauses[0].id,label:law.title+' · '+a.label});
 for(const [code,refs]of Object.entries(env.AGU_CON_V1_LEGAL?.references||{})){const t=get(code);if(t)t.conSources=refs;}
 const contract=env.AGUVigenteContract;
 for(const q of env.AGUCurrentQuestions?.items||[])if(contract?.eligible(q))get(q.code)?.official.push({id:q.id,n:q.n});
 for(const [key,rows]of Object.entries({2023:env.AGUQuestionCatalog,2015:env.AGUQuestionCatalog2015,pf2023:env.AGUQuestionCatalogPF2023}))for(const q of rows||[])get(q.code)?.historical.push({year:key==='pf2023'?key:Number(key),n:q.n,annulled:q.key==='X'});
 for(const q of env.AGU_AUTHORED_BACKLOG||[])for(const code of q.curricularIds||[])get(code)?.authored.push({id:q.id,title:q.title});
 let local=false;try{local=!!matrix&&env.AGUValidateMatrix?.(matrix)===true}catch(_){}
 if(local)for(const x of matrix.itens){const t=get(x.id);if(t)t.title=x.titulo_operacional}
 return {localMatrix:local,matrixCount:local?matrix.itens.length:0,topics:[...topics.values()].sort((a,b)=>a.id.localeCompare(b.id,'pt-BR'))};
}
let selected='',discipline='todas',last=null;
const prefix=id=>id.replace(/-\d+[a-z]?$/,'');
function panel(matrix){
 last=collect(root,matrix);const ds=[...new Set(last.topics.map(t=>prefix(t.id)))];if(!ds.includes(discipline))discipline='todas';
 const list=last.topics.filter(t=>discipline==='todas'||prefix(t.id)===discipline);if(!list.some(t=>t.id===selected))selected=(list.find(x=>x.cards.length||x.books.length||x.laws.length||x.official.length||x.authored.length)||list[0])?.id||'';const t=list.find(t=>t.id===selected);
 const items=(xs,f)=>xs.length?'<ul>'+xs.map(x=>'<li>'+f(x)+'</li>').join('')+'</ul>':'<p class="small muted">Sem recurso relacionado neste acervo.</p>';
 return '<section class="card" aria-labelledby="agu-curricular-heading"><h2 id="agu-curricular-heading">Recursos por ID curricular</h2><p>Escolha o assunto para abrir seus recursos. Disponibilidade não significa estudo ou domínio.</p><p class="small muted">'+(last.localMatrix?'Matriz importada localmente: '+last.matrixCount+' IDs.':'Sem matriz importada: exibimos somente IDs presentes nos recursos públicos. Os 412 IDs podem ser consultados pela importação local validada.')+'</p>'+
 '<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px"><label style="min-width:0" for="agu-curricular-discipline">Disciplina<select style="min-width:0;max-width:100%;width:100%" id="agu-curricular-discipline" onchange="AGUCurriculum.discipline(this.value)"><option value="todas">Todas</option>'+ds.map(x=>'<option value="'+esc(x)+'" '+(discipline===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><label style="min-width:0" for="agu-curricular-topic">Assunto curricular<select style="min-width:0;max-width:100%;width:100%" id="agu-curricular-topic" onchange="AGUCurriculum.select(this.value)">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(selected===x.id?'selected':'')+'>'+esc(x.id)+(x.title?' · '+esc(x.title):'')+'</option>').join('')+'</select></label></div>'+
 (t?'<article id="agu-curricular-resources"><h3>'+esc(t.id)+(t.title?' · '+esc(t.title):'')+'</h3><p class="small muted">Identidade por código exato. Vínculos históricos de prova são referenciais, não homologação jurídica.</p><h4>Flashcards · '+t.cards.length+'</h4>'+(t.cards.length?'<button type="button" class="primary" onclick="AGUCurriculum.cards(event.detail===0)">Estudar cartões de '+esc(t.id)+'</button>':'<p class="small muted">Sem flashcards neste assunto.</p>')+
 '<h4>Capítulos publicados · '+t.books.length+'</h4>'+items(t.books,b=>'<a href="livros-agu.html?livro='+encodeURIComponent(b.id)+'">'+esc(b.title)+' · edição '+esc(b.edition)+'</a>')+
 '<h4>Legislação relacionada · '+t.laws.length+'</h4>'+items(t.laws,l=>'<a href="index.html?abrir=lei&amp;norma='+encodeURIComponent(l.lawId)+'&amp;dispositivo='+encodeURIComponent(l.unit)+'">'+esc(l.label)+'</a>')+
 (t.conSources?.length?'<h4>Fontes constitucionais do Livro I</h4><p class="small muted">Seleção pontual, não certificação integral. Exemplos normativos não substituem teoria; os vínculos complementares preservam o tópico primário do Caderno.</p>'+items(t.conSources,r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.locator)+' (fonte oficial)</a><p class="small muted">'+esc(r.relation)+'</p>'+(r.unit&&r.primaryCode!==t.id?'<a href="index.html?abrir=lei&amp;norma=CF88&amp;dispositivo='+encodeURIComponent(r.unit)+'">Ler dispositivo · sessão primária '+esc(r.primaryCode)+'</a>':'')): '')+
 '<h4>Questões autorais · '+t.authored.length+'</h4>'+items(t.authored,q=>'<button type="button" class="secondary" onclick="AGUAuthoredQuestions.open(\''+esc(q.id)+'\',event.detail===0)">'+esc(q.title)+'</button>')+
 '<h4>Questões do lote vigente · '+t.official.length+'</h4>'+items(t.official,q=>'<a href="questoes-vigentes.html?questao='+encodeURIComponent(q.id)+'">Questão '+q.n+' · '+esc(q.id)+'</a>')+
 '<details><summary>Referências históricas · '+t.historical.length+'</summary><p class="small muted">Exigem o PDF original na sessão. Anuladas são consultivas, sem pontuação. Gabaritos históricos são preservados.</p>'+items(t.historical,q=>'<button class="secondary" type="button" onclick="AGUCurriculum.historical(\''+q.year+'\','+q.n+',event.detail===0)">'+(q.year==='pf2023'?'Procurador Federal 2023':'Advogado da União '+q.year)+' · Q'+q.n+(q.annulled?' · anulada':'')+'</button>')+'</details></article>':'<p>Nenhum recurso disponível.</p>')+'</section>';
}
function focus(id){root.document?.getElementById(id)?.focus?.()}
function select(id){if(!last?.topics.some(t=>t.id===id))return false;selected=id;root.render?.();focus('agu-curricular-topic');return true}
function filter(value){discipline=value;selected='';root.render?.();focus('agu-curricular-discipline')}
function cards(keyboard=false,code=selected){
 // O comentário de uma questão pode abrir o mesmo fluxo por ID exato, sem depender do filtro visível.
 const t=(code===selected?last:collect(root))?.topics.find(t=>t.id===code);if(!t?.cards.length||!root.AGUReview?.exactDeck(t.id))return false;
 root.AGUReview.deckPause(false);root.AGUReview.deckClearFilters(false);root.setView('review');return root.AGUReview.deckStart(t.id,keyboard);
}
function historical(year,n,keyboard=false){
 const t=last?.topics.find(t=>t.id===selected),y=year==='pf2023'?year:Number(year);if(!t?.historical.some(q=>q.year===y&&q.n===n))return false;
 root.setView('officialExam');root.AGUQuestionBank.year(y);if(root.document?.getElementById('aq-year')?.value!==String(y))return false;root.AGUQuestionBank.choose(n);if(keyboard)focus('aq-title');return true;
}
const api={collect,valid,panel,select,discipline:filter,cards,historical};
if(typeof module==='object'&&module.exports){module.exports=api;return}root.AGUCurriculum=api;
})(typeof window==='undefined'?globalThis:window);


/* Piloto PC-16 — composição da Biblioteca existente; sem banco ou motor de treino novo. */
(function(root){
'use strict';
if(typeof window==='undefined'||!root.document)return;
const CODE='PC-16',TITLE='Tutela provisória e Fazenda Pública',VIEW='themePC16';
const CURSOR_KEY='agu_theme_pc16_cursor_v1';
const STAGES=['leitura','lei','questoes','flashcards'];
const CPC_ARTS=['294','300','304','308','311','1015','1059'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let inTheme=false,cardOpen=false,storageWarning=false,cursor=null;
try{
 const saved=JSON.parse(root.localStorage.getItem(CURSOR_KEY)||'null');
 if(saved?.schema===1&&STAGES.includes(saved.stage)&&typeof saved.id==='string'&&saved.id.length<120)cursor=saved;
}catch(_){storageWarning=true}
function save(stage,id=''){
 if(root.AGUHomeContext?.().demo)return false;
 cursor={schema:1,stage,id};
 try{root.localStorage.setItem(CURSOR_KEY,JSON.stringify(cursor));return true}
 catch(_){storageWarning=true;return false}
}
function resources(){
 const indexed=root.AGUCurriculum.collect(root).topics.find(t=>t.id===CODE);
 const questions=root.AGUAuthoredQuestions.forCode(CODE);
 const cards=root.AGUReview.availableForTopic(CODE);
 const cpc=root.AGU_LEGAL_CORPUS?.laws?.find(l=>l.id==='L13105');
 const articles=CPC_ARTS.map(n=>cpc?.articles?.find(a=>a.id==='L13105:art'+n)).filter(Boolean);
 const authored=(root.AGU_AUTHORED_BACKLOG||[]).filter(q=>q.curricularIds?.includes(CODE));
 const rawCards=(root.AGU_PC16_CARDS||[]).filter(c=>cards.some(x=>x.id===c.id));
 // Reutiliza somente URLs normativas já presentes nos recursos revisados, sem fabricar destinos.
 const other=new Map();
 for(const s of [...authored.flatMap(q=>[q.source,...(q.evidence?.additionalSources||[])]),...rawCards.flatMap(c=>[{label:c.source,url:c.link},...(c.additionalSources||[])])]){
  if(s?.url&&/^https:\/\/www\.planalto\.gov\.br\/ccivil_03\/(?!_ato2015-2018\/2015\/lei\/l13105compilada\.htm)/i.test(s.url)&&s.label&&!other.has(s.url))other.set(s.url,s.label);
 }
 return {books:indexed?.books||[],official:indexed?.official||[],historical:indexed?.historical||[],questions,cards,articles,other:[...other]};
}
function progress(r){
 const answers=root.AGUPlannerContext?.().answers||[],attempts=root.AGUReview.attemptsInfo();
 return {questions:new Set(answers.filter(a=>r.questions.some(q=>q.id===a.question)&&typeof a.correct==='boolean').map(a=>a.question)),
 cards:new Set(attempts.filter(a=>a.kind==='flashcard'&&a.code===CODE&&r.cards.some(c=>c.id===a.itemId)).map(a=>a.itemId))};
}
function url(stage='',push=false){
 const u=new URL(root.location.href);
 if(inTheme){u.searchParams.set('tema',CODE);if(stage)u.searchParams.set('etapa',stage);else u.searchParams.delete('etapa')}
 else if(u.searchParams.get('tema')===CODE){u.searchParams.delete('tema');u.searchParams.delete('etapa')}
 else return;
 if(u.href!==root.location.href)root.history[push?'pushState':'replaceState'](null,'',u);
}
const focus=id=>{const el=root.document.getElementById(id);if(el){el.focus();el.scrollIntoView({block:'nearest'})}};
let nativeSetView;
function show(push=false){
 if(root.AGUHomeContext?.().demo)return false;
 inTheme=true;cardOpen=false;url('',push);nativeSetView(VIEW);focus('pc16-theme-title');return true;
}
function leave(){inTheme=false;cardOpen=false;url()}
function openArticle(id){
 if(!resources().articles.some(a=>a.id===id))return false;
 save('lei',id);inTheme=true;cardOpen=false;url('lei',true);
 nativeSetView('legal');root.AGULegal.article(id,true);return true;
}
function openQuestion(id){
 if(!resources().questions.some(q=>q.id===id))return false;
 save('questoes',id);inTheme=true;cardOpen=false;url('questoes',true);
 return root.AGUAuthoredQuestions.open(id,true);
}
function openCard(id){
 if(!resources().cards.some(c=>c.id===id)||!root.AGUReview.focusCard(id))return false;
 save('flashcards',id);inTheme=true;cardOpen=true;url('flashcards',true);
 if(view!==VIEW)nativeSetView(VIEW);else root.render();
 focus('pc16-card-title');return true;
}
function nextQuestion(){
 const r=resources(),p=progress(r),next=r.questions.find(q=>!p.questions.has(q.id));
 if(next)return openQuestion(next.id);
 save('flashcards');return show();
}
function nextCard(){
 const r=resources(),p=progress(r),next=r.cards.find(c=>!p.cards.has(c.id));
 if(next)return openCard(next.id);
 return show();
}
function resume(){
 const r=resources(),p=progress(r);
 if(!cursor){save('leitura');root.render();focus('pc16-leitura-title');return}
 if(cursor.stage==='leitura'){focus('pc16-leitura-title');return}
 if(cursor.stage==='lei'){
  const a=r.articles.find(x=>x.id===cursor.id)||r.articles[0];if(a)return openArticle(a.id);
  focus('pc16-lei-title');return;
 }
 if(cursor.stage==='questoes'){
  if(r.questions.some(q=>q.id===cursor.id)&&!p.questions.has(cursor.id))return openQuestion(cursor.id);
  return nextQuestion();
 }
 if(cursor.stage==='flashcards'){
  if(r.cards.some(c=>c.id===cursor.id)&&!p.cards.has(cursor.id))return openCard(cursor.id);
  return nextCard();
 }
}
function section(id,title,body){return '<section class="card" aria-labelledby="pc16-'+id+'-title"><h2 id="pc16-'+id+'-title" tabindex="-1">'+title+'</h2>'+body+'</section>'}
function button(label,call){return '<button type="button" class="secondary" onclick="'+call+'">'+esc(label)+'</button>'}
function bookLink(b){return '<a href="livros-agu.html?livro='+encodeURIComponent(b.id)+'" target="_blank" rel="noopener noreferrer">'+esc(b.title)+'</a>'}
function external(label,href){return '<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' (nova aba)</a>'}
function list(items,fn){return items.length?'<div style="display:grid;gap:8px;min-width:0">'+items.map(fn).join('')+'</div>':'<p class="muted">Nenhum recurso disponível.</p>'}
function panel(){
 const r=resources(),p=progress(r);
 let html='<div class="top"><div><div class="eyebrow">BIBLIOTECA / ESTUDAR POR TEMA</div><h1 id="pc16-theme-title" tabindex="-1">'+CODE+' — '+TITLE+'</h1><p class="muted">Leitura → Lei seca → Questões → Flashcards</p></div></div>'+
 '<div class="card"><div class="btnrow"><button type="button" class="primary" onclick="AGUThemePC16.resume()">'+(cursor?'Continuar de onde parei':'Começar')+'</button>'+button('Voltar à Biblioteca',"setView('library')")+'</div>'+
 '<p id="pc16-progress" class="small muted">'+p.questions.size+'/'+r.questions.length+' questões autorais respondidas · '+p.cards.size+'/'+r.cards.length+' cartões avaliados neste navegador. Não mede domínio.</p>'+
 (storageWarning?'<p role="status">Não foi possível salvar ou ler a posição local. Os motores de treino continuam separados.</p>':'')+'</div>';
 html+=section('leitura','1. Leitura',r.books.length?list(r.books,b=>bookLink(b)):'<p class="note">Capítulo exato de PC-16 ainda não publicado. Você pode continuar pela lei seca, pelas questões e pelos cartões.</p>');
 html+=section('lei','2. Lei seca','<p class="small muted">CPC: artigos do leitor existente, espelho referencial não cotejado. Confira a fonte oficial indicada no próprio leitor.</p>'+list(r.articles,a=>button('CPC · '+a.label,"AGUThemePC16.openArticle('"+esc(a.id)+"')"))+(r.other.length?'<h3>Outras normas nas fontes publicadas</h3>'+list(r.other,([href,label])=>external(label,href)):''));
 html+=section('questoes','3. Questões','<h3>Autorais · '+r.questions.length+'</h3>'+list(r.questions,q=>button(q.title+(p.questions.has(q.id)?' · respondida':''),"AGUThemePC16.openQuestion('"+esc(q.id)+"')"))+
 '<h3>Oficiais · treino vigente: '+r.official.length+'</h3>'+(r.official.length?list(r.official,q=>external('Questão '+q.n,'questoes-vigentes.html?questao='+encodeURIComponent(q.id))):'<p class="muted">Nenhuma questão oficial vigente com vínculo exato disponível neste acervo.</p>')+
 '<h3>Referências oficiais históricas · '+r.historical.length+'</h3><p class="small muted">Vínculo referencial; sem pontuação vigente ou gabarito antecipado.</p>'+
 (r.historical.some(q=>q.year===2015&&q.n===107)?'<p>'+external('AGU 2015 · Q107 — caderno oficial','https://cdn.cebraspe.org.br/concursos/AGU_15_ADV/arquivos/187AGU_001_07.pdf')+'</p>':''));
 const active=cardOpen?root.AGUReview.focusedHTML():'';
 if(cardOpen&&!active)cardOpen=false;
 html+=section('flashcards','4. Flashcards · '+r.cards.length,(active?'<div id="pc16-active-card" class="card"><h3 id="pc16-card-title" tabindex="-1">Cartão em revisão</h3>'+active+button('Voltar aos cartões do tema','AGUThemePC16.back()')+'</div>':'')+
 list(r.cards,c=>button(c.front+(p.cards.has(c.id)?' · avaliado':''),"AGUThemePC16.openCard('"+esc(c.id)+"')")));
 return html;
}
function install(){
 if(!root.render||!root.setView||!root.AGUAuthoredQuestions||!root.AGUReview)return;
 const nativeRender=root.render;nativeSetView=root.setView;
 // Registro de uma única rota interna; os módulos originais continuam os donos dos seus dados.
 NAV_GROUPS[VIEW]='library';
 root.AGUThemePC16={open:()=>show(true),back:()=>show(),resume,openArticle,openQuestion,openCard,nextQuestion,nextCard};
 root.setView=function(v){
  if(v!==VIEW&&NAV_GROUPS[v])leave();
  return nativeSetView(v);
 };
 root.render=function(){
  if(view===VIEW){
   root.document.getElementById('main').innerHTML=navigationInside()+panel();
   root.document.querySelectorAll('.nav').forEach(x=>{const active=x.dataset.view==='library';x.classList.toggle('active',active);if(active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
   return;
  }
  nativeRender();
  if(view==='library'&&!root.AGUHomeContext?.().demo){
   const tiles=root.document.querySelector('#main .hub-tiles');
   if(tiles)tiles.insertAdjacentHTML('afterbegin','<button type="button" class="hub-entry" onclick="AGUThemePC16.open()"><b>Estudar por tema</b><span>PC-16 — Tutela provisória e Fazenda Pública</span></button>');
  }
  if(!inTheme)return;
  if(view==='quiz'&&!resources().questions.some(q=>q.id===current?.id)){leave();return}
  if(view!=='quiz'&&view!=='legal'){leave();return}
  const main=root.document.getElementById('main');
  main.insertAdjacentHTML('afterbegin','<div class="card"><button type="button" class="secondary" onclick="AGUThemePC16.back()">Voltar ao tema PC-16</button><span class="small muted"> · '+TITLE+'</span></div>');
  if(view==='quiz'){
   for(const b of main.querySelectorAll('button[onclick="nextQuestion()"]'))b.onclick=nextQuestion;
   for(const b of main.querySelectorAll('button[onclick="setView(\'dashboard\')"]'))b.onclick=()=>show();
   for(const b of main.querySelectorAll('button'))if(b.textContent.trim()==='Revisar cartões de PC-16')b.onclick=nextCard;
  }
 };
 root.addEventListener('popstate',()=>{
  if(new URL(root.location.href).searchParams.get('tema')===CODE)show();
  else if(inTheme){inTheme=false;cardOpen=false;nativeSetView('library')}
 });
 if(new URL(root.location.href).searchParams.get('tema')===CODE)show();else if(view==='library')root.render();
}
if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
})(typeof window==='undefined'?globalThis:window);
