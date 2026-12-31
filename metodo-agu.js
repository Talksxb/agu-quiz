/* Integração contextual. Dados editoriais não são registros de aprendizagem. */
(function(root){
'use strict';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const KEY='agu_livros_reader_v1',drafts=new Map();let catalog=null,current=null,activity='estudar',renderedBook='',zoomTrigger=null,loadToken=0,selectedCardId=null,observer=null;
function notice(message){$('method-status').textContent=message}
function safeDB(){try{const value=JSON.parse(localStorage.getItem(KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:null}catch{return null}}
function record(){const r=safeDB()?.[current?.id]||{};return current&&root.AGUMethodProgress.validate({[current.id]:r})?root.AGUMethodProgress.active(r,current.edition):{}}
function patch(change){if(!current)return false;const db=safeDB();if(!db||!root.AGUMethodProgress.validate(db)){notice('O registro local está inválido. Os dados anteriores foram preservados; a leitura continua disponível.');return false}try{const previous=root.AGUMethodProgress.prepare(db[current.id]||{},current.edition);db[current.id]={...previous,...change};if(!root.AGUMethodProgress.validate(db))throw Error('Registro incompatível');localStorage.setItem(KEY,JSON.stringify(db));return true}catch{notice('Não foi possível guardar neste navegador. O registro anterior foi preservado.');return false}}
const pcBooks=Object.freeze(['pc-volume-1','pc-volume-2','pc-volume-3','pc-volume-4','pc-volume-5']);
const eleBooks=Object.freeze(['ele-volume-1','ele-volume-2']);
const civilBook='civ-volume-3';
const supplementalKnown=id=>id===civilBook||pcBooks.includes(id)||eleBooks.includes(id)||id==='esp-ia-01'||id==='esp-ia-01a'||id==='esp-ia-02'||id==='con-v4'||id==='con-v5'||id==='con-v2'||id==='con-v3';
async function getJSON(p){if(!/^livros\/[a-z0-9/.-]+\.json$/.test(p)||p.includes('..'))throw Error('Caminho editorial inválido');const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
// Modo de apresentação, separado de progresso, caderno e histórico de revisão.
const DISPLAY_KEY='agu_livros_display_v1';let displayInTab=null;
function validDisplay(p){
 return p&&Number.isInteger(p.size)&&p.size>=18&&p.size<=28&&typeof p.height==='number'&&p.height>=1.5&&p.height<=2.3;
}
function readDisplay(){
 if(displayInTab)return displayInTab;
 try{const p=JSON.parse(localStorage.getItem(DISPLAY_KEY)||'null');return validDisplay(p)?p:null}catch{return null}
}
function preferences(){
 const p=readDisplay()||record().preferences||{},sz=Number(p.size),lh=Number(p.height);
 const size=sz>=18&&sz<=28?sz:20,height=lh>=1.5&&lh<=2.3?lh:1.85;
 document.documentElement.style.setProperty('--reading-size',size+'px');document.documentElement.style.setProperty('--reading-height',height);
 $('reading-size').value=size;$('reading-height').value=height;
}
function setDisplay(){
 const p={size:Number($('reading-size').value),height:Number($('reading-height').value)};
 if(!validDisplay(p))return;
 try{localStorage.setItem(DISPLAY_KEY,JSON.stringify(p));displayInTab=null}
 catch{displayInTab=p;notice('O ajuste de leitura vale nesta aba. O navegador não permitiu guardá-lo.')}
 preferences();
}
let reviewSection=null,reviewOrigin=null;
function setActivity(value,focus=false,sectionId=null){if(!['estudar','aplicar','recuperar','revisar'].includes(value))return;activity=value;
 for(const b of document.querySelectorAll('[data-method-activity]'))b.setAttribute('aria-pressed',String(b.dataset.methodActivity===value));
 $('study-panel').hidden=value!=='estudar';$('method-activities').hidden=!['aplicar','recuperar'].includes(value);$('method-review').hidden=value!=='revisar';
 if(value!=='estudar')root.AGULivros?.pause();
 if(['aplicar','recuperar'].includes(value))renderActivities(value,sectionId);if(value==='revisar'){if(current?.id===civilBook){const selected=sectionId||root.AGUMethod?.sectionId();reviewSection=current.sections.find(s=>s.id===selected)||current.sections[0];reviewOrigin=reviewSection?.id;selectedCardId=null;}renderReview()}if(focus)$(value==='estudar'?'book-title':value==='revisar'?'review-title':'activity-title').focus();
}
function renderActivities(type,sectionId){const box=$('activity-list');box.replaceChildren();$('activity-title').textContent=type==='aplicar'?'Aplicar ao problema jurídico':'Recuperar sem consultar';
 const items=(current?.activities||[]).filter(a=>a.type===type&&(!sectionId||a.sectionId===sectionId));if(!items.length){box.appendChild(el('p','Este capítulo ainda não tem atividades editoriais associadas.'));return}
 for(const a of items){const item=el('article',undefined,'method-activity'),heading=el('h4',a.title),ref=el('a','Consultar a seção de origem'),prompt=el('div',undefined,'reader');
 ref.href='#'+a.sectionId;ref.addEventListener('click',e=>{e.preventDefault();setActivity('estudar');root.AGULivros.move(current.sections.findIndex(s=>s.id===a.sectionId));document.getElementById(a.sectionId)?.focus()});
 root.AGULivros.renderText(prompt,a.prompt);item.append(heading,el('p',a.nature+' · '+(a.curricularIds||current.curricularIds).join(', ')),ref,prompt);
 const input=el('textarea'),label=el('label','Sua hipótese ou resposta');input.id='draft-'+a.id;input.maxLength=12000;label.htmlFor=input.id;input.value=drafts.get(a.id)??record().activities?.[a.id]?.draft??'';input.addEventListener('input',()=>drafts.set(a.id,input.value));
 const save=el('button','Guardar rascunho'),show=el('button',type==='aplicar'?'Consultar caso resolvido':'Conferir respostas'),done=el('button','Registrar atividade realizada'),status=el('p','', 'method-result');status.setAttribute('role','status');
 const answer=el('div',undefined,'method-answer reader');answer.id='answer-'+a.id;answer.hidden=true;show.setAttribute('aria-expanded','false');show.setAttribute('aria-controls',answer.id);
 // A resposta só entra no DOM após solicitação explícita.
 show.addEventListener('click',()=>{answer.hidden=!answer.hidden;show.setAttribute('aria-expanded',String(!answer.hidden));if(!answer.hidden)root.AGULivros.renderText(answer,a.answer);else answer.replaceChildren()});
 function store(completed){const activities={...(record().activities||{})},old=activities[a.id]||{};activities[a.id]={...old,draft:input.value,edition:current.edition,...(completed?{performedAt:new Date().toISOString()}:{} )};if(patch({activities})){status.textContent=completed?'Atividade registrada por você. Desempenho e domínio ainda não avaliados.':'Rascunho guardado neste navegador.'}else status.textContent='Rascunho não gravado; mantenha este texto até exportá-lo.'}
 save.addEventListener('click',()=>store(false));done.addEventListener('click',()=>store(true));
 if(record().activities?.[a.id]?.performedAt)status.textContent='Atividade registrada em '+record().activities[a.id].performedAt.slice(0,10)+'. Desempenho e domínio não avaliados.';
 item.append(label,input,save,show,done,status,answer);box.appendChild(item);
 }
}
function renderReview(){const list=$('review-list'),face=$('review-face');list.replaceChildren();face.replaceChildren();try{const raw=localStorage.getItem('agu_quiz_revisao_inteligente_v1');if(raw){const r=JSON.parse(raw);if(r.schema!=='agu-review-v1'||!Array.isArray(r.attempts)||!r.cards||typeof r.cards!=='object'||Array.isArray(r.cards))throw Error('inválido')}}catch{list.appendChild(el('p','O registro de revisão está inválido. Os dados anteriores foram preservados; recupere seu backup pelo Quiz antes de avaliar cartões.'));return}face.innerHTML=selectedCardId?(root.AGUReview?.focusedHTML?.()||''):'';
 $('review-title').textContent=current?.id===civilBook&&reviewSection?'Revisar · Capítulo '+reviewSection.chapter:'Revisar com cartões relacionados';
 if(current?.id===civilBook&&reviewOrigin){const back=el('button','Voltar à seção lida');back.id='civ-review-return';back.type='button';back.addEventListener('click',()=>{const origin=reviewOrigin;setActivity('estudar');const target=$('mode').value==='integral'?$(origin):$('book-title');if(target){target.scrollIntoView({block:'start'});target.focus({preventScroll:true})}});list.appendChild(back);}
 let found=0;
 for(const ref of (current?.reviewCards||[]).filter(c=>c.status==='aprovado')){if(current?.id===civilBook&&ref.chapter!==reviewSection?.chapter)continue;const c=root.AGUReview?.notebookEligibleCard(ref.cardId);if(!c)continue;found++;const group=el('div'),b=el('button',c.front),status=root.AGUReview.reviewInfo(c.id);b.type='button';b.dataset.cardId=c.id;b.addEventListener('click',()=>{selectedCardId=c.id;root.AGUReview.focusCard(c.id);renderReview();face.scrollIntoView({block:'start'});face.querySelector('button')?.focus()});group.append(b,el('p',ref.label+' · '+(status.due?'Próxima revisão: '+status.due:'Sem revisão agendada')+' · '+status.seen+' avaliação(ões)', 'small muted'));list.appendChild(group)}
 if(!found)list.appendChild(el('p','Ainda não há cartões aprovados vinculados a este capítulo. Candidatos editoriais aguardam conferência.'));
}
function addResources(section,sectionId){for(const r of current.resources.filter(r=>r.sectionId===sectionId)){
 if(r.type==='figure'){const figure=el('figure',undefined,'method-figure'),img=el('img');img.src=r.src;img.alt=r.alt;img.loading='lazy';const button=el('button','Ampliar: '+r.title);button.type='button';button.addEventListener('click',()=>openFigure(r,button));figure.append(img,el('figcaption',r.title),button);const d=el('details');d.append(el('summary','Alternativa textual do diagrama'),el('p',r.alt));figure.appendChild(d);section.appendChild(figure)}
 else {const box=el('div',undefined,'method-table'),table=el('table');box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label',r.title+'; tabela com rolagem própria');table.append(el('caption',r.title));const head=el('thead'),body=el('tbody');r.rows.forEach((row,i)=>{const tr=el('tr');row.forEach(value=>{const cell=el(i===0?'th':'td',value);if(i===0)cell.scope='col';tr.appendChild(cell)});(i===0?head:body).appendChild(tr)});table.append(head,body);box.appendChild(table);section.appendChild(box);const d=el('details');d.append(el('summary','Leitura linear da tabela'),el('p',r.alt));section.appendChild(d)}
}}
function openFigure(r,trigger){const d=$('figure-dialog');zoomTrigger=trigger;$('figure-title').textContent=r.title;$('figure-image').src=r.src;$('figure-image').alt=r.alt;$('figure-orientation').value=r.orientation;$('figure-scale').value='100';resizeFigure();d.showModal();$('figure-close').focus()}
function resizeFigure(){const horizontal=$('figure-orientation').value==='horizontal',scale=Number($('figure-scale').value);$('figure-scroll').classList.toggle('horizontal',horizontal);$('figure-image').style.width=horizontal?'auto':scale+'%';$('figure-image').style.height=horizontal?scale+'%':'auto'}
function decorate(book,index){if(!current||current.id!==book.id)return;
 if(renderedBook!==book.id){observer?.disconnect();const full=$('read-full');full.replaceChildren();book.pages.forEach((p,i)=>{const s=current.sections[i],section=el('section',undefined,'method-section');section.id=s.id;section.tabIndex=-1;section.dataset.sourceSection=String(i);root.AGULivros.renderText(section,p.text);section.querySelectorAll('h2,h3,h4,h5,h6').forEach((h,n)=>{h.id=s.headings[n]?.id||s.id+'-heading-'+n});addResources(section,s.id);if(current.id===civilBook&&current.chapterReviewCTAs?.[s.chapter]===s.id){const b=el('button','Revisar cartões deste capítulo');b.type='button';b.className='method-primary';b.addEventListener('click',()=>setActivity('revisar',true,s.id));section.appendChild(b)}full.appendChild(section)});renderedBook=book.id;
  if('IntersectionObserver' in root){observer=new IntersectionObserver(entries=>{if(!current||current.id!==book.id||activity!=='estudar'||$('mode').value!=='integral')return;const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(visible&&window.scrollY>full.offsetTop){root.AGULivros.remember(Number(visible.target.dataset.sourceSection));$('method-context').textContent='Seção selecionada: '+current.sections[Number(visible.target.dataset.sourceSection)].title}},{rootMargin:'-10% 0px -65% 0px'});full.querySelectorAll('.method-section').forEach(s=>observer.observe(s))}
 }
 decorateGuided(book,index);
 $('method-context').textContent='Seção selecionada: '+current.sections[index].title;
 const deep=new URLSearchParams(location.search).get('secao'),target=document.getElementById(deep||current.sections[index].id);if(index>0||deep)target?.scrollIntoView({block:'start'});
}
async function loadBook(book){const token=++loadToken;const entry=catalog?.disciplines.flatMap(d=>d.chapters).find(c=>c.id===book.id);current=null;renderedBook='';selectedCardId=null;reviewSection=null;reviewOrigin=null;if(!entry)return;const data=await getJSON(entry.method);if(token!==loadToken)return false;if(data.id!==book.id||data.sections.length!==book.pages.length)throw Error('Índice editorial diverge do capítulo');if(supplementalKnown(book.id)&&(data.edition!==entry.edition||JSON.stringify(data.curricularIds)!==JSON.stringify(entry.curricularIds)))throw Error('Identidade curricular do volume diverge do catálogo');if(supplementalKnown(book.id)&&root.AGU_METHOD_BOOK_REFERENCES?.chapters){root.AGU_METHOD_BOOK_REFERENCES.chapters[book.id]={title:data.title,edition:data.edition,curricularIds:data.curricularIds,sections:data.sections.map(s=>s.id),activities:data.activities.map(a=>a.id)}}current=data;preferences();$('method-tabs').hidden=false;const lab=$('method-lab');lab.href='laboratorio-leitura.html?livro='+encodeURIComponent(book.id);if(book.id==='esp-ia-01'){lab.href='index.html?abrir=praticar&tema='+encodeURIComponent('ESP-IA/Fundamentos de inteligência artificial');lab.textContent='Praticar 16 questões autorais';}else if(book.id==='esp-ia-01a'){lab.href='index.html?abrir=praticar&tema='+encodeURIComponent("ESP-IA/Inteligência recursiva, raciocínio e autoaperfeiçoamento");lab.textContent='Praticar 8 questões autorais';}else if(book.id==='esp-ia-02'){lab.href='index.html?abrir=praticar&tema='+encodeURIComponent("ESP-IA/Anatomia de um modelo de inteligência artificial");lab.textContent='Praticar 8 questões autorais';}else if(['Praticar 16 questões autorais','Praticar 8 questões autorais'].includes(lab.textContent))lab.textContent='Laboratório de leitura';setActivity('estudar');const saved=safeDB()?.[book.id];notice(saved&&root.AGUMethodProgress.needsArchive(saved,data.edition)?'Seus registros de outra edição foram preservados. A edição atual começa sem marcações; rascunhos antigos não são respostas desta edição. Exporte o backup para conservar o histórico.':'');return true}
function renderCatalog(){if(!catalog)return;const cards=$('cards');cards.className='';cards.replaceChildren();
 for(const d of catalog.disciplines){const group=el('section',undefined,'discipline'),title=el('h3',d.name),grid=el('div',undefined,'grid');title.id='discipline-'+d.id;group.setAttribute('aria-labelledby',title.id);group.append(title,grid);
  for(const c of d.chapters){const button=el('button',undefined,'book');button.type='button';button.dataset.book=c.id;button.append(el('strong',c.title),el('span',c.curricularIds.join(', ')+' · edição '+c.edition),el('span',safeDB()?.[c.id]?'Continuar leitura':'Estudar capítulo'));grid.appendChild(button)}if(d.id==='ELE'&&d.chapters.some(c=>c.id==='ele-volume-1')){const link=el('a','Sessão complementar: pré-campanha');link.href='sessao-eleitoral-precampanha.html';group.appendChild(link)}cards.appendChild(group)}
 const db=safeDB(),entries=catalog.disciplines.flatMap(d=>d.chapters),last=entries.filter(c=>db?.[c.id]?.updated).sort((a,b)=>String(db[b.id].updated).localeCompare(String(db[a.id].updated)))[0];$('method-continue').hidden=!last;if(last){$('method-continue').textContent='Continuar: '+last.title;$('method-continue').onclick=()=>root.AGULivros.openBook(last.id)}
}
async function init(manifest){try{catalog=await getJSON('livros/catalogo.json');
 // PUB-LIVROS-AMB-001: extensão ADITIVA, sem reescrever o catálogo histórico protegido.
 const envSupplement=await getJSON('livros/catalogo-ambiental-2026-11.json');
 if(envSupplement.schema!=='agu-ambiental-supplement-v1'||!Array.isArray(envSupplement.order)||!Array.isArray(envSupplement.chapters))throw Error('Suplemento de livros ambientais inválido');
 const ambCatalogue=catalog.disciplines.find(d=>d.id==='AMB');
 if(!ambCatalogue)throw Error('Disciplina ambiental ausente do catálogo');
 const allBooks=new Map([...ambCatalogue.chapters,...envSupplement.chapters].map(c=>[c.id,c]));
 if(envSupplement.order.some(id=>!allBooks.has(id)))throw Error('IDs de livro faltantes na extensão ambiental');
 if(new Set(envSupplement.order).size!==envSupplement.order.length)throw Error('IDs de leitura duplicados');
 ambCatalogue.chapters=envSupplement.order.map(id=>allBooks.get(id));
 catalog.collections=[...(catalog.collections||[]).filter(p=>p!=='livros/colecoes/ambiental.json'),envSupplement.collection];
 // Suplemento PC com destinos conhecidos; a indisponibilidade não afeta o acervo anterior.
 try{
  const supplemental=await getJSON('livros/catalogo-processo-civil.json');
  if(supplemental.schema!=='agu-method-catalog-v1'||!Array.isArray(supplemental.disciplines)||supplemental.disciplines.length!==1)throw Error('Suplemento inválido');
  const pc=supplemental.disciplines[0];
  if(pc?.id!=='PC'||pc.name!=='Direito Processual Civil'||!Array.isArray(pc.chapters)||catalog.disciplines.some(x=>x.id==='PC'))throw Error('Disciplina inválida ou repetida');
  const taken=new Set(catalog.disciplines.flatMap(x=>x.chapters.map(c=>c.id)));
  const entries=pcBooks.flatMap(id=>{
   const found=pc.chapters.filter(x=>x?.id===id),c=found[0];
   if(found.length!==1||taken.has(id)||c.reader!=='livros/'+id+'.json'||c.method!=='livros/metodo/'+id+'.json'||typeof c.title!=='string'||typeof c.edition!=='string'||!Array.isArray(c.curricularIds)||!c.curricularIds.length||new Set(c.curricularIds).size!==c.curricularIds.length||!c.curricularIds.every(x=>/^PC-\d{2}$/.test(x)))return [];
   return [c];
  });
  if(entries.length)catalog.disciplines.push({...pc,chapters:entries});
 }catch{/* catálogo original continua disponível */}
 // Volumes IV e V: extensão Constitucional aditiva e validação independente por volume.
 try{
  const data=await getJSON('livros/catalogo-constitucional.json'),d=catalog.disciplines.find(x=>x.id==='CON');
  if(data.schema!=='agu-constitutional-supplement-v1'||!Array.isArray(data.chapters)||!d)throw Error('Suplemento Constitucional inválido');
  const specs={"con-v2":["CON-26","CON-27","CON-28","CON-29","CON-30","CON-52","CON-53","CON-54","CON-55","CON-56","CON-57","CON-58","CON-59"],"con-v3":["CON-31","CON-32","CON-33","CON-34","CON-35","CON-36","CON-37","CON-38","CON-39","CON-40","CON-41","CON-42","CON-43"],'con-v4':['CON-10','CON-11','CON-12','CON-13','CON-14','CON-15','CON-16','CON-17'],'con-v5':['CON-44','CON-45','CON-46','CON-47','CON-48','CON-49','CON-50','CON-51']};
  const taken=new Set(catalog.disciplines.flatMap(x=>x.chapters.map(c=>c.id)));
  for(const [id,ids] of Object.entries(specs)){
   const found=data.chapters.filter(c=>c?.id===id),c=found[0];
   if(found.length!==1||taken.has(id)||c.edition!=='1.0'||typeof c.title!=='string'||c.reader!=='livros/'+id+'.json'||c.method!=='livros/metodo/'+id+'.json'||JSON.stringify(c.curricularIds)!==JSON.stringify(ids))continue;
   d.chapters.push(c);
  }
 }catch{/* catálogo original continua disponível */}
 // O catálogo Eleitoral não reescreve os catálogos legados nem depende do suplemento PC.
 try{
  const data=await getJSON('livros/catalogo-eleitoral.json'),d=data.disciplines?.[0];
  if(data.schema!=='agu-method-catalog-v1'||data.disciplines?.length!==1||d?.id!=='ELE'||d.name!=='Direito Eleitoral'||!Array.isArray(d.chapters)||catalog.disciplines.some(x=>x.id==='ELE'))throw Error('Suplemento Eleitoral inválido');
  const taken=new Set(catalog.disciplines.flatMap(x=>x.chapters.map(c=>c.id)));
  const entries=eleBooks.flatMap(id=>{
   const found=d.chapters.filter(x=>x?.id===id),c=found[0];
   if(found.length!==1||taken.has(id)||c.reader!=='livros/'+id+'.json'||c.method!=='livros/metodo/'+id+'.json'||typeof c.title!=='string'||c.edition!=='1.0'||!Array.isArray(c.curricularIds)||!c.curricularIds.length||new Set(c.curricularIds).size!==c.curricularIds.length||!c.curricularIds.every(x=>/^ELE-0[1-6]$/.test(x)))return [];
   return [c];
  });
  if(entries.length)catalog.disciplines.push({...d,chapters:entries});
 }catch{/* catálogo original continua disponível */}
 // Especialização complementar: catálogo separado, sem equivalência com o edital.
 try{
  const data=await getJSON('livros/catalogo-esp-ia.json'),d=data.disciplines?.[0];
  if(data.schema!=='agu-method-catalog-v1'||data.disciplines?.length!==1||d?.id!=='ESP-IA'||!Array.isArray(d.chapters)||catalog.disciplines.some(x=>x.id==='ESP-IA'))throw Error('Suplemento ESP-IA inválido');
  const reserved=new Set(catalog.disciplines.flatMap(x=>x.chapters.map(c=>c.id)));
  const entries=[['esp-ia-01','ESP-IA-01'],['esp-ia-01a','ESP-IA-01A'],['esp-ia-02','ESP-IA-002']].flatMap(([id,code])=>{
   const rows=d.chapters.filter(x=>x?.id===id),c=rows[0];
   if(rows.length!==1||reserved.has(id)||c.complementary!==true||c.edition!=='0.2'||typeof c.title!=='string'||!c.title||JSON.stringify(c.curricularIds)!==JSON.stringify([code])||c.reader!=='livros/'+id+'.json'||c.method!=='livros/metodo/'+id+'.json')return [];
   return [c];
  });
  if(entries.length)catalog.disciplines.push({...d,chapters:entries});
 }catch{/* catálogo original continua disponível */}
 // CIV: suplemento opcional do Livro III, dois capítulos e um ID curricular.
 try{
  const data=await getJSON('livros/catalogo-civil.json'),d=data.disciplines?.[0],item=d?.chapters?.[0];
  if(data.schema!=='agu-method-catalog-v1'||data.disciplines?.length!==1||d?.id!=='CIV'||d.name!=='Direito Civil'||d.chapters?.length!==1||catalog.disciplines.some(x=>x.id==='CIV')||catalog.disciplines.flatMap(x=>x.chapters).some(c=>c.id===civilBook)||item?.id!==civilBook||item.edition!=='0.1-piloto'||typeof item.title!=='string'||!(['["CIV-18"]','["CIV-18","CIV-19"]'].includes(JSON.stringify(item.curricularIds)))||item.reader!=='livros/'+civilBook+'.json'||item.method!=='livros/metodo/'+civilBook+'.json')throw Error('Suplemento Civil inválido');
  catalog.disciplines.push(d);
 }catch{/* a indisponibilidade do piloto não afeta o catálogo anterior */}
 for(const c of catalog.disciplines.flatMap(d=>d.chapters))manifest[c.id]=c.reader;renderCatalog();const list=$('collection-list');list.replaceChildren();for(const collectionPath of catalog.collections||[]){if(!/^livros\/colecoes\/[a-z0-9-]+\.json$/.test(collectionPath))throw Error('Caminho de coleção inválido');const col=await getJSON(collectionPath);const group=el('li');group.appendChild(el('strong',col.title));const chapters=el('ol');for(const c of col.chapters)chapters.appendChild(el('li',c.title+' · '+(c.status.publication==='publicado'?'Publicado':c.status.production==='produzido'?'Produzido; revisão e publicação pendentes':'Planejado')));group.appendChild(chapters);list.appendChild(group)}}catch(e){notice('Catálogo integrado indisponível. Os destinos anteriores continuam disponíveis. '+e.message)}
 for(const b of document.querySelectorAll('[data-method-activity]'))b.addEventListener('click',()=>{
  const href=new URL(location.href);
  if(href.searchParams.has('atividade')){href.searchParams.delete('atividade');history.replaceState(null,'',href)}
  setActivity(b.dataset.methodActivity,true);
 });
 for(const control of ['reading-size','reading-height'])$(control).addEventListener('input',setDisplay);
 $('figure-close').addEventListener('click',()=>$('figure-dialog').close());$('figure-dialog').addEventListener('close',()=>{
  const dialog=$('figure-dialog'),active=document.activeElement;
  // O navegador normalmente já devolveu o foco. Uma navegação iniciada depois
  // do fechamento não deve perder o foco quando chega o evento close enfileirado.
  if(dialog.open||!zoomTrigger?.isConnected)return;
  if(!active||active===document.body||active===document.documentElement||dialog.contains(active))zoomTrigger.focus({preventScroll:true});
 });$('figure-scale').addEventListener('input',resizeFigure);$('figure-orientation').addEventListener('change',resizeFigure);
 return catalog;
}
function openSectionPractice(sectionId){
 if(!current?.sections.some(s=>s.id===sectionId)||!current.activities.some(a=>a.type==='aplicar'&&a.sectionId===sectionId))return false;
 setActivity('aplicar',true,sectionId);return true;
}
function decorateGuided(book,index){if(current?.id!==civilBook||book?.id!==civilBook||$('mode').value!=='guided')return;const section=current.sections[index],full=$('guided-full');if(!section||!full)return;for(const f of full.querySelectorAll(':scope > .method-figure')) f.remove();addResources(full,section.id);}
root.AGUMethod={decorateGuided,openSectionPractice,init,loadBook,decorate,renderCatalog,renderReview,setActivity,resetRendering:()=>{renderedBook=''},sectionId:(index=Number($('page').value))=>current?.sections[index]?.id,indexForSectionId:id=>current?.sections.findIndex(s=>s.id===id)??-1,edition:()=>current?.edition,curricularIds:()=>current?.curricularIds??[]};
// O motor original chama render() ao revelar/avaliar; somente o painel contextual é atualizado.
root.render=()=>{if(activity==='revisar')renderReview()};
})(window);

/* UX-AGU-005: catálogo filtrável e apresentação imersiva sobre o Método existente. */
(function(root){
'use strict';
if(typeof document==='undefined'||!document.addEventListener)return;
const $=id=>document.getElementById(id);
const normal=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
let query='',lastBook='',catalogY=0,immersive=false,position=null;
function button(id,label,action){const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.addEventListener('click',action);return b}
function filter(){
 const cards=$('cards');if(!cards)return;let count=0;
 for(const b of cards.querySelectorAll('button[data-book]')){
  const group=b.closest('.discipline'),text=(group?.querySelector('h3')?.textContent||'')+' '+b.textContent;
  b.hidden=!normal(text).includes(normal(query));if(!b.hidden)count++;
 }
 for(const group of cards.querySelectorAll('.discipline'))group.hidden=!group.querySelector('button[data-book]:not([hidden])');
 $('ux-book-results').textContent=count+' capítulo(s) disponível(is)'+(count?'':'. Altere a busca.');
}
function anchor(){const sections=[...document.querySelectorAll('#read-full .method-section')];return sections.filter(e=>e.getBoundingClientRect().top<=100).at(-1)||sections[0]}
function snapshot(){const e=anchor();return e?{id:e.id,offset:e.getBoundingClientRect().top,chapter:$('book')?.dataset.chapterId}:null}
function restore(p){if(!p||p.chapter!==$('book')?.dataset.chapterId)return;const e=$(p.id);if(e)root.scrollBy(0,e.getBoundingClientRect().top-p.offset)}
function setImmersive(value){
 const book=$('book'),control=$('ux-book-immersive');if(!book||!control)return;
 const p=snapshot();immersive=value;book.dataset.immersive=String(value);control.setAttribute('aria-pressed',String(value));control.textContent=value?'Sair do modo imersivo':'Modo imersivo';
 $('ux-book-index').open=!value;$('ux-book-metrics').open=!value;
 control.focus({preventScroll:true});restore(p)
}
function init(){
 const cards=$('cards'),catalog=$('catalog'),study=$('study-panel');if(!cards||!catalog||!study||$('ux-book-search'))return;
 const style=document.documentElement.style;
 function relativeSize(){const px=parseFloat(style.getPropertyValue('--reading-size'))||20,rem=px/16+'rem';if(style.getPropertyValue('--ux-reading-size')!==rem)style.setProperty('--ux-reading-size',rem)}
 new MutationObserver(relativeSize).observe(document.documentElement,{attributes:true,attributeFilter:['style']});relativeSize();
 const search=document.createElement('div');search.className='ux-book-search';search.innerHTML='<label for="ux-book-search">Buscar capítulos e disciplinas</label><input type="search" id="ux-book-search" placeholder="Ex.: agentes públicos"><p role="status" id="ux-book-results"></p>';
 cards.before(search);$('ux-book-search').addEventListener('input',e=>{query=e.target.value;filter()});
 new MutationObserver(filter).observe(cards,{childList:true});filter();
 cards.addEventListener('click',e=>{const b=e.target.closest('button[data-book]');if(b){lastBook=b.dataset.book;catalogY=root.scrollY||0}},{capture:true});
 $('back-catalog').addEventListener('click',()=>{position=null;setImmersive(false);filter();if(lastBook)root.scrollTo(0,catalogY)});
 const settings=study.querySelector('details'),controls=study.querySelector(':scope > .controls'),stats=study.querySelector(':scope > .stats'),progress=study.querySelector(':scope > .progress');
 const index=document.createElement('details');index.id='ux-book-index';index.open=true;const is=document.createElement('summary');is.textContent='Índice e apresentação';index.append(is);controls.before(index);index.append(controls);
 const metrics=document.createElement('details');metrics.id='ux-book-metrics';metrics.open=true;const ms=document.createElement('summary');ms.textContent='Tempo e progresso';metrics.append(ms);stats.before(metrics);metrics.append(stats,progress);
 const tools=document.createElement('div');tools.className='ux-book-tools';tools.setAttribute('role','group');tools.setAttribute('aria-label','Ferramentas da leitura');
 const mode=button('ux-book-immersive','Modo imersivo',()=>setImmersive(!immersive));mode.setAttribute('aria-pressed','false');
 const aa=button('ux-book-aa','Aa: ajustar leitura',()=>{settings.open=true;$('reading-size').focus()});
 const ix=button('ux-book-show-index','Índice',()=>{index.open=true;$('page').focus()});
 const next=button('ux-book-next','Próxima seção (sem concluir)',()=>{const sel=$('page'),i=Number(sel.value);if(i<sel.options.length-1)root.AGULivros?.move(i+1)});
 tools.append(mode,aa,ix,next);study.prepend(tools);
 // Retorno à leitura mantém a seção e a posição efêmera, sem marcar conclusão.
 $('method-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-method-activity]');if(b&&b.dataset.methodActivity!=='estudar'&&!study.hidden)position=snapshot()},{capture:true});
 $('method-tabs').addEventListener('click',e=>{if(e.target.closest('[data-method-activity="estudar"]')&&position){const saved=position;position=null;root.requestAnimationFrame(()=>restore(saved))}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
