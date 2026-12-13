/* UX-LEIT-007A: marcas pessoais e retomada, separadas da conclusão curricular. */
(function(root){
'use strict';
const $=id=>document.getElementById(id),KEY='agu_livros_reader_v1';
const categories=['Regra','Exceção','Requisito','Prazo','Jurisprudência'];
const colors=['regra','excecao','requisito','prazo','jurisprudencia'];
let current=null,selection=null,origin=null,options=[],raf=0,locked=true,lawPromise=null,lastCapture=0,renderToken=0,guidedPoint=null,scrollTimer=0;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b};
const status=s=>{if($('ux-leit-status'))$('ux-leit-status').textContent=s};
function read(id=current?.id){
 try{const db=JSON.parse(localStorage.getItem(KEY)||'{}');if(!root.AGUMethodProgress.validate(db))return null;
 const t=db[id]?.readingTools;
 if(t===undefined)return {db,t:{marks:[],position:null}};
 if(!t||!Array.isArray(t.marks)||t.marks.length>120||!t.marks.every(m=>m&&typeof m.id==='string'&&categories.includes(m.type)&&typeof m.edition==='string'&&m.anchor&&typeof m.anchor.text==='string'&&typeof m.anchor.section==='string'&&typeof m.quote==='string'&&Number.isInteger(m.start)&&Number.isInteger(m.end)))return null;
 return {db,t};
 }catch{return null}
}
function write(fn){
 if(!current)return false;
 try{const r=read();if(!r)throw Error('Registro inválido');
 const prior=root.AGUMethodProgress.prepare(r.db[current.id]||{},current.edition);
 r.db[current.id]={...prior,readingTools:fn(r.t)};
 if(!root.AGUMethodProgress.validate(r.db))throw Error('Registro incompatível');
 localStorage.setItem(KEY,JSON.stringify(r.db));return true;
 }catch{status('Não foi possível guardar. Os registros anteriores foram preservados.');return false}
}
function paras(s){
 return [...(s?.querySelectorAll('p,li,h2,h3,h4,h5,h6')||[])].filter(p=>!p.closest('figure,details,table')&&!p.querySelector('p,li')&&p.textContent.trim()&&p.textContent.length<=12000)
}
function sections(){return [...document.querySelectorAll('#read-full .method-section')]}
function anchor(p){
 const s=p?.closest('.method-section');if(!s)return null;
 const ps=paras(s),i=ps.indexOf(p);if(i<0)return null;
 return {section:s.id,text:p.textContent,before:ps[i-1]?.textContent.slice(-200)||'',after:ps[i+1]?.textContent.slice(0,200)||''}
}
function resolve(a){
 if(!a||typeof a.section!=='string'||typeof a.text!=='string')return null;
 const s=$(a.section);if(!s?.matches('#read-full .method-section'))return null;
 const ps=paras(s),hits=ps.filter(p=>p.textContent===a.text);
 // Exige contexto também no resultado único: outra ocorrência idêntica pode ter sobrevivido a uma errata.
 const h=hits.filter(p=>{const i=ps.indexOf(p);return (ps[i-1]?.textContent.slice(-200)||'')===a.before&&(ps[i+1]?.textContent.slice(0,200)||'')===a.after});
 return h.length===1?h[0]:null
}
function range(p,start,end){
 if(start<0||end<=start||end>p.textContent.length)return null;
 const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,at=0,first,last;
 while((n=walker.nextNode())){if(!first&&start<at+n.length)first=[n,start-at];if(end<=at+n.length){last=[n,end-at];break}at+=n.length}
 if(!first||!last)return null;const r=document.createRange();r.setStart(...first);r.setEnd(...last);return r
}
function selected(){
 const s=root.getSelection();if(!current||$('book').hidden||$('study-panel').hidden||!s||s.isCollapsed||s.rangeCount!==1||$('read-full').hidden)return null;
 const r=s.getRangeAt(0),parent=n=>n.nodeType===1?n:n.parentElement;
 const p=parent(r.startContainer)?.closest('p,li,h2,h3,h4,h5,h6');
 if(!p||p!==parent(r.endContainer)?.closest('p,li,h2,h3,h4,h5,h6')||!p.closest('#read-full'))return null;
 const a=anchor(p);if(!a)return null;
 const prefix=document.createRange();prefix.selectNodeContents(p);prefix.setEnd(r.startContainer,r.startOffset);
 const start=prefix.toString().length,quote=r.toString(),end=start+quote.length;
 return quote.trim()&&a.text.slice(start,end)===quote?{anchor:a,start,end,quote}:null
}
function markRange(m){
 if(m.edition!==current?.edition)return null;
 const p=resolve(m.anchor);return p&&p.textContent.slice(m.start,m.end)===m.quote?range(p,m.start,m.end):null
}
function paint(){
 if(!root.CSS?.highlights||!root.Highlight)return;
 for(const c of colors)root.CSS.highlights.delete('agu-leit-'+c);
 for(const [i,t] of categories.entries()){
 const ranges=(read()?.t.marks||[]).filter(m=>m.type===t).map(markRange).filter(Boolean);
 if(ranges.length)root.CSS.highlights.set('agu-leit-'+colors[i],new Highlight(...ranges))
 }
}
function visible(){
 if(!current||$('book').hidden||$('study-panel').hidden||$('read-full').hidden)return null;
 const y=innerHeight*.35;let best=null,distance=Infinity;
 for(const p of sections().filter(s=>{const r=s.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).flatMap(paras)){const r=p.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||!r.height)continue;
 const d=Math.max(r.top-y,y-r.bottom,0);if(d<distance){best=p;distance=d;if(!d)break}}
 if(!best)return null;const r=best.getBoundingClientRect();
 return {edition:current.edition,mode:'integral',anchor:anchor(best),ratio:Math.max(0,Math.min(1,(y-r.top)/r.height))}
}
function savePoint(p){
 if(p&&current&&JSON.stringify(read()?.t.position)!==JSON.stringify(p))write(t=>({...t,position:p}))
}
function capture(){if(locked||$('ux-leit-dialog')?.open||!current||$('book').hidden||$('study-panel').hidden)return;
 if($('mode').value==='guided'){const r=$('guided-block').getBoundingClientRect();if(r.height&&r.bottom>0&&r.top<innerHeight)savePoint(guidedPoint);return}
 const p=visible();if(p){const i=root.AGUMethod.indexForSectionId(p.anchor.section);if(i>=0)root.AGULivros?.remember(i);savePoint(p)}
}
function guided(i,text){
 if(!current||$('mode').value!=='guided'||!text||text.length>12000)return;
 const section=root.AGUMethod.sectionId(i);guidedPoint=section?{edition:current.edition,mode:'guided',section,blockText:text}:null;capture()
}
function modeFor(id,edition){const m=read(id)?.t.mode;return m?.edition===edition&&['integral','guided'].includes(m.value)?m.value:null}
function setMode(value){if(current&&['integral','guided'].includes(value))write(t=>({...t,mode:{edition:current.edition,value}}))}
function point(id,edition,requested){
 const r=read(id),p=r?.t.position,mode=modeFor(id,edition);if(!p||p.edition!==edition||!['guided','integral'].includes(p.mode)||(mode&&mode!==p.mode))return null;
 const section=p.mode==='guided'?p.section:p.anchor?.section,legacy=r.db[id]?.sectionId;
 return typeof section==='string'&&(!requested||section===requested)&&(!legacy||legacy===section)?p:null
}
function jump(p,ratio=0,focus=false){
 if(!p)return;const r=p.getBoundingClientRect();
 root.scrollBy(0,r.top+Math.max(0,Math.min(1,ratio))*r.height-innerHeight*.35);
 if(focus){p.tabIndex=-1;p.focus({preventScroll:true})}
}
root.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;const now=performance.now();if(now-lastCapture>=200){lastCapture=now;capture()}else{clearTimeout(scrollTimer);scrollTimer=setTimeout(capture,210)}})},{passive:true});
root.addEventListener('pagehide',capture);
function chosen(){
 if(selection)return selection;
 const v=$('ux-leit-paragraph').value;if(v==='')return null;
 const a=anchor(options[Number(v)]);
 return a?{anchor:a,start:0,end:a.text.length,quote:a.text}:null
}
function list(){
 const box=$('ux-leit-marks');box.replaceChildren();const r=read();
 if(!r){box.append(el('p','Registro indisponível ou inválido. Nenhum dado foi alterado.'));return}
 if(!r.t.marks.length){box.append(el('p','Nenhuma marcação pessoal.'));return}
 for(const m of r.t.marks){
 const row=el('div');row.className='ux-leit-mark';
 row.append(el('strong',m.type+' · edição '+m.edition),el('p',m.quote));
 if(markRange(m))row.append(btn('Ir à passagem',()=>{const p=resolve(m.anchor);if(!p)return;origin=null;$('ux-leit-dialog').close();jump(p,0,true);capture()}));
 else row.append(el('p','Reconciliação necessária: edição diferente ou passagem alterada/ambígua. Registro preservado.'));
 row.append(btn('Remover marcação',()=>{if(write(t=>({...t,marks:t.marks.filter(v=>v.id!==m.id)}))){paint();list();status('Marcação removida.')}}));
 box.append(row)
 }
}
function fill(){
 const sel=$('ux-leit-paragraph');sel.replaceChildren();options=sections().flatMap(paras);
 const empty=el('option','Escolha um parágrafo ou selecione texto');empty.value='';sel.append(empty);
 for(const [i,p] of options.entries()){const op=el('option',p.closest('.method-section').id+' · '+p.textContent.slice(0,115));op.value=String(i);sel.append(op)}
 const p=resolve(selection?.anchor||visible()?.anchor),i=options.indexOf(p);sel.value=i<0?'':String(i);
 $('ux-leit-excerpt').textContent=selection?'Trecho selecionado: '+selection.quote:'Sem seleção: escolha um parágrafo para usar seu texto integral.';
 list()
}
function add(){
 const t=chosen(),type=$('ux-leit-category').value,old=read()?.t.marks;
 if(!t||!resolve(t.anchor)||!categories.includes(type)){status('Selecione um trecho de um único parágrafo ou escolha o parágrafo.');return}
 if(!old||old.length>=120){status('Limite de marcações ou registro indisponível. Preserve seu backup.');return}
 if(old.some(m=>m.edition===current.edition&&m.type===type&&JSON.stringify(m.anchor)===JSON.stringify(t.anchor)&&m.start===t.start&&m.end===t.end)){status('Essa marcação já existe.');return}
 const id=root.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
 if(write(x=>({...x,marks:[...x.marks,{...t,id,type,edition:current.edition,createdAt:new Date().toISOString()}]}))){paint();list();status('Marcação pessoal guardada; não representa domínio jurídico.')}
}
// Mesmos dados públicos do leitor normativo, carregados apenas quando solicitados.
const lawScripts=['dados/legislacao-s13.js?v=20261114-leg06','dados/codigos-cc-cpc.js?v=20261115-codigos01','dados/legislacao-lei001.js?v=20261203-lei001','dados/relacoes-juridicas-s14.js?v=20261112-s14a','dados/legislacao-con-v1.js','dados/legislacao-lei002.js?v=20261203-lei002','dados/legislacao-lei002b.js?v=20261203-lei002b','dados/legislacao-lei002c.js?v=20261203-lei002c','dados/legislacao-oficial-bloco01.js?v=20261203-oficial01','dados/legislacao-oficial-bloco02.js?v=20261203-oficial02','dados/legislacao-cf88-integral.js?v=20261211-ec142','dados/cc-art206-lei15579.js?v=20261210-lei15579'];
function laws(){
 if(!lawPromise)lawPromise=(async()=>{for(const src of lawScripts)await new Promise((ok,fail)=>{const s=el('script');s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)});return root.AGU_LEGAL_CORPUS?.laws||[]})().catch(e=>{lawPromise=null;throw e});
 return lawPromise
}
function references(text,corpus){
 const aliases={CF88:['CF/88','CF/1988','Constituição Federal','Constituição de 1988'],L13709:['LGPD'],L13105:['CPC','Código de Processo Civil'],L10406:['Código Civil'],DL2848:['Código Penal'],DL4657:['LINDB']};
 const escape=s=>s.replace(/[.*+?^$()|[\]\\]/g,'\\$&'),out=[];
 for(const law of corpus){
 const terms=(aliases[law.id]||[]).map(escape);
 if(/^\d+$/.test(String(law.number))&&/^\d{4}$/.test(String(law.year))&&/^(?:LC|DL|L)\d+$/.test(law.id)){
 const number=String(law.number),formatted=number.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 const kind=law.id.startsWith('LC')?'(?:LC|Lei Complementar)':law.id.startsWith('DL')?'Decreto-Lei':'Lei';
 terms.push(kind+'\\s*(?:n[º°o.]\\s*)?(?:'+escape(number)+'|'+escape(formatted)+')\\s*/\\s*'+law.year)
 }
 if(!terms.length)continue;
 const norm='(?:'+terms.join('|')+')',art='art(?:igo)?\\.?\\s*(\\d+(?:-[A-Z])?)\\s*[º°]?';
 const patterns=[new RegExp('\\b'+art+'\\s*,?\\s*(?:da|do|de)\\s+'+norm+'\\b','giu'),new RegExp('\\b'+norm+'\\s*[,;:]\\s*'+art+'(?![\\dA-Z-])','giu')];
 for(const pattern of patterns)for(const m of text.matchAll(pattern)){
 if(/^\s*(?:a|e|ou|até|,)\s*\d/i.test(text.slice(m.index+m[0].length)))continue;
 const n=m[1].toUpperCase(),article=law.articles?.find(a=>a.id.toUpperCase()===(law.id+':art'+n).toUpperCase());
 if(!out.some(x=>x.law.id===law.id&&x.n===n))out.push({law,n,article})
 }
 }return out
}
function official(url){
 try{const u=new URL(url);return u.protocol==='https:'&&/(^|\.)(gov|leg|jus)\.br$/.test(u.hostname)?u.href:null}catch{return null}
}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
async function consult(){
 const target=chosen(),out=$('ux-leit-law');out.replaceChildren();
 if(!target){out.append(el('p','Escolha um parágrafo ou selecione a referência.'));return}
 const id=current.id,edition=current.edition;if(origin&&!origin.point)origin.point={anchor:target.anchor,ratio:0};out.append(el('p','Consultando a biblioteca local…'));
 try{
 const corpus=await laws();if(current?.id!==id||current.edition!==edition||!$('ux-leit-dialog').open)return;
 out.replaceChildren();const refs=references(target.quote,corpus);
 if(!refs.length){out.append(el('p','Não foi identificado um par norma/artigo inequívoco no trecho. Nenhuma associação foi inferida.'));
 for(const a of resolve(target.anchor)?.querySelectorAll('a[href]')||[]){const u=official(a.href);if(u)out.append(el('p'),link('Fonte oficial citada no parágrafo (dispositivo não identificado)',u))}
 return}
 for(const {law,n,article} of refs){
 const box=el('section');box.className='ux-leit-mark';box.append(el('h3',law.title+' · art. '+n));
 box.append(el('p','Referência ao artigo, não automaticamente ao inciso. O capítulo pode apresentar direito histórico; a biblioteca não certifica vigência hoje.'));
 const verification=article?.textVerification?.status||law.textVerification?.status;
 const complete=article&&article.excerpt===false&&article.clauses?.length&&verification==='compared'&&article.clauses.every(c=>typeof c.text==='string'&&(!c.textVerification||c.textVerification.status==='compared'));
 if(complete){box.append(el('p','Texto local cotejado em '+(article.textVerification?.checkedOn||law.checkedOn||'data não indicada')+' · '+(law.sourceVersion||'versão registrada')+'.'));
 for(const c of article.clauses)box.append(el('p',c.label+' — '+c.text));
 for(const notice of article.sourceNotices||[])if(notice.text)box.append(el('p',notice.text))
 }else box.append(el('p','Texto integral cotejado indisponível neste recorte; consulte a fonte oficial.'));
 const u=official(law.source);if(u)box.append(link('Consultar diploma na fonte oficial (nova aba)',u));
 if(article?.clauses?.[0]?.id){const a=link('Abrir artigo na Biblioteca de Leis (nova aba)','index.html?'+new URLSearchParams({abrir:'lei',norma:law.id,dispositivo:article.clauses[0].id,painel:'texto'}));box.append(el('p'),a)}
 out.append(box)
 }
 }catch{out.replaceChildren(el('p','Biblioteca local indisponível. Nenhum texto normativo foi reconstruído.'))}
}
function open(trigger){
 if(!current||$('study-panel').hidden)return;
 if($('mode').value!=='integral'){$('toast').textContent='Use a leitura contínua para selecionar passagens e consultar normas.';return}
 selection=selected()||selection;const vp=visible(),a=selection?.anchor,p=resolve(a),r=p?.getBoundingClientRect();origin={trigger,point:r&&r.height?{anchor:a,ratio:Math.max(0,Math.min(1,(innerHeight*.35-r.top)/r.height))}:vp};capture();
 $('ux-leit-law').replaceChildren();status('');fill();$('ux-leit-dialog').showModal();$('ux-leit-selection').hidden=true
}
function init(){
 if($('ux-leit-dialog'))return;
 const panel=el('dialog');panel.id='ux-leit-dialog';panel.setAttribute('aria-labelledby','ux-leit-heading');
 panel.innerHTML='<h2 id="ux-leit-heading">Ferramentas de leitura</h2><button type="button" id="ux-leit-close">Voltar ao texto</button><p class="small">Marcações pessoais indicam relevância percebida, não domínio. Use a seleção de texto ou escolha um parágrafo pelo teclado.</p><label for="ux-leit-paragraph">Parágrafo</label><select id="ux-leit-paragraph"></select><p id="ux-leit-excerpt"></p><label for="ux-leit-category">Categoria jurídica</label><select id="ux-leit-category"></select><div class="ux-leit-actions"><button type="button" id="ux-leit-add">Guardar marcação</button><button type="button" id="ux-leit-consult">Consultar norma</button></div><p id="ux-leit-status" role="status"></p><div id="ux-leit-law" aria-live="polite"></div><details><summary>Minhas marcações</summary><div id="ux-leit-marks"></div></details>';
 document.body.append(panel);
 for(const t of categories){const op=el('option',t);op.value=t;$('ux-leit-category').append(op)}
 const b=btn('Ferramentas de leitura',()=>open(b));b.id='ux-leit-open';($('study-panel').querySelector('.ux-book-tools')||$('study-panel')).prepend(b);
 const floating=btn('Ferramentas do trecho',()=>open(floating));floating.id='ux-leit-selection';floating.hidden=true;document.body.append(floating);
 floating.addEventListener('pointerdown',e=>e.preventDefault());
 document.addEventListener('selectionchange',()=>{if(panel.open)return;selection=selected();floating.hidden=!selection});
 $('ux-leit-paragraph').addEventListener('change',()=>{selection=null;$('ux-leit-excerpt').textContent='Parágrafo integral selecionado.'});
 $('ux-leit-add').addEventListener('click',add);$('ux-leit-consult').addEventListener('click',consult);$('ux-leit-close').addEventListener('click',()=>panel.close());
 panel.addEventListener('close',()=>{const old=origin;origin=null;selection=null;root.getSelection()?.removeAllRanges();floating.hidden=true;
 if(old?.point){const p=resolve(old.point.anchor);if(p)jump(p,old.point.ratio,old.trigger===floating)}
 if(old&&old.trigger!==floating)old.trigger?.focus({preventScroll:true});
 requestAnimationFrame(capture);
 });
}
function activate(id,edition){init();current={id,edition};selection=null;locked=true;guidedPoint=null;renderToken++;clearTimeout(scrollTimer);$('ux-leit-selection').hidden=true}
function rendered(p=null,after=null){
 paint();if(raf){cancelAnimationFrame(raf);raf=0}
 const token=++renderToken;requestAnimationFrame(()=>{if(token!==renderToken||!current)return;if(p?.mode==='integral'){const target=resolve(p.anchor);if(target)jump(target,Number.isFinite(p.ratio)?p.ratio:0);else $('toast').textContent='Passagem salva alterada ou ambígua. Retomada pela seção.'}
 if(p?.mode==='guided'){
  const block=$('guided-block');if(block.textContent===p.blockText&&!$('read-guided').hidden)jump(block);else $('toast').textContent='Bloco salvo alterado ou ambíguo. Retomada pela seção.';
 }
 locked=false;after?.();capture()})
}
function deactivate(){capture();renderToken++;clearTimeout(scrollTimer);current=null;selection=null;locked=true;if($('ux-leit-selection'))$('ux-leit-selection').hidden=true;for(const c of colors)root.CSS?.highlights?.delete('agu-leit-'+c)}
root.AGULeitTools={activate,rendered,deactivate,capture,guided,point,modeFor,setMode};
})(window);
