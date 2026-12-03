(function(root){
'use strict';
const STORE='agu_au300_historico_v1';
const PDF15='fontes/au2015/187AGU_001_07.pdf';
const D15='7ef10bc57269eb0c712096e6d326e7fdc48084c6fab5614d21d328a86d79530c';
const EXAMS={
 '2015':{rows:root.AGUQuestionCatalog2015,choices:['C','E'],exam:'https://cdn.cebraspe.org.br/concursos/AGU_15_ADV/arquivos/187AGU_001_07.pdf',key:'https://cdn.cebraspe.org.br/concursos/AGU_15_ADV/arquivos/Gab_Definitivo_187AGU_001_07_SUPER-A4.pdf',variant:'187AGU_001_07'},
 '2023':{rows:root.AGUQuestionCatalog,choices:['A','B','C','D','E'],exam:'https://cdn.cebraspe.org.br/concursos/agu_22_advogado/arquivos/804_AGU_ADVOGADO_001_01.PDF',key:'https://cdn.cebraspe.org.br/concursos/agu_22_advogado/arquivos/GAB_DEFINITIVO_804_AGU_ADVOGADO_001_01.PDF',variant:'804_AGU_ADVOGADO_001_01'}
};
const names={AGU:'Advocacia Pública',CON:'Constitucional',ADM:'Administrativo',AMB:'Ambiental',CIV:'Civil',PC:'Processo Civil',PEN:'Penal e Processo Penal',EMP:'Empresarial',TRIB:'Tributário',FIN:'Financeiro','FIN-ECO':'Financeiro e Econômico',TRAB:'Trabalho',PREV:'Previdenciário',INT:'Internacional',ELE:'Eleitoral',ECO:'Econômico',SEG:'Seguridade Social',DH:'Direitos Humanos'};
const host=document.getElementById('historico-app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validCatalog=(exam,n)=>exam.rows?.length===n&&exam.rows.every((r,i)=>r.n===i+1&&[...exam.choices,'X'].includes(r.key));
if(!validCatalog(EXAMS['2015'],200)||!validCatalog(EXAMS['2023'],100)||root.AU2023_PAGINAS?.length!==100){
 host.textContent='Não foi possível validar as duas provas. Não registre respostas nesta sessão.';return;
}
const params=new URLSearchParams(location.search);
const mode=params.get('prova');
const id=(y,n)=>y+':'+n;
let year=mode==='2023'?'2023':'2015',n=Number(params.get('questao'))||1,discipline=params.get('disciplina')||'all',stateFilter='all',selected='',answered=false,offset=0,generation=0,seen=false,notice='';
let scores={};
try{
 const old=JSON.parse(localStorage.getItem(STORE)||'null');
 if(old?.schema===1&&old.scores&&typeof old.scores==='object'&&!Array.isArray(old.scores)){
  for(const [key,value] of Object.entries(old.scores)){
   const [y,index]=key.split(':'),e=EXAMS[y],r=e?.rows[Number(index)-1];
   if(r&&r.key!=='X'&&e.choices.includes(value)&&key===id(y,r.n))scores[key]=value;
  }
 }
}catch{notice='O histórico local está indisponível.'}
const allStats=()=>{
 let done=0,hits=0;
 for(const [y,e] of Object.entries(EXAMS))for(const q of e.rows){
  if(q.key==='X')continue;
  const x=scores[id(y,q.n)];if(!x)continue;done++;if(x===q.key)hits++;
 }
 return {done,hits};
};
let pdfPromise;
async function source15(){
 if(!pdfPromise)pdfPromise=(async()=>{
  const [r,m,pdfjs]=await Promise.all([fetch(PDF15),fetch('dados/questoes-agu-2015-integridade.json'),import('./vendor/pdfjs/pdf.mjs')]);
  if(!r.ok||!m.ok||pdfjs.version!=='6.5.438')throw Error('arquivos oficiais indisponíveis');
  const [bytes,manifest]=await Promise.all([r.arrayBuffer(),m.json()]);
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  if(sha!==D15||manifest.sha256!==D15||manifest.pages.length!==200||manifest.pages.some(p=>!Number.isInteger(p)||p<5||p>99))throw Error('integridade do caderno');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.mjs',document.baseURI).href;
  const doc=await pdfjs.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,enableXfa:false,stopAtErrors:true,disableWorkerRendering:true,useWasm:false}).promise;
  if(doc.numPages!==99){await doc.destroy();throw Error('páginas divergentes')}
  return {doc,pages:manifest.pages};
 })().catch(e=>{pdfPromise=null;throw e});
 return pdfPromise;
}
function setEnabled(){
 const field=document.getElementById('h-options'),btn=document.getElementById('h-submit');
 if(field)field.disabled=answered||(!seen&&year==='2015')||offset!==0;
 if(btn)btn.disabled=answered||!selected||!seen||offset!==0;
}
async function paint15(q,token){
 const target=document.getElementById('h-canvas'),pager=document.getElementById('h-page'),details=document.getElementById('h-text');
 try{
  const {doc,pages}=await source15();
  if(token!==generation)return;
  const physical=Math.max(1,Math.min(doc.numPages,pages[q.n-1]+offset));
  const page=await doc.getPage(physical),vw=page.getViewport({scale:1});
  const scale=Math.max(1,Math.min(2.8,target.clientWidth/vw.width*Math.min(devicePixelRatio||1,2.5)));
  const vp=page.getViewport({scale}),canvas=document.createElement('canvas');
  canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Reprodução didática da página '+physical+' do caderno original Cebraspe');
  await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
  if(token!==generation)return;
  target.replaceChildren(canvas);pager.textContent='Página '+physical+' de '+doc.numPages+(offset!==0?' · contexto':'');
  if(offset===0)seen=true;
  setEnabled();
  const t=await page.getTextContent();
  if(token===generation)details.textContent=t.items.map(x=>x.str||'').join(' ');
 }catch{
  if(token!==generation)return;
  target.textContent='O caderno não abriu nesta sessão. Abra a fonte oficial e use o botão abaixo para continuar.';
  const b=document.getElementById('h-source-seen');if(b)b.hidden=false;
 }
}
const normDisc=items=>new Map(items.filter(q=>q.discipline).map(q=>[q.discipline,names[q.discipline]||q.discipline]));
const opts=(data,sel)=>data.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(sel)===String(v)?'selected':'')+'>'+esc(l)+'</option>').join('');
const select=(id,label,data,value)=>'<label for="'+id+'">'+label+'<select id="'+id+'">'+opts(data,value)+'</select></label>';
function reset(){selected='';answered=false;offset=0;seen=false;notice=''}
function render(focus){
 const token=++generation,e=EXAMS[year],s=allStats(),categories=normDisc(e.rows);
 if(!categories.has(discipline))discipline='all';
 const list=e.rows.filter(q=>(discipline==='all'||q.discipline===discipline)&&(stateFilter==='all'||(stateFilter==='annulled'?q.key==='X':q.key!=='X'&&!scores[id(year,q.n)])));
 const q=list.find(q=>q.n===n)||list[0];if(q)n=q.n;
 const i=list.indexOf(q),path=new URL(location.href);path.searchParams.set('prova',year);
 if(q)path.searchParams.set('questao',q.n);else path.searchParams.delete('questao');
 if(discipline!=='all')path.searchParams.set('disciplina',discipline);else path.searchParams.delete('disciplina');
 history.replaceState(null,'',path.pathname+path.search+path.hash);
 const length=e.rows.length,voided=e.rows.filter(x=>x.key==='X').length;
 host.innerHTML='<section class="card"><h2>Escolher prova</h2><div class="stats"><span>300 questões</span><span>285 válidas</span><span>15 anuladas</span><span>'+s.done+' resolvidas · '+s.hits+' acertos</span></div>'+
 '<p>'+length+' nesta prova, incluindo '+voided+' anuladas. Contagem de treino, sem simular a pontuação do concurso.</p><div class="h-controls">'+
 select('h-year','Prova',[['2015','Advogado da União · 2015 (200)'],['2023','Advogado da União · 2023 (100)']],year)+
 select('h-discipline','Disciplina',[['all','Todas'],...categories],discipline)+
 select('h-filter','Situação',[['all','Todas'],['new','Ainda não respondidas (válidas)'],['annulled','Anuladas (consulta)']],stateFilter)+
 select('h-number','Questão',list.map(x=>[x.n,'Questão '+x.n+(x.key==='X'?' · anulada':'')]),n)+'</div></section>'+
 (q?'<section class="card"><p class="eyebrow">Cebraspe · '+year+' · '+esc(e.variant)+'</p><h2 id="h-title" tabindex="-1">Questão '+q.n+' · '+(i+1)+' de '+list.length+'</h2>'+
 '<p class="source">'+(q.code?esc((names[q.discipline]||q.discipline)+' · '+q.code)+' (classificação referencial)':'Sem vínculo curricular confirmado.')+'</p>'+
 (year==='2015'?'<p class="source">Caderno original CESPE/Cebraspe · reprodução didática com indicação da fonte.</p>'+
 '<p><a href="'+esc(e.exam)+'" target="_blank" rel="noopener noreferrer">Abrir caderno original no Cebraspe</a></p>'+
 '<div class="actions"><button type="button" id="h-context-prev">Página anterior</button><button type="button" id="h-context-reset">Voltar à página da questão</button><button type="button" id="h-context-next">Página seguinte</button></div>'+
 '<p class="source" id="h-page" aria-live="polite"></p><div id="h-canvas" class="h-reader">Carregando a página do caderno…</div>'+
 '<details><summary>Texto extraído da página</summary><p class="source">Extração automática. Consulte a página original se houver divergência.</p><p id="h-text"></p></details>'+
 '<button type="button" id="h-source-seen" hidden>Já abri o caderno oficial</button>':
 '<p class="h-notice">Abra a página no caderno do Cebraspe, leia o enunciado e volte para responder. O texto de 2023 não é republicado.</p>'+
 '<p><a id="h-open-original" href="'+esc(e.exam+'#page='+root.AU2023_PAGINAS[q.n-1])+'" target="_blank" rel="noopener noreferrer">Ler questão '+q.n+' no caderno oficial (página '+root.AU2023_PAGINAS[q.n-1]+')</a></p>'+
 '<label><input type="checkbox" id="h-source-seen" '+(seen?'checked':'')+'> Li a questão no caderno oficial</label>')+
 (q.key==='X'?'<p><strong>Questão anulada no gabarito definitivo. Consulta sem pontuação.</strong></p>':
 '<form id="h-form"><fieldset id="h-options" class="options"><legend>Sua resposta</legend>'+e.choices.map(x=>'<label><input type="radio" name="answer" value="'+x+'" '+(selected===x?'checked':'')+'> '+(year==='2015'?(x==='C'?'Certo':'Errado'):x)+'</label>').join('')+'</fieldset><button id="h-submit" type="submit">Responder</button></form>')+
 (answered?'<div class="feedback" role="status"><strong>'+(selected===q.key?'Resposta correta':'Resposta incorreta')+'</strong><p>Gabarito oficial de '+year+': '+esc(q.key)+'. Não equivale a revalidação jurídica atual.</p></div>':'')+
 (notice?'<p role="status">'+esc(notice)+'</p>':'')+
 '<div class="actions"><button id="h-prev" '+(i<=0?'disabled':'')+'>Anterior</button><button id="h-next" '+(i>=list.length-1?'disabled':'')+'>Próxima</button></div><p><a href="'+esc(e.key)+'" target="_blank" rel="noopener noreferrer">Gabarito oficial (revela as respostas)</a></p></section>':'<section class="card"><p>Nenhuma questão nestes filtros.</p></section>');
 const get=x=>document.getElementById(x);
 get('h-year').onchange=ev=>{year=ev.target.value;n=1;discipline='all';stateFilter='all';reset();render('h-year')};
 get('h-discipline').onchange=ev=>{discipline=ev.target.value;n=1;reset();render('h-discipline')};
 get('h-filter').onchange=ev=>{stateFilter=ev.target.value;n=1;reset();render('h-filter')};
 get('h-number').onchange=ev=>{n=Number(ev.target.value);reset();render('h-title')};
 if(q){
  get('h-prev').onclick=()=>{if(i>0){n=list[i-1].n;reset();render('h-title')}};
  get('h-next').onclick=()=>{if(i<list.length-1){n=list[i+1].n;reset();render('h-title')}};
  if(year==='2015'){
   get('h-context-prev').onclick=()=>{offset=Math.max(-2,offset-1);render('h-context-prev')};
   get('h-context-reset').onclick=()=>{offset=0;render('h-context-reset')};
   get('h-context-next').onclick=()=>{offset=Math.min(2,offset+1);render('h-context-next')};
   get('h-source-seen').onclick=()=>{seen=true;setEnabled()};
   paint15(q,token);
  }else get('h-source-seen').onchange=ev=>{seen=ev.target.checked;setEnabled()};
  if(q.key!=='X'){
   const form=get('h-form');
   form.onchange=ev=>{if(e.choices.includes(ev.target.value))selected=ev.target.value;setEnabled()};
   form.onsubmit=ev=>{
    ev.preventDefault();if(!seen||answered||offset!==0||!e.choices.includes(selected)||q.key==='X')return;
    const next={...scores,[id(year,q.n)]:selected};answered=true;
    try{localStorage.setItem(STORE,JSON.stringify({schema:1,scores:next}));scores=next;}catch{notice='Resposta não salva: armazenamento local indisponível.'}
    if(stateFilter==='new')stateFilter='all';
    render('h-title');
   };
   setEnabled();
  }
 }
 if(focus)get(focus)?.focus({preventScroll:true});
}
render();
})(window);
