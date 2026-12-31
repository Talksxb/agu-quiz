/* UX-BARALHOS-01: identidade visual pública, sem reproduzir a matriz privada. */
(function(root){
'use strict';
// Códigos e nomes do currículo legado público (index.html / const D).
// As cores nunca representam nota, dificuldade ou incidência histórica.
const rows=[
 ['ADM','Direito Administrativo','#175e77','#e6f3f7','#a7deed','#173943'],
 ['CON','Direito Constitucional','#6638a1','#f1ebfa','#d9c4f5','#35224d'],
 ['FIN','Direito Financeiro','#946019','#fff1dd','#f4d6a2','#4a341e'],
 ['PC','Direito Processual Civil','#137467','#e5f5ef','#a7e4d3','#173e38'],
 ['TRIB','Direito Tributário','#99522d','#fbece5','#f3c6af','#4c3027'],
 ['CIV','Direito Civil','#385d9c','#eaf0fa','#bfd4f5','#253955'],
 ['EMP','Direito Empresarial','#72531e','#f6f0dc','#e5d6a2','#40361d'],
 ['TRAB','Direito do Trabalho','#a03c64','#faeaf0','#f2b4cf','#4e2537'],
 ['PREV','Direito Previdenciário','#396e46','#e8f4e9','#b7e1c1','#233e2b'],
 // SEG é o prefixo dos IDs originais; PREV permanece como agrupamento legado.
 ['SEG','Direito da Seguridade Social','#396e46','#e8f4e9','#b7e1c1','#233e2b'],
 ['INT','Direito Internacional','#285d93','#e8f1fb','#b1d7f7','#22384e'],
 ['AMB','Direito Ambiental','#3f7047','#e8f5e8','#b8e5bd','#203c29'],
 ['ECO','Direito Econômico','#806224','#f5efdc','#e5d4a0','#41371e'],
 ['DH','Direitos Humanos','#8d3b83','#f9eaf7','#edb9e5','#482643'],
 ['OUT','Complementares — a auditar','#4b5f6b','#eaf0f3','#c5d6e0','#273b47']
];
// ACERVO-002: identidade pública do único grupo penal preparado.
if(root.AGU_ACERVO002_CARDS?.length)rows.splice(rows.length-1,0,['PEN','Direito Penal','#753c59','#f7edf2','#e9bdd3','#412c37']);
if(root.AGU_ELE001_CARDS?.length)rows.splice(rows.length-1,0,['ELE','Direito Eleitoral','#42636a','#e7f1f3','#bfd9df','#213e44']);
if(root.AGU_ENAP_TGPFH01_CARDS?.length)rows.splice(rows.length-1,0,['TGPFH','Teoria Geral do Direito','#42636a','#e7f1f3','#bfd9df','#213e44']);
if(root.AGU_DF001_CARDS?.length===9)rows.splice(rows.length-1,0,['AGU','Legislação da AGU, Gestão de Conflito e Governança','#175e77','#e6f3f7','#a7deed','#173943']);
const catalogue=Object.freeze(rows.map(([code,name,light,lightBg,dark,darkBg])=>Object.freeze({code,name,light,lightBg,dark,darkBg})));
const byCode=new Map(catalogue.map(x=>[x.code,x]));
const fallback=Object.freeze({code:'—',name:'Disciplina não identificada',light:'#455a64',lightBg:'#edf2f4',dark:'#d7e3e8',darkBg:'#273b47'});
const complementaryIA=Object.freeze({code:'ESP-IA',name:'Especializações · IA e Contratos',light:'#42636a',lightBg:'#e7f1f3',dark:'#bfd9df',darkBg:'#213e44'});
const digitalFC=Object.freeze({code:'DIG',name:'Direito Digital',light:'#285d93',lightBg:'#e8f1fb',dark:'#b1d7f7',darkBg:'#22384f'});
const politicasFC=Object.freeze({code:'PP',name:'Políticas Públicas',light:'#42636a',lightBg:'#e7f1f3',dark:'#bfd9df',darkBg:'#213e44'});
function forTopic(topic){
 if(topic==='ENAP-DH-03')return byCode.get('DH');
 if(topic==='ENAP-DIG-05'||topic==='ENAP-DIG-08')return digitalFC;
 if(topic==='ENAP-TGPFH-06')return politicasFC;if(topic==='ESP-IA-01'||topic==='ESP-IA-01A'||topic==='ESP-IA-002'||topic==='ESP-IA')return complementaryIA;return byCode.get(['ENAP-TGPFH-01','ENAP-TGPFH-02'].includes(topic)?'TGPFH':String(topic||'').split('-')[0])||fallback}
function cssVars(topic){const d=forTopic(topic);return `--deck-accent:${d.light};--deck-soft:${d.lightBg};--deck-dark-accent:${d.dark};--deck-dark-soft:${d.darkBg}`}
// Contrato opcional futuro: sem estatística validada, a resposta é null.
// Não introduz ranqueamento, fonte remota nem prioridade presumida.
function verifiedFrequency(payload,topic){
 if(payload?.schema!=='agu-frequencia-verificada-v1'||payload.status!=='verificado'||!payload.source||!Array.isArray(payload.topics))return null;
 const entry=payload.topics.find(x=>x?.code===topic&&x.status==='verificado');
 return entry&&Number.isFinite(entry.weight)&&entry.weight>=0&&entry.weight<=1?entry:null;
}
root.AGUDisciplines=Object.freeze({list:()=>catalogue.slice(),byCode:code=>byCode.get(code)||null,forTopic,cssVars,verifiedFrequency});
})(window);
