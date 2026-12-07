/* PRATICAR-001: seleção em cima do acervo existente, sem banco, notas ou persistência duplicados. */
(function(root){
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const special={'ESP-IA':'Especializações · IA e Contratos (complementar)',SEG:'Seguridade Social',ELE:'Direito Eleitoral',DIG:'Direito Digital',AGU:'Advocacia Pública'};
 const prefix=topic=>topic.split('/')[0];
 const compare=(a,b)=>a.localeCompare(b,'pt-BR');
 const formats={all:'Todos os formatos',ce:'Certo ou errado',mc:'Múltipla escolha',open:'Resposta aberta'};
 const matches=(q,mode)=>mode==='all'||q.type===mode;
 function catalog(rows,disciplines){
  const names={...Object.fromEntries(disciplines.map(([id,name])=>[id,name])),...special};
  const grouped=new Map();
  for(const q of rows){
   const code=prefix(q.topic);
   if(!grouped.has(code))grouped.set(code,{code,name:names[code]||code,items:[]});
   grouped.get(code).items.push(q);
  }
  return [...grouped.values()].sort((a,b)=>compare(a.name,b.name));
 }
 function panel(rows,d,discipline,mode,topic,current){
  const groups=catalog(rows,d);
  const picked=groups.find(g=>g.code===discipline);
  const allowed=(picked?picked.items:rows).filter(q=>matches(q,mode));
  const topics=new Map();
  for(const q of allowed)topics.set(q.topic,(topics.get(q.topic)||0)+1);
  const label=t=>{const g=groups.find(x=>x.code===prefix(t));return (!picked?g.name+' · ':'')+t.slice(t.indexOf('/')+1)};
  const options=[...topics].sort(([a],[b])=>compare(label(a),label(b)));
  const option=(value,name,selected)=>'<option value="'+esc(value)+'"'+(selected?' selected':'')+'>'+esc(name)+'</option>';
  const currentTopic=current&&topics.has(topic);
  return '<p class="muted small" id="praticar-count" role="status">'+allowed.length+' de '+rows.length+' questões e desafios autorais</p>'+
   '<div class="split" style="flex-wrap:wrap;align-items:end">'+
   '<label for="praticar-disc" style="max-width:100%;min-width:0">Matéria<select id="praticar-disc" style="max-width:100%;min-width:0" onchange="setPracticeFilter(this.id,this.value)">'+option('all','Todas as matérias',!picked)+groups.map(g=>option(g.code,g.name,g===picked)).join('')+'</select></label>'+
   '<label for="praticar-format" style="max-width:100%;min-width:0">Formato<select id="praticar-format" style="max-width:100%;min-width:0" onchange="setPracticeFilter(this.id,this.value)">'+Object.entries(formats).map(([id,name])=>option(id,name,id===mode)).join('')+'</select></label></div>'+
   '<label for="qtopic">Tema<select id="qtopic" style="width:100%;min-width:0" onchange="if(this.value)startQuiz(this.value)">'+option('','Escolha um tema'+(allowed.length?' para começar':''),!currentTopic)+options.map(([t,n])=>option(t,label(t)+' ('+n+')',currentTopic&&t===topic)).join('')+'</select></label>'+
   '<p class="small"><a href="questoes-vigentes.html">Questões oficiais com revisão de vigência</a> · <a href="casos-agu.html">Casos da AGU</a></p>';
 }
 root.AGUPractice={panel,catalog,matches,prefix,formats};
})(window);
