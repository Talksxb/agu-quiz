'use strict';
(() => {
  const el = id => document.getElementById(id);
  const consulta = el('consulta'), classe = el('classe'), historicas = el('historicas');
  const resultado = el('resultado'), lista = el('lista'), mais = el('mais');
  const stf = 'https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=';
  const stj = n => `https://scon.stj.jus.br/SCON/sumstj/toc.jsp?O=JT&livre=%27${n}%27.num.`;
  const norma = (id, art) => `./?abrir=lei&norma=${id}&dispositivo=${encodeURIComponent(id+':art'+art+':caput')}&painel=texto`;
  const titulos = {j:'STJ · Súmula',v:'STF · Súmula Vinculante',c:'STF · Súmula'};
  const badges = {cancelada:'Cancelada',revogada:'Revogada',superada:'Superada',alterada:'Alterada',revisada:'Redação revisada'};
  const historico = new Set(['cancelada','revogada','superada']);
  const relacionados = {
    j343:[['STF · Súmula Vinculante 5','#v5']],
    v5:[['STJ · Súmula 343 (cancelada)','#j343']],
    c473:[['Lei 9.784 · art. 53',norma('L9784',53)],['Lei 9.784 · art. 54',norma('L9784',54)]]
  };
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const add = (root,tag,txt, className) => {
    const node=document.createElement(tag); if(txt)node.textContent=txt;
    if(className)node.className=className; root.append(node); return node;
  };
  let rows=[], limite=24;
  const card = (row,root) => {
    const {k,n,status,text,tema,fonte}=row;
    const ar=add(root,'article'); ar.id=k+n;
    const h=add(ar,'h2',titulos[k]+' '+n); h.tabIndex=-1;
    if(status) add(ar,'p',badges[status] + (historico.has(status)?' · consulta histórica':''),'state');
    if(tema) add(ar,'p',tema,'muted');
    add(ar,'p',text||'Texto disponível na fonte oficial.',text?'':'muted');
    const nav=add(ar,'div','','actions');
    const a=add(nav,'a',k==='j'?'Ver fonte oficial':(row.identificador?'Ler enunciado no STF':'Abrir catálogo oficial do STF')); a.href=fonte;
    for(const [rotulo,link] of relacionados[k+n]||[]) add(nav,'a',rotulo).href=link;
  };
  const find = () => {
    const q=norm(consulta.value);
    const eq=q.match(/^(?:(stj|stf|sv|sumula(?: vinculante)?)\s*)?(\d+)$/);
    const tipo=eq&&({stj:'j',stf:'f',sv:'v','sumula vinculante':'v'})[eq[1]];
    return rows.filter(r=>{
      if(classe.value&&classe.value!==r.k)return false;
      if(!(historicas.checked||eq)&&historico.has(r.status))return false;
      if(eq)return (!tipo||(tipo==='f'?r.k!=='j':r.k===tipo))&&r.n===Number(eq[2]);
      return !q||r.busca.includes(q);
    });
  };
  const desenhar = () => {
    const matches=find();
    const frag=document.createDocumentFragment();
    matches.slice(0,limite).forEach(row=>card(row,frag)); lista.replaceChildren(frag);
    resultado.textContent=matches.length?`Mostrando ${Math.min(limite,matches.length)} de ${matches.length} súmulas.`:'Nenhuma súmula encontrada. Experimente outro termo ou confira o tribunal.';
    mais.hidden=matches.length<=limite;
  };
  const abrir = () => {
    const match=location.hash.match(/^#([jvc])(\d+)$/);
    if(!match)return false;
    const [,k,n]=match;
    if(!rows.some(r=>r.k===k&&r.n===Number(n)))return false;
    classe.value=k; consulta.value=n; limite=24; desenhar();
    document.getElementById(k+n)?.querySelector('h2')?.focus();
    return true;
  };
  fetch('dados/sumulas-stf-stj-20261215.json').then(r=>{
    if(!r.ok)throw new Error('Dados indisponíveis'); return r.json();
  }).then(data=>{
    rows=[
      ...data.stj.map(([n,tema,text,status])=>({k:'j',n,tema,text,status,fonte:stj(n)})),
      ...data.stf.map(([k,n,status,identificador])=>({k,n,status,identificador,fonte:stf+(k==='v'?26:30)+(identificador?'&sumula='+identificador:'')}))
    ].map(r=>({...r,busca:norm([titulos[r.k],r.n,r.tema,r.text,r.status].filter(Boolean).join(' '))}));
    el('filtros').disabled=false;
    for(const c of [consulta,classe,historicas]) c.addEventListener('input',()=>{limite=24;desenhar()});
    mais.addEventListener('click',()=>{
      const next=limite; limite+=24; desenhar();
      lista.children[next]?.querySelector('h2')?.focus();
    });
    window.addEventListener('hashchange',abrir);
    if(!abrir())desenhar();
  }).catch(()=>{resultado.textContent='Não foi possível carregar o índice. Consulte os catálogos oficiais abaixo.'});
})();
