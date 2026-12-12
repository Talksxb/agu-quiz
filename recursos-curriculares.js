/* AUD-UX-004: índice de recursos públicos; matriz privada somente na memória local. */
(function(root){
'use strict';
const valid=id=>typeof id==='string'&&!id.startsWith('ESP-IA-')&&/^[A-Z]+(?:-[A-Z]+)*-\d{2,3}[a-z]?$/.test(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// PED-INT-001: projeção mínima de vínculos principais, sobre catálogos públicos.
 // Não contém enunciados, gabaritos adicionais, evidências privadas ou histórico pessoal.
 const AU_SCOPE=Object.freeze({
  2015:Object.freeze({total:200,version:'eaebbd6d',partial:Object.freeze([3,4,10,13,14,24,27,31,35,44,52,53,73,94,104,106,107,110,111,113,116,118,119,125,129,130,136,141,156,157,171,172,182,184,186,188,189,198,200])}),
  2023:Object.freeze({total:100,version:'ec6a1564',partial:Object.freeze([10,12,25,41,44,45,46,50,52,55,56,63,64,69,76,79,84,87,93,97])})
 });
 // Identidade de versão não criptográfica; divergência bloqueia etiquetas até novo cotejo.
 function catalogVersion(rows){
  let h=2166136261;
  for(const ch of rows.map(r=>r.n+':'+r.code+':'+(r.key==='X'?1:0)).join('|'))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  return h.toString(16).padStart(8,'0');
 }
 function incidenceAvailability(env){
  const out={};
  for(const y of [2015,2023]){
   const rows=y===2015?env.AGUQuestionCatalog2015:env.AGUQuestionCatalog,scope=AU_SCOPE[y];
   out[y]=Array.isArray(rows)&&rows.length===scope.total&&rows.every((r,i)=>r&&r.n===i+1&&valid(r.code))&&catalogVersion(rows)===scope.version;
  }
  return out;
 }
 function incidenceClass(y,n,available){
  return available[y]&&Number.isInteger(n)&&n>=1&&n<=AU_SCOPE[y].total?(AU_SCOPE[y].partial.includes(n)?'parcial':'confirmado'):null;
 }
 function incidenceSummary(topics,available){
  const out={};
  for(const y of [2015,2023]){
   const s=out[y]={available:available[y]===true,denominator:AU_SCOPE[y].total,confirmed:0,partial:0,annulled:0,confirmedNotAnnulled:0};
   if(!s.available)continue;
   const seen=new Set();
   for(const t of topics)for(const r of t.historical||[]){
    const classification=r.year===y?incidenceClass(y,r.n,available):null;
    if(!classification||seen.has(r.n))continue;
    seen.add(r.n);if(classification==='confirmado'){s.confirmed++;if(!r.annulled)s.confirmedNotAnnulled++}else s.partial++;
    if(r.annulled)s.annulled++;
   }
  }
  return out;
 }
 function localSignals(t,env=root,now=new Date()){
  const out={due:0,currentErrors:0,historicalErrors:0,highErrors:0,lowCorrect:0,repeated:0};
  const today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  for(const c of env.AGUReview?.availableForTopic?.(t.id)||[])if(c.code===t.id&&typeof c.due==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(c.due)&&c.due<=today)out.due++;
  const latest=new Map(),errors=new Map();
  for(const a of env.AGUPlannerContext?.()?.answers||[]){
   if(typeof a.correct!=='boolean')continue;
   let k,historical=false;
   const year=a.origin==='oficial_cebraspe_2015'?2015:a.origin==='oficial_cebraspe_2023'?2023:null;
   if(year!==null){
    if(!t.historical.some(r=>r.year===year&&r.n===a.originalQuestionNumber&&!r.annulled))continue;
    k=year+':'+a.originalQuestionNumber;historical=true;
   }else{
    if(!['inédita','autoral'].includes(a.origin)||a.curricular_id!==t.id||typeof a.question!=='string'||!a.question)continue;
    k='autoral:'+a.question;
   }
   latest.set(k,{a,historical});
   if(!a.correct)errors.set(k,(errors.get(k)||0)+1);
  }
  for(const [k,{a,historical}] of latest){
   if(!a.correct){out[historical?'historicalErrors':'currentErrors']++;if(a.confidence==='high')out.highErrors++;if((errors.get(k)||0)>=2)out.repeated++}
   else if(a.confidence==='low')out.lowCorrect++;
  }
  return out;
 }
 function suggestedTopic(list,env,available){
  // Apenas dentro da disciplina já escolhida e quando há sinal local.
  // Incidência desempata, nunca cria prioridade sobre outra disciplina/ENAP.
  const scored=list.map(t=>{
   const s=localSignals(t,env),i=incidenceSummary([t],available);
   return {t,rank:[s.due,s.highErrors,s.lowCorrect,s.repeated,s.currentErrors+s.historicalErrors,i[2015].confirmedNotAnnulled+i[2023].confirmedNotAnnulled]};
  }).filter(x=>x.rank.slice(0,5).some(Boolean));
  scored.sort((a,b)=>{for(let i=0;i<a.rank.length;i++)if(a.rank[i]!==b.rank[i])return b.rank[i]-a.rank[i];return a.t.id.localeCompare(b.t.id,'pt-BR')});
  return scored[0]?.t;
 }
 function incidenceLines(summary){
  return [2015,2023].map(y=>{
   const s=summary[y];
   return '<li>AU '+y+': '+(s.available?(s.confirmed+s.partial)+' de '+s.denominator+' questões da edição · '+s.confirmed+' vínculos confirmados · '+s.partial+' parciais · '+s.annulled+' anuladas (incluídas na incidência)':'classificação indisponível para a versão do catálogo')+'</li>';
  }).join('');
 }
 function incidencePanel(t,list,available,env){
  const scope=incidenceSummary(list,available),topic=incidenceSummary([t],available),s=localSignals(t,env);
  const usable=topic[2015].confirmedNotAnnulled+topic[2023].confirmedNotAnnulled;
  const exercise=t.official.length?'Resolva uma questão do lote vigente.':t.authored.length?'Resolva uma questão autoral disponível.':t.books.length||t.laws.length?'Retome o capítulo ou a legislação relacionada.':'Retome o fundamento do tema nas fontes oficiais.';
  const next=s.due?'Comece pelas revisões vencidas deste ID.':s.highErrors||s.lowCorrect||s.repeated?'Retome o fundamento dos erros de alta confiança, acertos inseguros ou reincidências; depois, tente outra questão.':s.currentErrors||s.historicalErrors?'Revise o fundamento dos erros identificados; se históricos, confirme o direito vigente.':usable?exercise+' Depois, compare a cobrança histórica sem presumir vigência.':exercise+' A ausência de incidência confirmada não dispensa o tema.';
  return '<section id="agu-curricular-incidence" aria-labelledby="agu-incidence-title"><h4 id="agu-incidence-title">Incidência histórica · Advogado da União</h4><p class="small muted">Amostra: 200 questões AU/2015 e 100 AU/2023, cotejo editorial dos vínculos principais em 03/12/2026; referências PF segregadas. Não é probabilidade futura, edital ENAP, validação jurídica vigente ou medida de domínio.</p><p><b>'+ (discipline==='todas'?'Corpus AU':'Disciplina selecionada: '+esc(discipline))+'</b></p><ul>'+incidenceLines(scope)+'</ul><p><b>Neste ID · '+esc(t.id)+'</b></p><ul>'+incidenceLines(topic)+'</ul><p class="small muted">Anuladas contam como ocorrência, não como acerto. Ausência de ocorrência não exclui relevância curricular; programa do ENAP e desempenho têm precedência.</p><p><b>Próxima ação sugerida:</b> '+esc(next)+'</p><p class="small muted">Sinais no perfil exibido, vinculados ao ID: '+s.due+' cartões vencidos; '+s.currentErrors+' erros autorais; '+s.historicalErrors+' erros históricos; '+s.highErrors+' erros de alta confiança; '+s.lowCorrect+' acertos inseguros; '+s.repeated+' itens com erros reincidentes. Ausência de registro não equivale a domínio.</p></section>';
 }
function collect(env=root,matrix=null){
 const incidence=incidenceAvailability(env);
 const topics=new Map(),get=(id,title='')=>{if(!valid(id))return null;if(!topics.has(id))topics.set(id,{id,title,cards:[],books:[],laws:[],official:[],historical:[],authored:[]});const t=topics.get(id);if(title&&!t.title)t.title=title;return t};
 for(const d of env.AGUReview?.deckList?.()||[])get(d.code,d.title);
 for(const c of env.AGUReview?.searchCards?.()||[])get(c.code)?.cards.push({id:c.id,front:c.front});
 for(const [id,b]of Object.entries(env.AGU_METHOD_BOOK_REFERENCES?.chapters||{}))for(const code of b.curricularIds||[])get(code,b.title)?.books.push({id,title:b.title,edition:b.edition});
 for(const law of env.AGU_LEGAL_CORPUS?.laws||[])for(const a of law.articles||[])if(a.clauses?.[0]?.id)get(a.topic)?.laws.push({lawId:law.id,unit:a.curricularUnitId||a.clauses[0].id,label:law.title+' · '+a.label});
 for(const [code,refs]of Object.entries(env.AGU_CON_V1_LEGAL?.references||{})){const t=get(code);if(t)t.conSources=refs;}
 const contract=env.AGUVigenteContract;
 for(const q of env.AGUCurrentQuestions?.items||[])if(contract?.eligible(q))get(q.code)?.official.push({id:q.id,n:q.n});
 for(const [key,rows]of Object.entries({2023:env.AGUQuestionCatalog,2015:env.AGUQuestionCatalog2015,pf2023:env.AGUQuestionCatalogPF2023}))for(const q of rows||[])get(q.code)?.historical.push({year:key==='pf2023'?key:Number(key),n:q.n,annulled:q.key==='X'});
 for(const q of env.AGU_AUTHORED_BACKLOG||[])for(const code of q.curricularIds||[])get(code)?.authored.push({id:q.id,title:q.title});
 let local=false;try{local=!!matrix&&env.AGUValidateMatrix?.(matrix)===true}catch(_){}
 if(local)for(const x of matrix.itens){const t=get(x.id);if(t)t.title=x.titulo_operacional}
 return {localMatrix:local,matrixCount:local?matrix.itens.length:0,incidence,topics:[...topics.values()].sort((a,b)=>a.id.localeCompare(b.id,'pt-BR'))};
}
let selected='',discipline='todas',last=null;
const prefix=id=>id.replace(/-\d+[a-z]?$/,'');
function panel(matrix){
 last=collect(root,matrix);const ds=[...new Set(last.topics.map(t=>prefix(t.id)))];if(!ds.includes(discipline))discipline='todas';
 const list=last.topics.filter(t=>discipline==='todas'||prefix(t.id)===discipline);if(!list.some(t=>t.id===selected))selected=((discipline==='todas'?null:suggestedTopic(list,root,last.incidence))||list.find(x=>x.cards.length||x.books.length||x.laws.length||x.official.length||x.authored.length)||list[0])?.id||'';const t=list.find(t=>t.id===selected);
 const items=(xs,f)=>xs.length?'<ul>'+xs.map(x=>'<li>'+f(x)+'</li>').join('')+'</ul>':'<p class="small muted">Sem recurso relacionado neste acervo.</p>';
 return '<section class="card" aria-labelledby="agu-curricular-heading"><h2 id="agu-curricular-heading">Recursos por ID curricular</h2><p>Escolha o assunto para abrir seus recursos. Disponibilidade não significa estudo ou domínio.</p><p class="small muted">'+(last.localMatrix?'Matriz importada localmente: '+last.matrixCount+' IDs.':'Sem matriz importada: exibimos somente IDs presentes nos recursos públicos. Os 412 IDs podem ser consultados pela importação local validada.')+'</p>'+
 '<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:12px"><label style="min-width:0" for="agu-curricular-discipline">Disciplina<select style="min-width:0;max-width:100%;width:100%" id="agu-curricular-discipline" onchange="AGUCurriculum.discipline(this.value)"><option value="todas">Todas</option>'+ds.map(x=>'<option value="'+esc(x)+'" '+(discipline===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><label style="min-width:0" for="agu-curricular-topic">Assunto curricular<select style="min-width:0;max-width:100%;width:100%" id="agu-curricular-topic" onchange="AGUCurriculum.select(this.value)">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(selected===x.id?'selected':'')+'>'+esc(x.id)+(x.title?' · '+esc(x.title):'')+'</option>').join('')+'</select></label></div>'+
 (t?'<article id="agu-curricular-resources"><h3>'+esc(t.id)+(t.title?' · '+esc(t.title):'')+'</h3><p class="small muted">Identidade por código exato. Vínculos históricos de prova são referenciais, não homologação jurídica.</p>'+incidencePanel(t,list,last.incidence,root)+'<h4>Flashcards · '+t.cards.length+'</h4>'+(t.cards.length?'<button type="button" class="primary" onclick="AGUCurriculum.cards(event.detail===0)">Estudar cartões de '+esc(t.id)+'</button>':'<p class="small muted">Sem flashcards neste assunto.</p>')+
 '<h4>Capítulos publicados · '+t.books.length+'</h4>'+items(t.books,b=>'<a href="livros-agu.html?livro='+encodeURIComponent(b.id)+'">'+esc(b.title)+' · edição '+esc(b.edition)+'</a>')+
 '<h4>Legislação relacionada · '+t.laws.length+'</h4>'+items(t.laws,l=>'<a href="index.html?abrir=lei&amp;norma='+encodeURIComponent(l.lawId)+'&amp;dispositivo='+encodeURIComponent(l.unit)+'">'+esc(l.label)+'</a>')+
 (t.conSources?.length?'<h4>Fontes constitucionais do Livro I</h4><p class="small muted">Seleção pontual, não certificação integral. Exemplos normativos não substituem teoria; os vínculos complementares preservam o tópico primário do Caderno.</p>'+items(t.conSources,r=>'<a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.locator)+' (fonte oficial)</a><p class="small muted">'+esc(r.relation)+'</p>'+(r.unit&&r.primaryCode!==t.id?'<a href="index.html?abrir=lei&amp;norma=CF88&amp;dispositivo='+encodeURIComponent(r.unit)+'">Ler dispositivo · sessão primária '+esc(r.primaryCode)+'</a>':'')): '')+
 '<h4>Questões autorais · '+t.authored.length+'</h4>'+items(t.authored,q=>'<button type="button" class="secondary" onclick="AGUAuthoredQuestions.open(\''+esc(q.id)+'\',event.detail===0)">'+esc(q.title)+'</button>')+
 '<h4>Questões do lote vigente · '+t.official.length+'</h4>'+items(t.official,q=>'<a href="questoes-vigentes.html?questao='+encodeURIComponent(q.id)+'">Questão '+q.n+' · '+esc(q.id)+'</a>')+
 '<details><summary>Referências históricas · '+t.historical.length+'</summary><p class="small muted">Exigem o PDF original na sessão. Anuladas são consultivas, sem pontuação. Gabaritos históricos são preservados.</p>'+items(t.historical,q=>'<button class="secondary" type="button" onclick="AGUCurriculum.historical(\''+q.year+'\','+q.n+',event.detail===0)">'+(q.year==='pf2023'?'Procurador Federal 2023':'Advogado da União '+q.year)+' · Q'+q.n+(q.annulled?' · anulada':'')+(incidenceClass(q.year,q.n,last.incidence)?' · vínculo '+(incidenceClass(q.year,q.n,last.incidence)==='confirmado'?'confirmado editorialmente':'parcial'):'')+'</button>')+'</details></article>':'<p>Nenhum recurso disponível.</p>')+'</section>';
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
const api={collect,valid,panel,select,discipline:filter,cards,historical,incidenceSummary,localSignals,suggestedTopic};
if(typeof module==='object'&&module.exports){module.exports=api;return}root.AGUCurriculum=api;
})(typeof window==='undefined'?globalThis:window);
