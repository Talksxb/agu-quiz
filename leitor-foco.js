/* Prioriza o dispositivo, sem mudar corpus, seleção, remissões ou persistência. */
/* LEITOR-AA02: ajustes de tamanho do texto e rótulos jurídicos. */
(function(root){
'use strict';
const legal=root.AGULegal,doc=root.document;
if(!legal||!doc?.createElement?.('template')?.content)return;
const page=legal.page;
let toolsOpen=false;
const make=(tag,className,text)=>{
 const node=doc.createElement(tag);
 node.className=className;
 if(text)node.textContent=text;
 return node;
};
legal.page=function(){
 const content=page();
 if(!content.includes('id="agu-reader"'))return content;
 const template=doc.createElement('template');
 template.innerHTML=content;
 const reader=template.content.querySelector('#agu-reader');
 const header=reader.querySelector('.top > div'), source=reader.querySelector('.agu-document');
 const back=header.querySelector('.agu-reader-back'), heading=header.querySelector('h1'), location=header.querySelector('.agu-reader-location');
 const origin=header.querySelector('.agu-reading-origin');
 const article=source.querySelector('h2'), first=source.querySelector('.agu-unit');
 const tools=reader.querySelector('.agu-ux-toolbar'),size=reader.querySelector('#agu-ux-size-box');
 const aa=tools.querySelector('#agu-ux-aa'), sizeSelect=size.querySelector('#agu-ux-size');
 const sizes=root.AGUConsolidation?.sizeOptions?.();
 if(sizes)sizeSelect.innerHTML=sizes;
 const sizeHelp=make('p','agu-reader-size-help','O texto se ajusta à largura da tela. A escolha vale para todas as leis neste navegador.');
 sizeHelp.id='agu-ux-size-help';
 sizeSelect.setAttribute('aria-describedby',sizeHelp.id);
 size.append(sizeHelp);
 const options=make('details','agu-reader-options');
 if(toolsOpen)options.setAttribute('open','');
 const summary=make('summary','','Opções de leitura');
 summary.setAttribute('onclick','AGUReaderFocus.toggleOptions(this)');
 options.append(summary,tools);
 const actions=make('div','agu-reader-header-actions');
 actions.append(back,aa,options,size);
 const news=header.querySelector('a[href="ec-142-2026.html"]')?.closest('p');
 header.replaceChildren(actions,heading,location);
 if(origin)header.append(origin);
 heading.textContent=location.textContent.slice(0,-(' · '+article.textContent).length);
 location.textContent=article.textContent;
 header.parentElement.classList.add('agu-reader-head');
 if(!first)return content;
 const selection=source.querySelector('.agu-paper-context');
 const shortcuts=source.querySelector('.agu-ux-context');
 const oldActions=source.querySelector('.agu-article-actions');
 const previous=source.querySelector('.agu-step-prev')?.parentElement;
 // Keep warnings about a specific device above the wording, but move generic source metadata below it.
 const generic=[...source.children].filter(n=>n!==article&&n!==selection&&n!==shortcuts&&n!==oldActions&&
  (n.classList.contains('agu-muted')||n.classList.contains('agu-selected-matters')||n.matches('details')||
  n.matches('p.agu-notice:not(:has(a))')||n.querySelector('a[target="_blank"]')
  ||n.matches('div.agu-notice')&&n.firstElementChild?.textContent==='Ressalva da fonte')&&
  Boolean(n.compareDocumentPosition(first)&Node.DOCUMENT_POSITION_FOLLOWING));
 const metadata=make('details','agu-ux-metadata agu-reader-source');
 metadata.append(make('summary','','Fonte, versão e classificação'));
 for(const item of generic){
  if(item===generic[0]&&item.matches('p.agu-muted'))source.append(item);
  else if(item.classList.contains('agu-ux-metadata'))metadata.append(...Array.from(item.children).slice(1));
  else if((!item.matches('details')&&(item.classList.contains('agu-notice')||item.querySelector('a[target="_blank"]')))||
   item.textContent.startsWith('Norma parcialmente incorporada:')||
   item.matches('details')&&item.firstElementChild?.textContent==='Ementa e preâmbulo')source.append(item);
  else metadata.append(item);
 }
 if(generic.some(n=>n.textContent.startsWith('Texto de referência, ainda sem cotejo integral:'))){
  article.after(make('p','agu-muted agu-reader-mirror','Texto de referência · espelho não cotejado'));
 }
 const study=make('details','agu-reader-study');
 study.append(make('summary','','Atalhos de estudo'),shortcuts,selection);
 // The mobile panel already opens the index. Preserve article navigation and move duplicate actions past the wording.
 source.classList.add('agu-reader-wording');
 if(oldActions)source.append(oldActions);
 // Keyboard reading proceeds straight from the wording to neighbouring articles.
 if(previous)[...source.querySelectorAll('.agu-unit')].at(-1).after(previous);
 source.append(metadata,study);
 if(news)source.append(news);
 return template.innerHTML;
};
const openSource=root.AGUReaderUX.source;
root.AGUReaderUX.source=function(){
 if(legal.peek().mobile!=='text')legal.mobile('text',false);
 const panel=doc.querySelector('#agu-reader .agu-reader-source');
 if(panel)panel.open=true;
 return openSource();
};
root.AGUReaderFocus={toggleOptions(summary){toolsOpen=!summary.parentElement.open}};
const style=make('style','');
style.textContent=`
#agu-reader.agu-focus-entry{scroll-margin-top:4px}
#agu-reader .agu-reader-head{margin:0 0 4px}
#agu-reader .agu-reader-head > div{width:100%;min-width:0}
#agu-reader .agu-reader-header-actions{display:flex;align-items:flex-start;gap:6px;flex-wrap:wrap;margin-bottom:3px}
#agu-reader .agu-reader-header-actions .agu-reader-back{margin:0;padding:6px 9px;font-size:.85rem}
#agu-reader .agu-reader-header-actions #agu-ux-aa{min-width:44px;min-height:44px;margin:0}
#agu-reader .agu-reader-header-actions #agu-ux-size-box{flex:0 0 100%;box-sizing:border-box;min-width:0;max-width:100%;margin:0}
#agu-reader .agu-reader-size-help{margin:6px 0 0;line-height:1.45;font-size:.9rem;color:var(--reader-ink);overflow-wrap:anywhere}
#agu-reader .agu-reader-options{min-width:0;max-width:100%}
#agu-reader .agu-reader-options summary,#agu-reader .agu-reader-source summary,#agu-reader .agu-reader-study summary{min-height:44px;align-content:center;cursor:pointer;color:var(--reader-accent);font-weight:650}
#agu-reader .agu-reader-options summary{font-size:.85rem;padding:0 8px}
#agu-reader .agu-reader-head h1{font-size:clamp(1.15rem,4.8vw,1.8rem);line-height:1.45;padding:4px 0;margin:2px 0;overflow-wrap:anywhere;color:#29262d;background:#f8f6f2;scroll-margin-block:68px 82px}
#agu-reader .agu-reader-head .agu-reader-location{font-size:.8rem;line-height:1.3;margin:2px 0 0}
#agu-reader[data-mobile=text] .agu-reader-head .agu-reader-location{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#agu-reader .agu-reader-wording h2{margin:0 0 8px}
#agu-reader .agu-reader-wording .agu-unit{scroll-margin-top:68px}
#agu-reader .agu-reader-wording .agu-unit > b{display:block;font-size:var(--agu-legal-font,100%);line-height:1.4;color:var(--reader-ink)}
#agu-reader .agu-reader-wording .agu-unit > b,#agu-reader .agu-reader-wording .agu-unit > p{max-width:100%;overflow-wrap:anywhere}
#agu-reader .agu-reader-source,#agu-reader .agu-reader-study{border-top:1px solid var(--reader-line);margin:6px 0 0}
#agu-reader .agu-reader-header-actions [hidden]{display:none!important}
@media(max-width:1100px){
 #agu-reader .agu-mobile{padding:3px 0;margin:6px 0 8px}
 #agu-reader .agu-reader-wording .agu-unit{padding:10px 9px;margin:7px 0}
}
`;
doc.head.append(style);
function start(){
 if(!root.matchMedia('(max-width:1100px)').matches)return;
 const params=new URLSearchParams(root.location.search);
 if(params.get('abrir')!=='lei')return;
 const reader=doc.getElementById('agu-reader');
 if(!reader||reader.dataset.mobile!=='text')return;
 const selected=reader.querySelector('.agu-unit.selected');
 const first=reader.querySelector('.agu-unit');
 reader.classList.add('agu-focus-entry');
 if(selected&&selected!==first){
  selected.focus({preventScroll:true});
  selected.scrollIntoView({block:'start',behavior:'instant'});
 }else reader.scrollIntoView({block:'start',behavior:'instant'});
}
doc.addEventListener('DOMContentLoaded',()=>root.requestAnimationFrame(start),{once:true});
})(window);
