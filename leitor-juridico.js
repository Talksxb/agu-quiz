/* AGU Quiz | Sprint 13 - Leitor Jurídico */
(function(root){
'use strict';
const C=root.AGU_LEGAL_CORPUS;
const KEY='agu_leitor_juridico_s13_v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const laws=C?.laws||[];
const articles=laws.flatMap(l=>l.articles.map(a=>({...a,law:l})));
const byId=new Map(articles.map(a=>[a.id,a]));
const byUnit=new Map(articles.flatMap(a=>a.clauses.map(c=>[c.id,{article:a,clause:c}])));
// Etiquetas editoriais da BIBLIOTECA, por diploma. Não são códigos granulares
// do edital e jamais devem alimentar article.topic, caderno ou revisão.
const lawMatters={
 CF88:['Direito Constitucional'],L9784:['Direito Administrativo'],
 LC101:['Direito Financeiro'],LC73:['Direito Administrativo'],
 DL4657:['Direito Civil','Transversal'],L4717:['Direito Administrativo','Direito Constitucional'],
 L10406:['Direito Civil'],L13105:['Direito Processual Civil'],
 L5172:['Direito Tributário'],L8112:['Direito Administrativo'],
 L9469:['Direito Administrativo','Direito Processual Civil'],DL2848:['Direito Penal e Processual Penal'],
 L13709:['Direito Civil','Direito Administrativo','Transversal'],L8429:['Direito Administrativo'],L14133:['Direito Administrativo'],
 L13874:['Direito Civil','Direito Administrativo','Direito Financeiro'],L13140:['Direito Civil','Direito Processual Civil','Direito Administrativo'],
 L9028:['Direito Administrativo'],L12527:['Direito Administrativo','Direito Constitucional'],L13303:['Direito Administrativo'],L13848:['Direito Administrativo'],L12846:['Direito Administrativo'],L13019:['Direito Administrativo'],L4320:['Direito Financeiro'],L8078:['Direito do Consumidor'],L9613:['Direito Penal e Processual Penal'],DL5452:['Direito do Trabalho e Processual do Trabalho'],L8213:['Direito Previdenciário'],L14478:['Direito Administrativo','Direito Penal e Processual Penal','Direito do Consumidor','Transversal']
};
const ec142Links=Object.freeze({'CF88:art5':'5','CF88:art15':'15','CF88:art22':'22','CF88:art23':'23','CF88:art24':'24','CF88:art40':'40','CF88:art49':'49','CF88:art84':'84','CF88:art103-B':'103-b','CF88:art130-A':'130-a','CF88:art144':'144'});
const matterNames=['Todas','Direito Constitucional','Direito Administrativo','Direito Financeiro','Direito Civil','Direito Processual Civil','Direito Tributário','Direito Penal e Processual Penal','Direito do Consumidor','Direito do Trabalho e Processual do Trabalho','Direito Previdenciário','Transversal'];
let lawMatter='Todas',lawPickerOpen=false;
const defaults=()=>{const first=Boolean(laws[0]?.fullCf88Edition)?(byId.get('CF88:art37')||articles[0]):articles[0];return {article:first?.id||'',unit:first?.clauses[0]?.id||'',tab:'juris',mobile:'text',notes:{}};};
let state=defaults();
try{const prior=JSON.parse(localStorage.getItem(KEY)||'null');if(prior&&typeof prior==='object'&&prior.notes&&typeof prior.notes==='object')state={...state,...prior}}catch(_){}
if(!byId.has(state.article)){state=defaults()}
if(!byId.get(state.article)?.clauses.some(c=>c.id===state.unit))state.unit=byId.get(state.article)?.clauses[0]?.id;
const tabs=[['juris','Jurisprudência'],['questoes','Questões'],['caderno','Caderno'],['flashcards','Flashcards'],['comentarios','Comentários'],['estudo','Estudo integrado'],['para_caderno','Para meu caderno']];
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
// LEG07: campo opcional na categoria legada, sem migrar ou reescrever perfis anteriores.
const NOTEBOOK_MAX=300,NOTEBOOK_TEXT_MAX=450;
let notebookTopic='todos',notebookStatus='pendente',editingNotebook=null,notebookMessage='';
function notebookItems(){return Array.isArray(state.forNotebook)?state.forNotebook:[]}
function notebookValid(items){
 if(!Array.isArray(items)||items.length>NOTEBOOK_MAX)return false;
 const ids=new Set();
 return items.every(x=>{
  const date=typeof x?.createdAt==='string'&&Number.isFinite(Date.parse(x.createdAt));
  if(!x||!/^pc-[a-zA-Z0-9-]{8,130}$/.test(x.id||'')||ids.has(x.id)||!date||!['pendente','anotado','dispensado'].includes(x.status)||typeof x.prompt!=='string'||!x.prompt.trim()||x.prompt.length>NOTEBOOK_TEXT_MAX)return false;
  if(x.origin==='leitor'){
   const ref=byUnit.get(x.unitId);
   if(!ref||x.lawId!==ref.article.law.id||x.articleId!==ref.article.id||x.topic!==(ref.article.topic||null))return false;
  }else if(x.origin==='estudo_integrado'){
   // LEG09: referência à sessão existente, não uma nova referência normativa presumida.
   const ref=byUnit.get(x.deviceId);
   if(!ref||!ref.article.topic||x.topic!==ref.article.topic||x.lawId!==null||x.articleId!==null||x.unitId!==null||typeof x.sessionId!=='string'||!/^ags-[a-zA-Z0-9-]+$/.test(x.sessionId)||x.sessionId.length>130)return false;
  }else if(x.origin==='questao_verificada'){
   // Referência histórica de questão realmente auditada, sem pressupor dispositivo jurídico específico.
   const ref=root.AGUQuestions18?.notebookHistoricReference?.(x.questionId);
   if(!ref||x.questionLabel!==ref.label||x.topic!==ref.topic||x.lawId!==null||x.articleId!==null||x.unitId!==null)return false;
  }else if(x.origin==='flashcard_existente'){
   const ref=root.AGUReview?.notebookHistoricCard?.(x.cardId);
   if(!ref||x.cardLabel!==ref.label||x.topic!==ref.topic||x.lawId!==null||x.articleId!==null||x.unitId!==null)return false;
  }else return false;
  ids.add(x.id);return true;
 });
}
function notebookCommit(items,confirmation,renderAfter=true){
 if(!notebookValid(items)){notebookMessage='Dados inconsistentes. Preserve seu backup e não altere as marcações.';if(renderAfter)root.render?.();return false}
 const next={...state,forNotebook:items};
 try{localStorage.setItem(KEY,JSON.stringify(next))}catch(_){notebookMessage='Não foi possível salvar neste navegador. Os dados anteriores foram preservados.';if(renderAfter)root.render?.();return false}
 state=next;notebookMessage=confirmation;if(renderAfter)root.render?.();return true;
}
function notebookId(){
 const id=root.crypto?.randomUUID?.();
 return 'pc-'+(id||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,13));
}
function notebookSave(){
 const field=document.getElementById('agu-caderno-brief'),prompt=field?.value.trim()||'';
 if(!prompt||prompt.length>NOTEBOOK_TEXT_MAX){notebookMessage='Escreva uma pergunta ou ponto breve (até 450 caracteres).';root.render?.();focusAfter('#agu-caderno-brief',true);return false}
 const old=notebookItems();
 if(!notebookValid(old)){notebookMessage='Marcações existentes inconsistentes. Preserve o backup antes de continuar.';root.render?.();return false}
 const edited=old.find(x=>x.id===editingNotebook);
 const ref=byUnit.get(state.unit);
 if(!ref&&!edited)return false;
 if(!edited&&old.length>=NOTEBOOK_MAX){notebookMessage='Limite de 300 marcações atingido. Nenhum dado foi substituído.';root.render?.();return false}
 const item=edited?{...edited,prompt}:{id:notebookId(),lawId:ref.article.law.id,articleId:ref.article.id,unitId:state.unit,topic:ref.article.topic||null,origin:'leitor',prompt,createdAt:new Date().toISOString(),status:'pendente'};
 if(notebookCommit(edited?old.map(x=>x.id===edited.id?item:x):[...old,item],edited?'Marcação atualizada.':'Pendente registrada para seu caderno físico.')){editingNotebook=null;focusAfter('#agu-caderno-brief',true);return true}
 return false;
}
function notebookSaveStudy(prompt){
 const session=root.AGUStudy?.active?.(),ref=byUnit.get(session?.deviceId);
 if(!session||session.status!=='em_andamento'||!ref?.article.topic||session.topic!==ref.article.topic||!/^ags-[a-zA-Z0-9-]+$/.test(session.id||'')||session.id.length>130)return false;
 if(typeof prompt!=='string'||!prompt.trim()||prompt.trim().length>NOTEBOOK_TEXT_MAX)return false;
 const old=notebookItems();if(!notebookValid(old)||old.length>=NOTEBOOK_MAX)return false;
 const item={id:notebookId(),lawId:null,articleId:null,unitId:null,deviceId:session.deviceId,sessionId:session.id,topic:session.topic,origin:'estudo_integrado',prompt:prompt.trim(),createdAt:new Date().toISOString(),status:'pendente'};
 return notebookCommit([...old,item],'Pendente de estudo registrada para o caderno físico.',false);
}
function notebookSaveQuestion(id,prompt){
 const q=root.AGUQuestions18?.notebookEligible?.(id),ref=root.AGUQuestions18?.notebookHistoricReference?.(id);
 if(!q||!ref||typeof prompt!=='string'||!prompt.trim()||prompt.trim().length>NOTEBOOK_TEXT_MAX)return false;
 const old=notebookItems();if(!notebookValid(old)||old.length>=NOTEBOOK_MAX)return false;
 const item={id:notebookId(),lawId:null,articleId:null,unitId:null,questionId:id,questionLabel:ref.label,
  topic:ref.topic,origin:'questao_verificada',prompt:prompt.trim(),createdAt:new Date().toISOString(),status:'pendente'};
 return notebookCommit([...old,item],'Pendente de questão verificada registrada.',false);
}
function notebookSaveCard(id,prompt){
 const card=root.AGUReview?.notebookEligibleCard?.(id),ref=root.AGUReview?.notebookHistoricCard?.(id);
 if(!card||!ref||typeof prompt!=='string'||!prompt.trim()||prompt.trim().length>NOTEBOOK_TEXT_MAX)return false;
 const old=notebookItems();if(!notebookValid(old)||old.length>=NOTEBOOK_MAX)return false;
 const item={id:notebookId(),lawId:null,articleId:null,unitId:null,cardId:id,cardLabel:ref.label,
  topic:ref.topic,origin:'flashcard_existente',prompt:prompt.trim(),createdAt:new Date().toISOString(),status:'pendente'};
 return notebookCommit([...old,item],'Pendente de flashcard registrada.',false);
}
function notebookFilter(kind,value){if(kind==='tema')notebookTopic=value;else if(kind==='estado')notebookStatus=value;else return;root.render?.();focusAfter(kind==='tema'?'#agu-caderno-filter-topic':'#agu-caderno-filter-status')}
function notebookEdit(id){if(!notebookItems().some(x=>x.id===id))return;editingNotebook=id;state.tab='para_caderno';state.mobile='related';root.render?.();focusAfter('#agu-caderno-brief',true)}
function notebookCancel(){editingNotebook=null;root.render?.();focusAfter('#agu-caderno-brief',true)}
function notebookSetStatus(id,status){
 if(!['pendente','anotado','dispensado'].includes(status))return false;
 const old=notebookItems();if(!old.some(x=>x.id===id))return false;
 if(notebookCommit(old.map(x=>x.id===id?{...x,status}:x),'Estado alterado manualmente para '+status+'.')){focusAfter('#agu-caderno-list',true);return true}
 return false;
}
function notebookStudySession(x){
 if(x?.origin!=='estudo_integrado')return null;
 const s=root.AGUStudy?.peek?.()?.sessions?.find(y=>y.id===x.sessionId);
 const ref=byUnit.get(x.deviceId);
 return s?.status==='em_andamento'&&s.deviceId===x.deviceId&&s.topic===x.topic&&ref?.article.topic===x.topic?s:null;
}
function notebookCanOpenOrigin(id){
 const x=notebookItems().find(y=>y.id===id);
 if(x?.origin==='estudo_integrado')return !!notebookStudySession(x);
 if(x?.origin==='questao_verificada')return !!root.AGUQuestions18?.notebookEligible?.(x.questionId);
 if(x?.origin==='flashcard_existente')return !!root.AGUReview?.notebookEligibleCard?.(x.cardId);
 const ref=byUnit.get(x?.unitId);
 return !!(x&&ref&&ref.article.law.id===x.lawId&&ref.article.id===x.articleId);
}
function notebookOrigin(id){
 const mark=notebookItems().find(y=>y.id===id);
 if(mark?.origin==='flashcard_existente'){
  if(!notebookCanOpenOrigin(id))return false;
  if(root.history?.replaceState&&new URLSearchParams(root.location?.search||'').get('abrir')==='lei')
   root.history.replaceState(null,'',root.location?.pathname||'/agu-quiz/');
  return root.AGUReview?.notebookOpenCard?.(mark.cardId,true)===true;
 }
 if(mark?.origin==='questao_verificada'){
  if(!notebookCanOpenOrigin(id)||!root.AGUQuestions18?.openFromNotebook?.(mark.questionId))return false;
  const q=root.AGUQuestions18.notebookEligible(mark.questionId),ref=byUnit.get(q.deviceId);
  if(!ref)return false;
  state.article=ref.article.id;state.unit=q.deviceId;state.tab='questoes';state.mobile='related';save();
  if(root.history?.replaceState)root.history.replaceState(null,'','?abrir=lei&norma='+encodeURIComponent(ref.article.law.id)+'&dispositivo='+encodeURIComponent(q.deviceId));
  if(typeof root.setView==='function')root.setView('legal');else root.render?.();
  focusAfter('#agu-question-context',true);return true;
 }
 if(mark?.origin==='estudo_integrado'){
  if(!notebookStudySession(mark)||!root.AGUStudy?.resume?.(mark.sessionId))return false;
  const ref=byUnit.get(mark.deviceId);
  state.article=ref.article.id;state.unit=mark.deviceId;state.tab='estudo';state.mobile='related';save();
  if(root.history?.replaceState)root.history.replaceState(null,'','?abrir=lei&norma='+encodeURIComponent(ref.article.law.id)+'&dispositivo='+encodeURIComponent(mark.deviceId));
  root.render?.();focusAfter('#agu-reader [data-agu-study-stage="'+root.AGUStudy.active().stage+'"]',true);return true;
 }
 const x=notebookItems().find(y=>y.id===id),ref=byUnit.get(x?.unitId);
 if(!x||!ref||ref.article.law.id!==x.lawId||ref.article.id!==x.articleId)return false;
 state.article=x.articleId;state.unit=x.unitId;state.mobile='text';save();
 if(root.history?.replaceState)root.history.replaceState(null,'','?abrir=lei&norma='+encodeURIComponent(x.lawId)+'&dispositivo='+encodeURIComponent(x.unitId));
 root.render?.();focusAfter('#agu-reader .agu-unit.selected',true);return true;
}
function current(){return byId.get(state.article)||articles[0]}
function structureLabel(a){return (a.structurePath||[]).map(id=>a.law.structure?.find(n=>n.id===id)?.label).filter(Boolean).join(' › ')||a.law.section}
function focusAfter(selector,reveal=false){if(typeof document!=='undefined')document.querySelector?.(selector)?.focus?.({preventScroll:!reveal})}
function article(id,restoreKeyboardFocus=false){const a=byId.get(id);if(!a)return;state.article=id;state.unit=a.clauses[0].id;state.mobile='text';save();root.render?.();if(restoreKeyboardFocus){const narrow=root.matchMedia?.('(max-width:1100px)')?.matches;focusAfter(narrow?'#agu-reader .agu-document h2':'#agu-reader .agu-index-entry.selected',true)}}
function openLaw(id,restart=true){const law=laws.find(l=>l.id===id);if(!law)return false;if(!restart&&current()?.law.id===id)return true;lawPickerOpen=false;article(law.articles[0].id,true);return true}
function filterLawMatter(value){
 if(!matterNames.includes(value))return false;
 lawMatter=value;lawPickerOpen=true;root.render?.();
 focusAfter('#agu-reader .agu-matter-option[aria-pressed="true"]',true);
 return true;
}
function showLawPicker(){
 lawPickerOpen=true;
 if(root.matchMedia?.('(max-width:1100px)')?.matches){state.mobile='index';save();root.render?.()}
 const picker=typeof document!=='undefined'?document.getElementById('agu-law-picker'):null;
 if(picker){picker.open=true;picker.querySelector('summary')?.focus?.({preventScroll:false})}
}
function gotoArticle(value){
 const raw=String(value||'').trim(),number=raw.replace(/^art(?:igo)?\.\s*/i,'').replace(/º|\.$/g,'').replace(/\s/g,'');
 const a=current(),isCF=Boolean(a?.law?.fullCf88Edition);
 const explicitAdct=isCF&&/^adct/i.test(number),withinAdct=isCF&&a.id.startsWith('CF88:adct')&&!/^cf/i.test(number);
 const bare=isCF?number.replace(/^(?:adct|cf)/i,'').toUpperCase():number.replace(/\./g,'');
 const id=isCF?(explicitAdct||withinAdct?'CF88:adct'+bare.replace('-',''):'CF88:art'+bare):a?.law.id+':art'+bare;
 const found=byId.get(id);
 if(found&&found.law.id===current()?.law.id){article(id,true);return true}
 const message=typeof document!=='undefined'?document.getElementById('agu-law-jump-feedback'):null;
 if(message)message.textContent='Artigo não encontrado nesta norma. Confira o número, inclusive o sufixo, se houver.';
 return false;
}
function chapter(id){const a=articles.find(a=>a.structurePath?.includes(id));if(a)article(a.id,true)}
function boundary(last=false){const a=current(),list=a.law.articles;article(list[last?list.length-1:0].id,true)}
function unit(id,restoreKeyboardFocus=false){const x=byUnit.get(id);if(!x)return;state.article=x.article.id;state.unit=id;save();root.render?.();if(restoreKeyboardFocus)focusAfter('#agu-reader .agu-unit.selected')}
function tab(t,restoreKeyboardFocus=false){if(!tabs.some(x=>x[0]===t))return;state.tab=t;state.mobile='related';save();root.render?.();if(restoreKeyboardFocus)focusAfter('#agu-reader .agu-tabs button[aria-pressed="true"]')}
// Posição de rolagem efêmera por artigo/painel: não entra no backup nem no histórico.
const panelScroll=new Map();
function mobile(t,restoreKeyboardFocus=false){
 const panels=['index','text','related'];if(!panels.includes(t))return;
 const narrow=root.matchMedia?.('(max-width:1100px)')?.matches,from=state.mobile;
 if(narrow&&from!==t&&typeof document!=='undefined'&&document.getElementById('agu-reader'))panelScroll.set(state.article+'|'+from,Math.max(0,root.scrollY||0));
 state.mobile=t;save();root.render?.();
 if(restoreKeyboardFocus&&typeof document!=='undefined')document.querySelectorAll?.('#agu-reader .agu-mobile button')?.[panels.indexOf(t)]?.focus?.({preventScroll:true});
 // Restaurar no próprio ciclo de troca: focos posteriores (como resultado de busca) têm prioridade.
 if(narrow&&from!==t&&typeof document!=='undefined'){
  const reader=document.getElementById('agu-reader');
  if(reader){
   const restored=panelScroll.get(state.article+'|'+t);
   const start=Math.max(0,reader.getBoundingClientRect().top+(root.scrollY||0)-8);
   root.scrollTo?.(0,restored===undefined?start:restored);
  }
 }
}
function step(n,restoreKeyboardFocus=false){const law=current()?.law,list=law?.articles||[];const i=list.findIndex(a=>a.id===state.article);if(i<0||i+n<0||i+n>=list.length)return false;article(list[i+n].id);if(restoreKeyboardFocus&&typeof document!=='undefined'){const btn=document.querySelector?.('#agu-reader .agu-document .agu-step-'+(n<0?'prev':'next'))||document.querySelectorAll?.('#agu-reader .agu-document button.agu-light')?.[n<0?0:1];if(btn&&!btn.disabled)btn.focus?.({preventScroll:false});else focusAfter('#agu-reader .agu-document h2',true)}return true}
function note(restoreKeyboardFocus=false){const e=document.getElementById('agu-legal-note');if(!e)return;state.notes[state.unit]=e.value.slice(0,14000);save();root.render?.();if(restoreKeyboardFocus)focusAfter('#agu-save-note',true)}
function exportData(){const b=new Blob([JSON.stringify({schema:'agu-reader-backup-v1',data:state},null,2)],{type:'application/json'});const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='AGU_Leitor_Comentarios.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
// Aceita a convenção de artigos alfanuméricos com ou sem ordinal, sem alterar a grafia exibida.
function filter(v){
 const term=String(v).toLowerCase().trim();
 const alias=term.match(/^(?:(?:art\.?|artigo)\s*)?(\d+)[º°]?\s*[-–—]\s*([a-z])\.?$/);
 document.querySelectorAll('#agu-reader .agu-index-entry').forEach(el=>{
  const literal=el.dataset.search;
  const article=alias&&literal.match(/^art\.\s*(\d+)[º°]?\s*-\s*([a-z])(?:\.|\s)/);
  el.hidden=alias?!(article&&article[1]===alias[1]&&article[2]===alias[2]):!literal.includes(term);
 });
}
function getRelations(){
 const raw=root.AGU_LEGAL_RELATIONS?.entries||[];
 const valid=new Set(byUnit.keys());
 const unique=new Set();
 return raw.filter(x=>{
  if(!x||!valid.has(x.deviceId)||!['norma','jurisprudencia','questao'].includes(x.kind)||!x.url?.startsWith('https://')||!['confirmado','parcial','pendente'].includes(x.sourceStatus))return false;
  const key=x.deviceId+'|'+x.kind+'|'+x.localizer;
  if(unique.has(key))return false;unique.add(key);return true;
 });
}
function relationCard(x){
 const status=x.sourceStatus==='confirmado'?'Confirmado pontualmente':x.sourceStatus==='parcial'?'Parcial · revalidar':'Pendente · não validado';
 return '<article class="agu-notice"><b>'+esc(x.title)+'</b><p>'+esc(x.summary)+'</p><p class="agu-muted">'+esc(x.localizer)+' · '+esc(x.topic)+'</p>'+
 (x.tribunal?'<p class="agu-muted">Tribunal: '+esc(x.tribunal)+' · '+esc(x.processo)+' · julgamento: '+esc(x.julgamento||'não informado')+' · publicação: '+esc(x.publicacao||'não verificada')+' · '+esc(x.precedentType||'classe pendente')+'</p>':'')+
 '<p class="agu-muted">Fonte: '+esc(x.sourceLot)+' · '+status+' · vínculo: '+esc(x.relationship)+' · consulta '+esc(x.verifiedAt)+'</p>'+
 (x.revalidationNeeded?'<p class="agu-muted">Atenção: requer conferência adicional de inteiro teor, efeitos ou alterações.</p>':'')+
 '<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Fonte oficial ↗</a></article>';
}
function notebookPanel(){
 const items=notebookItems(),valid=notebookValid(items),editing=items.find(x=>x.id===editingNotebook);
 if(!valid)return '<div class="agu-notice" role="alert">Os dados de “Para meu caderno” precisam de conferência. Preserve seu backup. Não haverá gravação ou descarte automático.</div>';
 const topics=[...new Set(articles.map(a=>a.topic).filter(Boolean))].sort();
 const option=(value,label,current)=>'<option value="'+esc(value)+'"'+(value===current?' selected':'')+'>'+esc(label)+'</option>';
 const selected=byUnit.get(state.unit),target=editing&&editing.origin==='leitor'?byUnit.get(editing.unitId):selected;
 const editingOrigin=editing?.origin==='flashcard_existente'?'Flashcard existente · '+esc(editing.cardLabel)+' · '+esc(editing.topic||'Sem tema curricular comprovado'):editing?.origin==='estudo_integrado'?'Estudo integrado · sessão '+esc(editing.sessionId)+' · '+esc(editing.topic):editing?.origin==='questao_verificada'?'Questão oficial verificada · '+esc(editing.questionLabel)+' · '+esc(editing.topic||'Sem tema curricular comprovado'):esc(target?.article.law.title||'')+' · '+esc(target?.article.label||'')+' · '+esc(target?.clause.label||'')+' · '+esc(target?.article.topic||'Sem tema curricular comprovado');
 let s='<div class="agu-ctx-box agu-paper-notebook"><h4>Para meu caderno físico</h4><p class="agu-muted">Marque só o que deseja recuperar e escrever à mão depois. Não altera sessões, revisões nem agenda.</p>'+
 '<p class="agu-muted">Origem: '+editingOrigin+'</p>'+
 '<label for="agu-caderno-brief">'+(editing?'Editar pergunta ou ponto para anotar':'Dúvida, distinção ou pergunta breve')+'</label><textarea id="agu-caderno-brief" maxlength="450" rows="4" placeholder="O que preciso distinguir, resolver ou memorizar?">'+esc(editing?.prompt||'')+'</textarea>'+
 '<button type="button" class="agu-primary" id="agu-caderno-save" onclick="AGULegal.notebookSave()">'+(editing?'Salvar edição':'Guardar para meu caderno')+'</button>'+
 (editing?'<button type="button" class="agu-light" onclick="AGULegal.notebookCancel()">Cancelar edição</button>':'')+
 '<p class="agu-muted" role="status" aria-live="polite">'+esc(notebookMessage)+'</p></div>'+
 '<section class="agu-ctx-box" aria-label="Lista de marcações para o caderno"><h4 id="agu-caderno-list" tabindex="-1">Marcações salvas ('+items.length+'/'+NOTEBOOK_MAX+')</h4>'+
 '<label for="agu-caderno-filter-topic">Filtrar por tema curricular</label><select id="agu-caderno-filter-topic" onchange="AGULegal.notebookFilter(\'tema\',this.value)">'+option('todos','Todos os temas',notebookTopic)+option('sem_tema','Sem tema documentado',notebookTopic)+topics.map(t=>option(t,t,notebookTopic)).join('')+'</select>'+
 '<label for="agu-caderno-filter-status">Filtrar por estado</label><select id="agu-caderno-filter-status" onchange="AGULegal.notebookFilter(\'estado\',this.value)">'+[['pendente','Pendentes'],['anotado','Anotadas'],['dispensado','Dispensadas'],['todos','Todos os estados']].map(([id,label])=>option(id,label,notebookStatus)).join('')+'</select>';
 const shown=items.filter(x=>(notebookStatus==='todos'||x.status===notebookStatus)&&(notebookTopic==='todos'||(notebookTopic==='sem_tema'?x.topic===null:x.topic===notebookTopic))).slice().reverse();
 if(!shown.length)s+='<p class="agu-muted">Nenhuma marcação encontrada para estes filtros.</p>';
 for(const x of shown){
  const ref=byUnit.get(x.origin==='estudo_integrado'?x.deviceId:x.unitId),id=esc(x.id),study=x.origin==='estudo_integrado',question=x.origin==='questao_verificada',flash=x.origin==='flashcard_existente';
  const originLabel=flash?'Flashcard existente · '+esc(x.cardLabel):question?'Questão oficial verificada · '+esc(x.questionLabel):study?'Estudo integrado · '+esc(x.deviceId)+' · sessão '+esc(x.sessionId):esc(ref?.article.law.title)+' · '+esc(ref?.article.label)+' · '+esc(ref?.clause.label);
  s+='<article class="agu-notice agu-paper-item"><p><b>'+esc(x.prompt)+'</b></p><p class="agu-muted">'+originLabel+'<br>'+esc(x.topic||'Sem tema documentado')+' · '+esc(x.status)+' · '+esc(x.createdAt.slice(0,10))+'</p>'+
  (notebookCanOpenOrigin(x.id)?'<div class="agu-paper-actions"><button type="button" class="agu-light" onclick="AGULegal.notebookOrigin(\''+id+'\')">'+(flash?'Abrir flashcard de origem':question?'Abrir questão de origem':study?'Retomar sessão de origem':'Abrir origem')+'</button>':'<p class="agu-muted">'+(flash?'Flashcard indisponível nesta versão; referência preservada.':question?'Questão indisponível nesta versão; referência preservada.':'Sessão de origem não disponível para retomada; referência preservada.')+'</p><div class="agu-paper-actions">')+
  '<button type="button" class="agu-light" onclick="AGULegal.notebookEdit(\''+id+'\')">Editar</button>'+
  (x.status!=='anotado'?'<button type="button" class="agu-light" onclick="AGULegal.notebookSetStatus(\''+id+'\',\'anotado\')">Marcar como anotado</button>':'')+
  (x.status!=='dispensado'?'<button type="button" class="agu-light" onclick="AGULegal.notebookSetStatus(\''+id+'\',\'dispensado\')">Dispensar</button>':'')+
  (x.status!=='pendente'?'<button type="button" class="agu-light" onclick="AGULegal.notebookSetStatus(\''+id+'\',\'pendente\')">Manter pendente</button>':'')+'</div></article>';
 }
 return s+'</section>';
}
// Vínculos editoriais entre artigos: os IDs apontam para dispositivos existentes no acervo.
const articleLinks=[
 ['CF88:art131:caput','LC73:art1:caput','A lei orgânica detalha a representação da União e a consultoria do Executivo.'],
 ['CF88:art131:caput','LC73:art4:caput','Compare as funções da instituição com as atribuições do Advogado-Geral da União.'],
 ['CF88:art131:caput','L9028:art21:texto','Atuação das carreiras na representação e no assessoramento jurídico.'],
 ['CF88:art131:caput','L9028:art22:texto','Compare a representação da União com a hipótese específica de defesa judicial de agentes públicos.'],
 ['LC73:art1:caput','L9028:art22:texto','A atribuição geral da AGU não se confunde com a defesa de agentes por atos funcionais de interesse público.'],
 ['L9028:art21:texto','L9028:art22:texto','O art. 21 trata da atuação das carreiras; o art. 22, da representação judicial em hipóteses específicas.']
];
const articleXrefs=new Map();
function addArticleXref(from,to,why){
 const src=byUnit.get(from),dst=byUnit.get(to);
 if(!src||!dst||src.article.id===dst.article.id)return;
 const items=articleXrefs.get(src.article.id)||[];
 if(items.some(x=>x.to===to))return;
 articleXrefs.set(src.article.id,[...items,{to,why,dst}]);
}
for(const [a,b,why] of articleLinks){addArticleXref(a,b,why);addArticleXref(b,a,why);}
const editalAU='https://cdn.cebraspe.org.br/concursos/AGU_22_ADVOGADO/arquivos/ED_1_2022_AGU_ADVOGADO_ABERTURA.PDF';
const l13327='https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/lei/l13327.htm#art37';
const editalRefs=[
 {units:['CF88:art131:caput','LC73:art1:caput','L9028:art21:texto'],page:2,scope:'Descrição do cargo',note:'Cita o art. 131 da Constituição, a LC 73/1993, o art. 21 da Lei 9.028/1995 e o art. 37 da Lei 13.327/2016. A descrição do cargo traz 2019 por lapso; a lei oficial é de 2016.',external:[['Lei 13.327/2016 · Art. 37 (Planalto)',l13327]]},
 {units:['LC73:art1:caput','LC73:art4:caput','CF88:art131:caput'],page:41,scope:'Programa · itens 1 a 3',note:'Organização, competências e atuação consultiva. O programa cita a LC 73/1993 como diploma; não individualiza aqui os arts. 1º e 4º.'},
 {units:['L9028:art22:texto'],page:41,scope:'Programa · item 4',note:'Menciona expressamente o art. 22 da Lei 9.028/1995 para representação de agentes públicos.'},
 {units:['L9469:art1:caput','L13140:art32:texto','DL4657:art26:caput'],page:41,scope:'Programa · item 5',note:'O programa cita Lei 9.469/1997, Lei 13.140/2015, CPC e LINDB como diplomas. Os artigos aqui são pontos de leitura, não números indicados pelo item.'},
 {units:['LC73:art40:caput','LC73:art41:caput','LC73:art42:caput'],page:42,scope:'Programa · item 8',note:'Cita os arts. 40 a 42 da LC 73/1993 e os arts. 20 e 21 do Decreto 9.830/2019 para o tema dos pareceres.'}

];
function legalHref(id,origin=''){
 const x=byUnit.get(id);if(!x)return '';
 const encode=encodeURIComponent;
 return '?abrir=lei&norma='+encode(x.article.law.id)+'&dispositivo='+encode(id)+'&painel=texto'+(origin&&origin!==id?'&origem='+encode(origin):'');
}
function originOfReading(){
 if(!root.location?.search||typeof URLSearchParams!=='function')return '';
 const q=new URLSearchParams(root.location.search);
 const origin=q.get('origem'),current=q.get('dispositivo');
 return q.get('abrir')==='lei'&&byUnit.has(current)&&byUnit.get(current).article.law.id===q.get('norma')&&byUnit.has(origin)&&origin!==current?origin:'';
}
const shortLawNames={CF88:'Constituição Federal',LC73:'LC 73/1993',L9028:'Lei 9.028/1995'};
function articleLabel(a){return (shortLawNames[a.law.id]||a.law.title)+' · '+a.label}
function returnToOrigin(){
 const id=originOfReading(),ref=byUnit.get(id);
 return ref?'<p class="agu-reading-origin"><a class="agu-light" href="'+esc(legalHref(id))+'">← Voltar à norma de origem</a> <span>'+esc(articleLabel(ref.article))+' · '+esc(ref.clause.label)+'</span></p>':'';
}
const articleNo=String.raw`([0-9]+(?:\.[0-9]{3})*)[º°]?(?:\s*[-–]\s*([a-z]{1,3})\b)?`;
const internalCite=new RegExp(String.raw`\bart(?:igo)?\.?\s+`+articleNo+String.raw`\s+(?:dest[ae]\s+(?:lei(?:\s+complementar)?|constituição|código|decreto(?:-lei)?)|do\s+presente\s+código)\b`,'gi');
const externalCite=new RegExp(String.raw`\bart(?:igo)?\.?\s+`+articleNo+String.raw`\s+d[ao]\s+(?:(Constituição\s+Federal)\b|(Lei\s+Complementar|Decreto-Lei|Lei)\s+(?:n[.º°o]*\s*)?(\d+(?:\.\d{3})*))`,'gi');
function textualReferences(a){
 if(a.law.contentImport==='mirror_unverified')return [];
 const found=new Map();
 for(const c of a.clauses){
  if(c.textStatus&&c.textStatus!=='active_in_source')continue;
  const t=c.text;if(typeof t!=='string')continue;
  for(const [re,external] of [[internalCite,false],[externalCite,true]])for(const m of t.matchAll(re)){
   if(!external&&c.foreignAmendmentQuote===true)continue; // «desta lei» pertence ao diploma alterado, não ao que o cita.
   const kind=m[4]?.toLowerCase(),law=!external?a.law.id:m[3]?'CF88':(kind==='lei complementar'?'LC':kind==='decreto-lei'?'DL':'L')+m[5].replace(/\./g,'');
   // A redação de 1976 remete à Constituição da época, não à CF/88.
   if(c.id==='L4320:art59:p1'&&law==='CF88'&&m[1]==='67')continue;
   const dst=byId.get(law+':art'+m[1].replace(/\./g,'')+(m[2]?'-'+m[2].toUpperCase():''));
   if(!dst||dst.id===a.id)continue;
   const to=(dst.clauses.find(x=>x.id.endsWith(':caput'))||dst.clauses[0])?.id;
   if(!to)continue;
   const known=found.get(to)||{to,dst,from:new Set()};known.from.add(c.label);found.set(to,known);
  }
 }
 return [...found.values()];
}
function sourceReferences(a){
 const textual=textualReferences(a);
 const edital=editalRefs.filter(x=>x.units.some(u=>byUnit.get(u)?.article.id===a.id));
 if(!textual.length&&!edital.length)return '';
 const origin=originOfReading()||state.unit;
 return '<section class="agu-ctx-box agu-source-refs" aria-label="Remissões e edital">'+
 (textual.length?'<h4>Remissões no texto da norma</h4><p class="agu-muted">Referências explícitas com destino disponível no leitor. A citação não confirma vigência ou aplicação.</p><ul>'+textual.map(x=>'<li><a href="'+esc(legalHref(x.to,origin))+'">'+esc(articleLabel(x.dst))+'</a><p class="agu-muted">Origem: '+esc([...x.from].join(', '))+'</p></li>').join('')+'</ul>':'')+
 (edital.length?'<h4>Edital histórico · Advogado da União 2022</h4>'+edital.map(x=>'<div class="agu-notice"><strong>'+esc(x.scope)+'</strong><p>'+esc(x.note)+'</p><a href="'+editalAU+'#page='+x.page+'" target="_blank" rel="noopener noreferrer">Abrir edital oficial · p. '+x.page+' ↗</a>'+
 x.units.map(u=>byUnit.get(u)?.article.id!==a.id&&byUnit.has(u)?'<p><a href="'+esc(legalHref(u,origin))+'">'+esc(articleLabel(byUnit.get(u).article))+'</a></p>':'').join('')+
 (x.external||[]).map(([name,url])=>'<p><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a></p>').join('')+'</div>').join(''):'')+'</section>';
}
function articleReferences(a){
 const items=articleXrefs.get(a.id);if(!items?.length)return '';
 const names={CF88:'Constituição Federal',LC73:'LC 73/1993',L9028:'Lei 9.028/1995'};
 return '<section class="agu-ctx-box agu-article-refs" aria-labelledby="agu-article-refs-title"><h4 id="agu-article-refs-title">Artigos relacionados</h4><p class="agu-muted">Leitura cruzada do artigo. Cada link abre o dispositivo indicado.</p><ul>'+items.map(({to,why,dst})=>{
  const {law,label}=dst.article;
  return '<li><a href="'+esc(legalHref(to,originOfReading()||state.unit))+'">'+esc((names[law.id]||law.title)+' · '+label)+'</a><p>'+esc(why)+'</p></li>';
 }).join('')+'</ul></section>';
}
function related(a){
 const c=byUnit.get(state.unit)?.clause;
 const matching=getRelations().filter(x=>x.deviceId===state.unit);
 const norm=matching.filter(x=>x.kind==='norma'),juris=matching.filter(x=>x.kind==='jurisprudencia'),questions=matching.filter(x=>x.kind==='questao');
 const cards=(Array.isArray(root.AGU_AUD03_CARDS)?root.AGU_AUD03_CARDS:[]).filter(x=>x.code===a.topic);
 let s='<p class="agu-muted">Dispositivo: '+esc(c?.label||a.label)+' · '+esc(a.topic||'Leitura livre, sem vínculo curricular')+' · relações estritamente vinculadas à unidade selecionada.</p>';
 if(state.tab==='juris')s+=juris.length?'<p class="agu-muted">'+juris.length+' referência(s) jurisprudencial(is) com proveniência documental.</p>'+juris.map(relationCard).join(''):'<div class="agu-notice">Não há jurisprudência indexada com segurança para esta subdivisão. A ausência de vínculo não significa inexistência de julgados.</div>';
 if(state.tab==='questoes')s+=(root.AGUQuestions18?.panel(state.unit)||'<div class="agu-notice">Acervo de questões indisponível.</div>')+(questions.length?questions.map(relationCard).join(''):'');
 if(state.tab==='caderno')s+=a.topic?(root.AGUCaderno?.panel({deviceId:state.unit,topic:a.topic})||'<div class="agu-notice">Caderno contextual indisponível.</div>'):'<div class="agu-notice">Vínculo curricular ainda não documentado. Use Comentários para anotar este dispositivo durante a leitura.</div>';
 if(state.tab==='estudo')s+=root.AGUStudy?.html(state.unit)||'<div class="agu-notice">Módulo Estudo Integrado indisponível.</div>';
 if(state.tab==='flashcards')s+=cards.length?'<p>'+cards.length+' cartões autorais relacionados ao tópico '+esc(a.topic)+' (associação temática, não especificamente ao parágrafo).</p>'+cards.map(x=>'<div class="agu-notice"><b>'+esc(x.front)+'</b><p class="agu-muted">'+esc(x.source)+' · '+esc(x.audit?.lot||'origem autoral')+'</p></div>').join('')+'<button class="agu-primary" onclick="setView(\'review\')">Abrir Revisão Inteligente</button>':'<div class="agu-notice">Nenhum cartão publicado associado a este tópico.</div>';
 if(state.tab==='comentarios')s+='<label><b>Comentário pessoal deste dispositivo</b><textarea id="agu-legal-note" placeholder="Anotação privada, hipótese ou dúvida">'+esc(state.notes[state.unit]||'')+'</textarea></label><button id="agu-save-note" class="agu-primary" onclick="AGULegal.note(true)">Salvar anotação</button><p class="agu-muted">Comentários armazenados somente neste navegador.</p>';
 if(state.tab==='para_caderno')s+=notebookPanel();
 if(state.tab==='juris'||state.tab==='questoes')s+='<h4>Complementos normativos</h4>'+(norm.length?norm.map(relationCard).join(''):'<p class="agu-muted">Nenhuma evidência normativa complementar ligada a esta subdivisão.</p>');
 return s;
}
function page(){
if(!articles.length)return '<div class="card">Corpus normativo indisponível. Consulte a publicação.</div>';
const a=current(),pos=a.law.articles.findIndex(x=>x.id===a.id);
const largeLaw=a.law.articles.length>120;
const start=largeLaw?Math.max(0,Math.min(pos-24,a.law.articles.length-49)):0;
const visibleArticles=largeLaw?a.law.articles.slice(start,start+49):a.law.articles;
const usedDivisions=new Set(a.law.articles.flatMap(x=>x.structurePath||[]));
const divisions=(a.law.structure||[]).filter(n=>usedDivisions.has(n.id));
const option=(id,label,selected)=>'<option value="'+esc(id)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';
const matterBadges=law=>(lawMatters[law.id]||['Sem classificação']).map(m=>'<span class="agu-matter-badge">'+esc(m)+'</span>').join('');
const availableLaws=laws.filter(l=>lawMatter==='Todas'||(lawMatters[l.id]||[]).includes(lawMatter));
const activeInFilter=availableLaws.some(l=>l.id===a.law.id);

const ec143Pages=Object.freeze({'CF88:art17':1,'CF88:art37':1,'CF88:art100':1,'CF88:art109':1,'CF88:art149':1,'CF88:art164-B':1,'CF88:art164-C':1,'CF88:art165-A':1,'CF88:art165-B':1,'CF88:art166':2,'CF88:art175-A':2,'CF88:art195':2,'CF88:art212-A':2,'CF88:adct126':3,'CF88:adct126A':3});
function legalSourceLinks(a,unit){
 const official=a.id.startsWith('CF88:adct')&&a.law.sourceAdct?a.law.sourceAdct:a.law.source;
 const ec=a.law.fullCf88Edition==='EC143', number=ec?ec143Pages[a.id]:null;
 const continuation=a.id==='CF88:art165-B'&&/^CF88:art165-B:(?:VII|VIII|IX|X|p[1-3](?::[IVX]+)?)$/.test(unit);
 const page=number&&(continuation?2:number);
 const anchor=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
 const base=anchor(official,ec?'Abrir edição-base da Câmara (EC 142)':'Abrir texto oficial completo da norma');
 const detail=page?' · '+anchor('https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?jornal=613&pagina='+page+'&data=13/12/2026&totalArquivos=3','Alteração oficial da EC 143 (DOU 233-F, p. '+page+')'):'';
 return '<p>'+base+detail+'</p>';
}
const statusLabel=l=>l.contentImport==='official_snapshot'?'texto da fonte oficial':l.contentImport==='mirror_unverified'?'espelho não cotejado':l.contentCoverage==='integral'?'texto integral conferido':'seleção parcial';
const matterControls='<div class="agu-matter-options" role="group" aria-label="Filtrar normas por matéria">'+matterNames.map(m=>{
 const count=m==='Todas'?laws.length:laws.filter(l=>(lawMatters[l.id]||[]).includes(m)).length;
 return '<button type="button" class="agu-matter-option" aria-pressed="'+(m===lawMatter)+'" onclick="AGULegal.filterLawMatter(\''+esc(m)+'\')">'+esc(m)+' <span aria-hidden="true">('+count+')</span></button>';
}).join('')+'</div>';
const lawOptions=(activeInFilter?'':'<option value="" disabled selected>Selecione uma norma nesta matéria</option>')+availableLaws.map(l=>option(l.id,l.title+' · '+statusLabel(l),l.id===a.law.id)).join('');
const navigation='<div class="agu-law-navigation"><details id="agu-law-picker"'+(lawPickerOpen?' open':'')+'><summary>Escolher norma · '+esc(a.law.title)+'</summary><p class="agu-muted">Filtre por matéria e escolha um diploma. Apenas um texto será aberto.</p>'+matterControls+'<p class="agu-matter-result" role="status" aria-live="polite">'+availableLaws.length+' norma(s) em '+esc(lawMatter)+'.</p><label for="agu-law-select">Abrir uma norma<select id="agu-law-select" onchange="AGULegal.openLaw(this.value)">'+lawOptions+'</select></label><p class="agu-muted">Matérias são etiquetas de navegação, não vínculos curriculares certificados.</p></details>'+(divisions.length?'<label>Ir à divisão da norma<select id="agu-chapter-select" onchange="AGULegal.chapter(this.value)">'+divisions.map(n=>option(n.id,n.label,a.structurePath?.at(-1)===n.id)).join('')+'</select></label>':'<p class="agu-muted">Norma sem divisões formais; navegue pelos artigos.</p>')+'<form onsubmit="event.preventDefault();AGULegal.gotoArticle(this.elements.number.value)"><label for="agu-law-jump">Ir diretamente ao artigo</label><div class="agu-law-jump"><input id="agu-law-jump" name="number" placeholder="Ex.: 489 ou 1.228-A" autocomplete="off"><button class="agu-light" type="submit">Abrir artigo</button></div><small id="agu-law-jump-feedback" role="status" aria-live="polite"></small></form>'+(a.law.contentCoverage==='integral'?'<div><button class="agu-light" onclick="AGULegal.boundary(false)">Primeiro artigo da norma</button><button class="agu-light" onclick="AGULegal.boundary(true)">Último artigo da norma</button></div>':'')+'</div>';
let nav='<section class="agu-pane agu-index"><h3>Estrutura normativa</h3>'+ (root.AGUConsolidation?.searchPanel()||'') + (root.AGUConsolidation?.settings()||'') + navigation +'<label for="agu-law-filter">Filtrar artigos deste trecho</label><input id="agu-law-filter" aria-label="Filtrar artigos deste trecho" placeholder="Filtrar os artigos exibidos" oninput="AGULegal.filter(this.value)"><p class="agu-muted">Busca apenas nos artigos exibidos abaixo; use “Ir diretamente ao artigo” para outros números.</p>';
nav+='<h4>'+esc(a.law.title)+'</h4><p class="agu-muted">'+(largeLaw?'Artigos '+(start+1)+'–'+(start+visibleArticles.length)+' de '+a.law.articles.length+'; use o número ou a divisão para ir a outro trecho.':a.law.articles.length+' artigos disponíveis nesta norma.')+'</p>';
for(const x of visibleArticles)nav+='<button class="agu-index-entry '+(x.id===a.id?'selected':'')+'" data-search="'+esc((x.label+' '+x.topic+' '+a.law.title).toLowerCase())+'" onclick="AGULegal.article(\''+esc(x.id)+'\',true)">'+esc(x.label)+' · '+esc(x.topic||'Leitura livre')+'</button>';
nav+='</section>';
let mid='<section class="agu-pane agu-document"><p class="agu-muted">'+esc(a.law.title)+' · '+esc(structureLabel(a))+'</p><div class="agu-selected-matters" role="group" aria-label="Matérias da norma (etiquetas editoriais)">'+matterBadges(a.law)+'</div><p class="agu-muted">Etiquetas da norma, sem certificação curricular dos artigos.</p><h2 tabindex="-1">'+esc(a.label)+'</h2><button class="agu-light agu-change-law" type="button" onclick="AGULegal.showLawPicker()">Trocar norma</button><p class="agu-muted">Fonte: '+esc(a.law.sourceVersion)+' · referência de '+esc(a.law.checkedOn)+'</p>'+legalSourceLinks(a,state.unit)+''+(root.AGUConsolidation?.versionPanel(state.unit)||'');
if(a.law.contentImport==='mirror_unverified')mid+='<p class="agu-notice"><b>Texto de referência, ainda sem cotejo integral:</b> importado de espelho público do Planalto em 12/10/2026. Pode conter incorreções ou alterações posteriores. Para fundamentação jurídica, confira a fonte oficial. Não há vínculo curricular automático para estes artigos.</p>';
else if(a.law.contentImport==='official_snapshot')mid+='<p class="agu-notice"><b>Texto da fonte oficial importado em bloco.</b> A captura não certifica vigência ou aplicabilidade de cada dispositivo. Notas, vetos e revogações são apresentados como constam na fonte.</p>';
else if(a.law.contentCoverage==='partial')mid+='<p class="agu-muted">Norma parcialmente incorporada: a seleção de artigos não corresponde ao texto integral da norma.</p>';
if(a.law.contentCoverage==='integral')mid+='<p class="agu-notice"><b>Texto integral incorporado</b> · '+(a.law.fullCf88Edition==='EC143'?'CF e ADCT: edição Câmara até a EC 142/2026, atualizada pelo delta do DOU da EC 143/2026. Para ir ao Ato, informe, por exemplo, “ADCT 140”. ':a.law.fullCf88Edition?'CF e ADCT na edição da Câmara até a EC 142/2026. Para ir ao Ato, informe, por exemplo, “ADCT 140”. ':'' )+(divisions.length?'Navegue pelos capítulos no Índice ou avance artigo a artigo.':'Navegue pelo índice de artigos ou avance artigo a artigo.')+' Cotejo textual completo; auditoria jurídica não certificada.</p>';
if(a.id===a.law.articles[0].id&&a.law.frontMatter)mid+='<details><summary>Ementa e preâmbulo</summary>'+a.law.frontMatter.map(t=>'<p>'+esc(t)+'</p>').join('')+(a.law.frontMatterEditorialNotes||[]).map(n=>'<p class="agu-muted">Nota editorial da ementa: '+esc(n.text)+'</p>').join('')+'</details>';
if(ec142Links[a.id])mid+='<div class="agu-notice"><b>Alteração pela EC 142/2026.</b><p>'+(a.law.fullCf88Edition?'A redação desta edição já incorpora a emenda. ':'Este recorte foi publicado antes da emenda. '+(a.id==='CF88:art22'?'O inciso XXII abaixo é a redação anterior. ':''))+'<a href="ec-142-2026.html#cf-'+ec142Links[a.id]+'">Ver a alteração neste artigo</a>.</p></div>';
for(const note of a.sourceNotices||[])mid+='<div class="agu-notice"><b>Ressalva da fonte</b><p>'+esc(note.text)+'</p><a href="'+esc(note.url)+'" target="_blank" rel="noopener noreferrer">Conferir ressalva na fonte oficial</a></div>';
if(a.excerpt)mid+='<div class="agu-notice"><b>Recorte normativo:</b> '+esc(a.excerptNote||'O artigo está parcialmente reproduzido; consulte a íntegra na fonte oficial.')+'</div>';
mid+='<div class="agu-paper-context"><span>Dispositivo selecionado: <b>'+esc(byUnit.get(state.unit)?.clause.label||a.label)+'</b></span><button class="agu-primary" type="button" onclick="AGULegal.tab(\'para_caderno\',true)">Para meu caderno</button></div>';
for(const c of a.clauses)mid+='<div class="agu-unit '+(state.unit===c.id?'selected':'')+'" role="button" tabindex="0" onclick="AGULegal.unit(\''+esc(c.id)+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();AGULegal.unit(\''+esc(c.id)+'\',true)}"><b>'+esc(c.label)+'</b>'+(c.textStatus==='declared_unconstitutional_in_source'?'<p class="agu-notice"><b>Declarado inconstitucional segundo a fonte.</b> Texto preservado para consulta documental; não apresentado como comando vigente. Alcance da decisão não auditado nesta sprint.</p>':c.textStatus==='revoked_in_source'?'<p class="agu-notice"><b>Revogado segundo a fonte.</b> Texto histórico, não apresentado como comando vigente.</p>':c.textStatus==='suspended_in_source'?'<p class="agu-notice"><b>Execução suspensa segundo a fonte.</b> Texto preservado para consulta documental.</p>':c.textStatus==='future_in_source'?'<p class="agu-notice"><b>Vigência futura.</b> Não apresentado como comando vigente na data da edição.</p>':'')+'<p>'+ (a.law.contentImport==='official_snapshot'?esc(c.text).replace(/\n/g,'</p><p>'):esc(c.text))+'</p>'+(c.textStatus==='veto_placeholder'?'<small>Marcador de veto da fonte; não é comando normativo.</small>':'')+(c.editorialNotes||[]).map(n=>'<p class="agu-muted">Nota editorial da fonte: '+esc(n.text)+'</p>').join('')+'</div>';
if(a.priorStudyNotes?.length)mid+='<details class="agu-prior-study-notes"><summary>Notas de estudo e cotejos anteriores</summary>'+a.priorStudyNotes.map(n=>'<p class="agu-muted">'+esc(n.text)+' <a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer">Fonte da nota de estudo</a></p>').join('')+'</details>';
if(a.id===a.law.articles.at(-1).id&&a.law.closingMatter)mid+='<div class="agu-notice"><b>Fecho da norma</b>'+a.law.closingMatter.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
mid+='<div><button class="agu-light agu-step-prev" '+(pos===0?'disabled':'')+' onclick="AGULegal.step(-1,true)">← Artigo anterior</button><button class="agu-light agu-step-next" '+(pos===a.law.articles.length-1?'disabled':'')+' onclick="AGULegal.step(1,true)">Próximo artigo →</button></div></section>';
let aside='<section class="agu-pane agu-related">'+(root.AGUConsolidation?.metricPanel()||'')+'<h3>Relacionados ao dispositivo</h3>'+articleReferences(a)+sourceReferences(a)+'<div class="agu-tabs">'+tabs.map(([key,label])=>'<button aria-pressed="'+(state.tab===key)+'" onclick="AGULegal.tab(\''+key+'\',true)">'+label+'</button>').join('')+'</div>'+related(a)+'<p class="agu-muted">Origem das normas: fonte oficial. Relações individuais com jurisprudência e provas exigem revisão da Auditoria 03.</p><button class="agu-light" onclick="AGULegal.exportData()">Exportar comentários</button></section>';
return '<div id="agu-reader" style="--agu-legal-font:'+(root.AGUConsolidation?.peek()?.size||100)+'%" data-law="'+esc(a.law.id)+'" data-mobile="'+esc(state.mobile)+'"><div class="top"><div><button type="button" class="agu-reader-back agu-light" onclick="setView(\'library\')">← Voltar ao acervo</button><div class="eyebrow">AGU · LEITOR JURÍDICO</div><h1>Legislação contextualizada</h1><div class="muted">Uma norma por vez · fonte identificada · conferência transparente</div><p><a href="ec-142-2026.html">EC 142/2026: Segurança Pública</a></p><p class="agu-reader-location">'+esc(a.law.title)+' · '+esc(a.label)+'</p>'+returnToOrigin()+'</div></div><div class="agu-mobile" role="group" aria-label="Seções do leitor"><button type="button" aria-pressed="'+(state.mobile==='index')+'" onclick="AGULegal.mobile(\'index\',true)">Índice</button><button type="button" aria-pressed="'+(state.mobile==='text')+'" onclick="AGULegal.mobile(\'text\',true)">Texto legal</button><button type="button" aria-pressed="'+(state.mobile==='related')+'" onclick="AGULegal.mobile(\'related\',true)">Relacionados</button></div><div class="agu-columns">'+nav+mid+aside+'</div></div>';
}
const css='.agu-s17-search{margin:8px 0 14px}.agu-s17-fields{display:grid;gap:8px;padding:10px 0}.agu-s17-fields label,.agu-s17-settings label{display:block;font-size:12px;color:#425c64}.agu-s17-fields input,.agu-s17-fields select,.agu-s17-settings select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #c8d8dd;border-radius:8px;background:#fff;color:#223840;margin-top:4px}.agu-s17-results{overflow:auto;max-height:350px}.agu-s17-result{display:block;text-align:left;width:100%;padding:10px;margin:5px 0;border:1px solid #d3e3e6;border-radius:8px;background:#f6fafb;color:#223840}.agu-s17-result small{display:block;color:#425c64;margin-top:3px;line-height:1.4}.agu-document .agu-unit p{font-size:var(--agu-legal-font,100%)}.agu-document .agu-unit{overflow-wrap:anywhere}.agu-related .agu-ctx-box input[type=file]{display:none}.agu-index-entry[hidden]{display:none}.agu-law-navigation{display:grid;gap:10px;margin-bottom:14px}.agu-law-navigation label{display:block;font-size:12px;color:#425c64}.agu-law-navigation select{max-width:100%;width:100%;box-sizing:border-box;padding:10px;border:1px solid #c8d8dd;border-radius:8px;background:#fff;color:#223840;margin-top:4px}.agu-law-navigation button{margin:3px 0;min-height:44px}.agu-index input{box-sizing:border-box}@media(max-width:1100px){.agu-s17-result{min-height:48px}.agu-mobile button{min-height:46px}.agu-tabs button{min-height:42px}}.agu-ctx-box{border-top:1px solid #e0e9eb;padding:12px 0;margin-top:12px}.agu-ctx-box input,.agu-ctx-box select,.agu-ctx-box textarea{width:100%;box-sizing:border-box;padding:10px;margin:5px 0 10px;border:1px solid #c9d6da;border-radius:8px;background:#fff;color:#203942}.agu-ctx-box label{display:block;font-size:13px;font-weight:600;margin:6px 0}.agu-ctx-body{white-space:pre-wrap;overflow-wrap:anywhere}.agu-related a{overflow-wrap:anywhere}.agu-ctx-box button{margin:4px 5px 5px 0}.agu-ctx-box .hidden{display:none}.agu-columns{display:grid;grid-template-columns:minmax(180px,220px) minmax(300px,1fr) minmax(250px,310px);gap:14px;align-items:start}.agu-pane{background:#fff;border:1px solid #dce4e8;border-radius:12px;padding:17px;min-width:0}.agu-index,.agu-related{position:sticky;top:10px;max-height:80vh;overflow-y:auto}.agu-index input{width:100%;padding:10px;border:1px solid #d3dfe4;border-radius:8px}.agu-index-entry{width:100%;text-align:left;display:block;background:#f6f9fa;border:0;border-radius:7px;padding:9px;margin:4px 0}.agu-unit{border-left:3px solid #d7e3e6;padding:12px;line-height:1.65;margin:9px 0;cursor:pointer}.agu-unit.selected,.agu-index-entry.selected{background:#e5f5f2;border-color:#16747a}.agu-unit p{margin:6px 0}.agu-document h2{font-family:Georgia,serif;font-size:25px}.agu-muted{color:#607985;font-size:13px;line-height:1.5}.agu-notice{background:#f0f6f7;padding:11px;border-left:3px solid #77a5a8;border-radius:6px;margin:10px 0}.agu-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}.agu-tabs button,.agu-light,.agu-mobile button{padding:9px;border-radius:7px;border:1px solid #d3e0e4;background:#f4f8f9}.agu-tabs button[aria-pressed=true],.agu-primary{background:#156b70;color:white;padding:10px;border-radius:8px}.agu-related textarea{width:100%;min-height:130px;padding:10px;border:1px solid #ccdadd;border-radius:8px}.agu-mobile{display:none}.agu-paper-context{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px;background:#f0f6f7;border-radius:8px}.agu-paper-context button,.agu-paper-actions button{min-height:44px;cursor:pointer}.agu-paper-notebook textarea,.agu-paper-notebook select{max-width:100%;box-sizing:border-box}.agu-paper-actions{display:flex;flex-wrap:wrap;gap:4px}.agu-paper-item{overflow-wrap:anywhere}.agu-paper-item button{white-space:normal}.agu-paper-notebook .agu-primary{min-height:44px;cursor:pointer}@media(max-width:1100px){.agu-columns{display:block}.agu-pane{margin-bottom:12px}.agu-index,.agu-related{position:static;max-height:none}.agu-mobile{display:flex;gap:7px;margin:12px 0}.agu-mobile button{flex:1}#agu-reader[data-mobile=text] .agu-index,#agu-reader[data-mobile=text] .agu-related,#agu-reader[data-mobile=index] .agu-document,#agu-reader[data-mobile=index] .agu-related,#agu-reader[data-mobile=related] .agu-document,#agu-reader[data-mobile=related] .agu-index{display:none}}';
const codeCss='.agu-law-navigation details{border:1px solid #c8d8dd;border-radius:8px;padding:10px}.agu-law-navigation summary{cursor:pointer;font-weight:600;line-height:1.5;overflow-wrap:anywhere}.agu-law-navigation summary:focus-visible,.agu-change-law:focus-visible,.agu-matter-option:focus-visible{outline:3px solid #15777b;outline-offset:3px}.agu-law-navigation details label{margin-top:10px}.agu-law-jump{display:flex;gap:7px;flex-wrap:wrap;align-items:center}.agu-law-jump input{min-width:0;flex:1 1 120px;max-width:100%;box-sizing:border-box;padding:10px;border:1px solid #c8d8dd;border-radius:8px}.agu-law-jump button{flex:0 0 auto}.agu-law-navigation small[role=status]{display:block;line-height:1.4;color:#425c64}.agu-matter-options{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.agu-matter-option{min-height:44px;max-width:100%;white-space:normal;text-align:left;border:1px solid #6a898e;border-radius:20px;background:#f4f8f9;color:#23464c;padding:7px 11px;cursor:pointer}.agu-matter-option[aria-pressed=true]{background:#155f65;color:#fff;border-color:#155f65}.agu-matter-result{font-size:13px;color:#375860;margin:6px 0}.agu-selected-matters{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.agu-matter-badge{font-size:12px;font-weight:650;color:#165d64;background:#e3f4f3;border:1px solid #8cbfba;padding:4px 9px;border-radius:999px;line-height:1.4}#agu-reader[data-law=L10406] .agu-unit p,#agu-reader[data-law=L13105] .agu-unit p{white-space:pre-line}';
// Zoom textual de 200% não pode expandir a largura mínima do botão "Relacionados".
const reflowCss=`
.agu-reading-origin a{display:inline-flex;align-items:center;min-height:44px;font-weight:650;white-space:normal}.agu-reading-origin span{display:block;margin-top:4px;overflow-wrap:anywhere}.agu-source-refs ul{padding-left:1.2em}.agu-source-refs li{padding:4px 0}.agu-source-refs a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;overflow-wrap:anywhere}

.agu-article-refs ul{list-style:none;padding:0;margin:0}.agu-article-refs li{border-top:1px solid #d5e3e6;padding:5px 0 8px}.agu-article-refs a{display:flex;align-items:center;min-height:44px;font-weight:650;text-decoration:underline;overflow-wrap:anywhere}.agu-article-refs li p{margin:0;overflow-wrap:anywhere}.agu-article-refs a:focus-visible{outline:3px solid #633c69;outline-offset:2px}
.agu-mobile button{min-width:0;white-space:normal;overflow-wrap:anywhere}
#agu-reader .agu-reader-back{min-height:44px;margin-bottom:12px;font-weight:650}
#agu-reader .agu-reader-location{font-weight:650;color:#284b5a;font-size:14px;line-height:1.5;margin:9px 0 0;overflow-wrap:anywhere}
@media(max-width:1100px){
 #agu-reader .agu-mobile{position:sticky;top:0;z-index:5;gap:5px;padding:8px 2px;background:#f5f7f9;border-bottom:1px solid #d8e4e7}
 #agu-reader .agu-mobile button{min-height:48px;padding:9px 5px;line-height:1.35;color:#294957;font-weight:650;border:1px solid #aebfc6}
 #agu-reader .agu-mobile button[aria-pressed=true]{background:#155f65;border-color:#155f65;color:#fff}
 #agu-reader .agu-index-entry{min-height:44px;line-height:1.45;overflow-wrap:anywhere}
 #agu-reader .agu-tabs button{min-height:44px;white-space:normal;overflow-wrap:anywhere}
 #agu-reader .agu-document .agu-unit{padding:14px 12px;border-left-width:4px}
 #agu-reader .agu-document .agu-unit p{line-height:1.75}
 #agu-reader .agu-paper-context span{flex:1 1 160px;min-width:0;overflow-wrap:anywhere}
 #agu-reader .agu-law-jump button{white-space:normal}
}
@media(max-width:390px){#agu-reader .agu-mobile{gap:4px}#agu-reader .agu-mobile button{padding:8px 4px}}`;
// INTERFACE-AGU-003 — apresentação, sem mudança em corpus ou persistência.
const readerPlumCss=`
#agu-reader{--reader-accent:#633c69;--reader-ink:#29262d;--reader-muted:#5d535e;--reader-line:#e0d9df;--reader-wash:#f1e8f3;color:var(--reader-ink)}
#agu-reader .agu-pane{border-color:var(--reader-line);border-radius:14px}
#agu-reader .agu-muted,#agu-reader .agu-reader-location{color:var(--reader-muted)}
#agu-reader .agu-primary,#agu-reader .agu-tabs button[aria-pressed=true],#agu-reader .agu-matter-option[aria-pressed=true],#agu-reader .agu-mobile button[aria-pressed=true]{background:var(--reader-accent);border-color:var(--reader-accent);color:white}
#agu-reader a{color:var(--reader-accent);text-decoration:underline;text-underline-offset:2px}
#agu-reader .agu-matter-badge{background:var(--reader-wash);border-color:#c9b5cf;color:#543358}
#agu-reader .agu-index-entry.selected,#agu-reader .agu-unit.selected{background:var(--reader-wash);border-color:var(--reader-accent)}
#agu-reader .agu-unit{border-left-color:#d7cdd9}
#agu-reader .agu-notice,#agu-reader .agu-paper-context{background:#f5f2ef}
#agu-reader .agu-notice{border-left-color:#a58da8}
#agu-reader .agu-light,#agu-reader .agu-tabs button:not([aria-pressed=true]),#agu-reader .agu-mobile button:not([aria-pressed=true]){background:#fff;color:var(--reader-ink);border-color:#c9beca}
#agu-reader :focus-visible{outline:3px solid #87531e;outline-offset:3px}
#agu-reader .agu-document .agu-unit p{color:var(--reader-ink);line-height:1.75}
#agu-reader .agu-document .agu-unit.selected{border-left-color:var(--reader-accent)}
#agu-reader .agu-document .agu-step-prev,#agu-reader .agu-document .agu-step-next{min-height:44px;white-space:normal}
@media(max-width:1100px){
 #agu-reader .top{margin-bottom:12px}
 #agu-reader .agu-mobile{background:#f8f6f2;border-color:var(--reader-line);margin:8px 0 12px}
 #agu-reader .agu-mobile button{flex:1 1 0;min-width:44px;min-height:48px}
 #agu-reader .agu-pane{width:100%;padding:clamp(12px,3vw,24px);max-width:100%;overflow-wrap:anywhere}
 #agu-reader .agu-document h2{font-size:1.75rem;margin:12px 0}
 #agu-reader .agu-document .agu-unit{font-size:1.125em;padding:16px 12px}
 #agu-reader .agu-document .agu-unit p{line-height:1.8}
 #agu-reader .agu-muted{font-size:.875em}
 #agu-reader .agu-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));gap:8px}
 #agu-reader .agu-tabs button{min-height:48px}
 #agu-reader .agu-paper-context{padding:10px}
 #agu-reader .agu-paper-context button{max-width:100%;white-space:normal}
 #agu-reader .agu-document .agu-step-prev,#agu-reader .agu-document .agu-step-next{margin:3px 4px 3px 0;max-width:100%}
 #agu-reader .agu-index,#agu-reader .agu-related{overflow:visible}
}
`;
if(typeof document!=='undefined'&&!document.getElementById('agu-reader-style')){const e=document.createElement('style');e.id='agu-reader-style';e.textContent=css+codeCss+reflowCss+readerPlumCss;document.head.appendChild(e)}
root.AGULegal={page,article,openLaw,showLawPicker,filterLawMatter,gotoArticle,chapter,boundary,unit,tab,mobile,step,note,exportData,filter,notebookSave,notebookSaveStudy,notebookSaveQuestion,notebookSaveCard,notebookFilter,notebookEdit,notebookCancel,notebookSetStatus,notebookCanOpenOrigin,notebookOrigin,peek:()=>JSON.parse(JSON.stringify(state)),stats:()=>({laws:laws.length,articles:articles.length,units:byUnit.size,relations:getRelations().length}),relations:getRelations};
})(window);


/* UX-AGU-005 — camada reversível de apresentação; nenhuma nova chave de armazenamento. */
(function(root){
'use strict';
const legal=root.AGULegal;if(!legal)return;
let immersive=false,sizeOpen=false,libraryQuery='',indexQuery='',indexLaw='',libraryY=null;
const page=legal.page,article=legal.article,mobile=legal.mobile,tab=legal.tab,filter=legal.filter;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const doc=()=>typeof document==='undefined'?null:document;
const reader=()=>doc()?.getElementById?.('agu-reader');
const wide=()=>!root.matchMedia?.('(max-width:1100px)')?.matches;
const scrolls=new Map();
const key=panel=>legal.peek().article+'|'+panel;
function focus(selector){doc()?.querySelector?.(selector)?.focus?.({preventScroll:true})}
function toolbar(){
 const size=root.AGUConsolidation?.peek()?.size||100;
 return '<div class="agu-ux-toolbar" role="group" aria-label="Ferramentas de leitura"><button type="button" id="agu-ux-immersive" class="agu-light" aria-pressed="'+immersive+'" onclick="AGUReaderUX.toggle()">'+(immersive?'Sair do modo imersivo':'Modo imersivo')+'</button><button type="button" class="agu-light" id="agu-ux-aa" aria-expanded="'+sizeOpen+'" aria-controls="agu-ux-size-box" onclick="AGUReaderUX.sizePanel()">Aa</button><button type="button" class="agu-light" onclick="AGUReaderUX.source()">Fonte e versão</button></div><div id="agu-ux-size-box"'+(sizeOpen?'':' hidden')+'><label for="agu-ux-size">Tamanho do texto jurídico (Aa)</label><select id="agu-ux-size" onchange="AGUReaderUX.size(this.value)">'+[[90,'Compacto'],[100,'Padrão'],[115,'Ampliado'],[130,'Extra amplo']].map(([n,l])=>'<option value="'+n+'"'+(n===size?' selected':'')+'>'+l+'</option>').join('')+'</select></div>';
}
const context='<div class="agu-ux-context" role="group" aria-label="Atalhos deste dispositivo"><button type="button" class="agu-light" onclick="AGUReaderUX.context(\'juris\')">Ver jurisprudência</button><button type="button" class="agu-light" onclick="AGUReaderUX.context(\'questoes\')">Ver questões</button><button type="button" class="agu-light" onclick="AGUReaderUX.context(\'caderno\')">Ver caderno</button></div>';
legal.page=function(){
 let html=page();
 if(!html.includes('id="agu-reader"'))return html;
 html=html.replace('id="agu-reader"','id="agu-reader" data-immersive="'+immersive+'"').replace('<div class="agu-mobile"',toolbar()+'<div class="agu-mobile"').replace('<div class="agu-paper-context">',context+'<div class="agu-paper-context">');
 if(immersive)html=html.replace(/(<div class="agu-selected-matters"[^>]*>.*?<\/div><p class="agu-muted">Etiquetas da norma, sem certificação curricular dos artigos\.<\/p>)/,'<details class="agu-ux-metadata"><summary>Matérias e classificação editorial</summary>$1</details>');
 return html;
};
function toggle(){const el=reader();if(!el)return;const y=root.scrollY||0;immersive=!immersive;
 // O modo não muda a seleção, o painel nem os registros do leitor.
 root.render?.();focus('#agu-ux-immersive');root.scrollTo?.(0,y);
}
function sizePanel(){sizeOpen=!sizeOpen;const b=doc()?.getElementById?.('agu-ux-size-box'),a=doc()?.getElementById?.('agu-ux-aa');if(b)b.hidden=!sizeOpen;a?.setAttribute('aria-expanded',String(sizeOpen));if(sizeOpen)focus('#agu-ux-size');else focus('#agu-ux-aa')}
function size(value){const y=root.scrollY||0;root.AGUConsolidation?.textSize(value,false);focus('#agu-ux-size');root.scrollTo?.(0,y)}
function source(){if(legal.peek().mobile!=='text')legal.mobile('text',false);const d=reader()?.querySelector('.agu-document details.agu-notice');if(d){d.open=true;d.querySelector('summary')?.focus();d.scrollIntoView({block:'nearest'})}else reader()?.querySelector('.agu-document a')?.focus()}
function contextOpen(t){if(legal.peek().mobile==='text')legal.mobile('related',false);legal.tab(t,true)}
legal.mobile=function(t,restore=false){
 if(immersive&&wide()&&reader()&&['index','text','related'].includes(t)&&t!==legal.peek().mobile){
  scrolls.set(key(legal.peek().mobile),root.scrollY||0);mobile(t,restore);root.scrollTo?.(0,scrolls.get(key(t))||0);
 }else mobile(t,restore);
};
legal.tab=function(t,restore=false){if(immersive&&reader()&&legal.peek().mobile==='text'&&['juris','questoes','caderno','flashcards','comentarios','estudo','para_caderno'].includes(t))legal.mobile('related',false);return tab(t,restore)};
legal.article=function(id,restore=false){if(immersive&&wide()&&restore){article(id,false);focus('#agu-reader .agu-document h2');reader()?.querySelector('.agu-document h2')?.scrollIntoView({block:'nearest'})}else return article(id,restore)};
for(const name of ['openLaw','gotoArticle','chapter','boundary']){const original=legal[name];legal[name]=function(...args){const result=original(...args);if(immersive&&wide()&&reader()?.dataset.mobile==='text'){focus('#agu-reader .agu-document h2');reader()?.querySelector('.agu-document h2')?.scrollIntoView({block:'nearest'})}return result}}
legal.filter=function(value){indexQuery=String(value);indexLaw=reader()?.dataset.law||'';return filter(value)};
const normal=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function applyLibrary(stack){const term=normal(libraryQuery),items=[...stack.querySelectorAll('.hub-tiles>.hub-entry')];let count=0;
 for(const item of items){item.hidden=!normal(item.textContent).includes(term);if(!item.hidden)count++}
 stack.querySelector('#agu-ux-library-result').textContent=count+' material(is) disponível(is)'+(count?'':'. Altere a busca.');
}
function enhance(){
 const d=doc(),el=reader();
 if(el){const input=el.querySelector('#agu-law-filter');if(input&&indexLaw===el.dataset.law&&indexQuery){input.value=indexQuery;filter(indexQuery)}return}
 const stack=d?.querySelector('#main .hub-stack');if(!stack||!stack.querySelector('.hub-book')||stack.querySelector('#agu-ux-library-search'))return;
 const box=d.createElement('div');box.className='agu-ux-library-search';box.innerHTML='<label for="agu-ux-library-search">Buscar no acervo</label><input id="agu-ux-library-search" type="search" placeholder="Legislação, capítulos, questões…"><p id="agu-ux-library-result" role="status"></p>';
 stack.querySelector('.hub-tiles').before(box);const input=box.querySelector('input');input.value=libraryQuery;input.addEventListener('input',()=>{libraryQuery=input.value;applyLibrary(stack)});applyLibrary(stack);
 stack.querySelector('.hub-tiles').addEventListener('click',()=>{libraryY=root.scrollY||0},{capture:true});
 if(libraryY!==null){root.scrollTo?.(0,libraryY);libraryY=null}
}
root.AGUReaderUX={toggle,sizePanel,size,source,context:contextOpen};
function init(){const d=doc(),main=d?.getElementById?.('main');if(!main||typeof root.MutationObserver!=='function')return;new root.MutationObserver(enhance).observe(main,{childList:true});enhance()}
if(doc()?.addEventListener){if(doc().readyState==='loading')doc().addEventListener('DOMContentLoaded',init,{once:true});else init()}
if(doc()?.createElement&&!doc().getElementById?.('agu-ux005-style')){
 const style=doc().createElement('style');style.id='agu-ux005-style';style.textContent=`
#agu-reader .agu-ux-toolbar,#agu-reader .agu-ux-context{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
#agu-reader .agu-ux-toolbar button,#agu-reader .agu-ux-context button{min-height:44px;flex:1 1 auto;white-space:normal;overflow-wrap:anywhere}
#agu-reader .agu-ux-toolbar [aria-pressed=true]{background:#633c69;color:white;border-color:#633c69}
#agu-reader #agu-ux-size-box{padding:12px;border:1px solid #e0d9df;border-radius:10px;background:#f8f6f2;margin-bottom:12px}
#agu-reader #agu-ux-size-box label{display:block}#agu-reader #agu-ux-size-box select{width:100%;min-height:44px}
#agu-reader .agu-ux-metadata{margin-bottom:8px}#agu-reader .agu-ux-metadata summary{cursor:pointer;min-height:44px;padding:10px 0}
#agu-reader[data-immersive=true] .agu-columns{display:block}
#agu-reader[data-immersive=true] .agu-pane{width:100%;max-width:78ch;margin:0 auto 12px;position:static;max-height:none}
#agu-reader[data-immersive=true] .agu-mobile{display:flex;gap:6px;margin:8px 0 12px}
#agu-reader[data-immersive=true] .agu-mobile button{flex:1 1 0;min-width:44px;min-height:48px}
#agu-reader[data-immersive=true][data-mobile=text] .agu-index,#agu-reader[data-immersive=true][data-mobile=text] .agu-related,#agu-reader[data-immersive=true][data-mobile=index] .agu-document,#agu-reader[data-immersive=true][data-mobile=index] .agu-related,#agu-reader[data-immersive=true][data-mobile=related] .agu-document,#agu-reader[data-immersive=true][data-mobile=related] .agu-index{display:none}
#agu-reader[data-immersive=true] .agu-document .agu-unit{border-left-width:2px;padding-inline:10px}
#agu-reader[data-immersive=true] .agu-document .agu-unit p{line-height:1.85}
#main .agu-ux-library-search{padding:12px;background:#fff;border:1px solid #e0d9df;border-radius:14px}
#main .agu-ux-library-search label{display:block;color:#29262d}
#main .agu-ux-library-search input{width:100%;min-height:44px}
#main .agu-ux-library-search p{margin:8px 0 0;color:#5d535e}
#main .hub-tiles>.hub-entry[hidden]{display:none!important}
@media(max-width:1100px){#agu-reader[data-immersive=true] .agu-pane{max-width:100%}#agu-reader[data-immersive=true] .agu-mobile{background:#f8f6f2}}
`;doc().head?.appendChild(style)
}
})(window);

/* UX-LEITOR-ARTIGOS-001: acesso ao índice existente, sem nova seleção ou histórico. */
(function(root){
'use strict';
const legal=root.AGULegal;if(!legal)return;
const page=legal.page;
const button='<button type="button" class="agu-light agu-article-list" aria-controls="agu-article-index" onclick="AGULegal.articleList(event.detail===0)">Lista de artigos</button>';
const change='<button class="agu-light agu-change-law" type="button" onclick="AGULegal.showLawPicker()">Trocar norma</button>';
legal.page=function(){
 let html=page();if(!html.includes('id="agu-reader"'))return html;
 return html.replace('class="agu-pane agu-index"','id="agu-article-index" class="agu-pane agu-index"')
  .replace(change,'<div class="agu-article-actions">'+change+button+'</div>')
  .replace('<div><button class="agu-light agu-step-prev"','<div class="agu-article-actions"><button class="agu-light agu-step-prev"')
  .replace('>Próximo artigo →</button></div></section>','>Próximo artigo →</button>'+button+'</div></section>')
  +'<style>#agu-reader .agu-article-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}#agu-reader .agu-article-actions button{min-height:44px;max-width:100%;white-space:normal}#agu-reader .agu-article-list:focus-visible{outline:3px solid #633c69;outline-offset:3px}</style>';
};
legal.articleList=function(keyboard=false){
 if(!root.document?.getElementById('agu-reader'))return false;
 legal.mobile('index',false);
 const move=()=>{const reader=root.document.getElementById('agu-reader');
  const target=reader?.querySelector('.agu-index-entry.selected:not([hidden])')||reader?.querySelector('#agu-law-filter');
  if(!target)return;if(keyboard)target.focus({preventScroll:true});target.scrollIntoView({block:'center',inline:'nearest'});
 };
 if(root.queueMicrotask)root.queueMicrotask(move);else move();return true;
};
})(window);
