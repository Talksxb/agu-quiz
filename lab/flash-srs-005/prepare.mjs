// Generate only in the dedicated 005 evidence directory, retaining all 004 source blobs.
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const root=process.cwd(),out=process.env.SRS_OUT;
if(!out||path.resolve(out).startsWith(root+path.sep))throw Error('Use isolated output');
const read=(f)=>readFileSync(f,'utf8'),write=(f,s)=>writeFileSync(path.join(out,f),s);
function sub(s,a,b){if(s.split(a).length!==2)throw Error('anchor drift: '+a.slice(0,90));return s.replace(a,()=>b);}
let pilot=read('lab/flash-srs-004/pilot.mjs');
pilot=sub(pilot,"'../flash-srs-002/adapter.mjs'",JSON.stringify(path.resolve('lab/flash-srs-002/adapter.mjs')));
pilot=sub(pilot,"'../flash-srs-002/contracts.mjs'",JSON.stringify(path.resolve('lab/flash-srs-002/contracts.mjs')));
pilot=sub(pilot,'return {inspect,setEnabled,rate};',`async function preview(id,at){
 const expected=raw(),s=parse(expected),p=extension(s),q=await queue(s,p,at);
 const entry=q.entries.find(e=>e.id===id),item=all.get(id);
 if(!p.enabled||!entry||!item)return null;
 const estimates={};
 if(entry.mode==='legacy-review'){
  for(const grade of grades)estimates[grade]={kind:'civil',due:dayPlus(civil(at,zone),legacy(s.cards[id].stage,grade).days)};
 }else{
  const card=entry.mode==='pilot-new'?engine.newCard(id,at):await replay(engine,s,p,item);
  for(const [grade,result] of Object.entries(engine.preview(card,at)))estimates[grade]={kind:'fsrs',due:result.card.dueAt.toISOString()};
 }
 if(raw()!==expected)fail('stale preview');
 return {id,at,estimates};
}
return {inspect,setEnabled,rate,preview};`);
write('pilot-005-source.mjs',pilot);
let review=read(path.join(out,'native-review.js'));
review=sub(review,"let active=null,revealed=false,pick='',currentMode='auto';",`let active=null,revealed=false,pick='',currentMode='auto';
async function pilotPreview(id){
 if(!enabled()||!revealed||active?.id!==id||!available(id))return null;
 return pilot.preview(id,new Date().toISOString());
}
function srs005Panel(){
 if(!enabled())return '';
 const q=pilotView,due=q.entries.filter(e=>e.mode!=='pilot-new').length,minutes=Math.ceil(q.usedSeconds/60);
 return '<section class="srs005-panel" aria-labelledby="srs005-heading"><h2 id="srs005-heading">Minha revisão espaçada · perfil sintético</h2><p>FSRS-6 · alvo estimado de 90% · não mede domínio jurídico.</p><dl><div><dt>Revisões vencidas na fila</dt><dd>'+due+'</dd></div><div><dt>Inéditos nesta semana</dt><dd>'+q.newCount+' de 6</dd></div><div><dt>Tempo estimado nesta semana</dt><dd>'+minutes+' de 60 min</dd></div></dl><p>'+(due?'Prioridade aos vencidos: novos cartões aguardam.':q.slots?'Até '+q.slots+' novos cartões disponíveis conforme a carga.':'Sem novas admissões nesta semana: limite atingido.')+'</p><p class="srs005-small">Estimativa de 45 s por novo e 25 s por revisão; não é cronômetro. Vencidos não são descartados pelo orçamento. D+1/7/21/45 segue como projeção de compatibilidade legada e pauta pedagógica, não uma segunda fila.</p></section>';
}`);
review=sub(review,'global.AGUReview={pilotMount,pilotRefresh,pilotToggle,page,','global.AGUReview={pilotPreview,pilotMount,pilotRefresh,pilotToggle,page,');
review=sub(review,"if(currentMode==='deck'&&savedSession())return header+","if(currentMode==='deck'&&savedSession())return header+srs005Panel()+");
review=sub(review,"return header+(notebookReturn?.source==='flashcard'?","return header+srs005Panel()+(notebookReturn?.source==='flashcard'?");
review=sub(review,'function flashDetails(x){\n return [','function flashDetails(x){\n return [\n   enabled()&&revealed?\'<section class="srs005-panel srs005-feedback" aria-label="Reflexão e intervalos"><p><b>Antes de avaliar:</b> compare sua hipótese com a resposta. Identifique o fundamento, um limite ou objeção e como aplicaria a regra a um caso novo. Use o Caderno apenas para a distinção ou correção decisiva. Autoavaliação não comprova domínio.</p><div data-srs005-preview="\'+esc(x.id)+\'" aria-live="polite">Calculando intervalos estimados…</div></section>\':\'\',');
review=sub(review,'<p>As próximas revisões seguem os intervalos anteriores (D+1, D+7, D+21 e D+45). Suas respostas permanecem no histórico original.</p>',"<p>'+ (enabled()?'Os próximos prazos seguem a fila efetiva FSRS ou a agenda legada para cartões com histórico anterior.':'As próximas revisões seguem os intervalos anteriores (D+1, D+7, D+21 e D+45).')+' Suas respostas permanecem no histórico original.</p>");
review=sub(review,'<p>Sem nova notificação: até cinco flashcards e três questões oficiais; prioriza vencidos, erros e itens ainda não vistos.</p>',"<p>'+ (enabled()?'Sessão de até cinco cartões da fila efetiva. Questões oficiais continuam fora do piloto.':'Sem nova notificação: até cinco flashcards e três questões oficiais; prioriza vencidos, erros e itens ainda não vistos.')+'</p>");
review=sub(review,"const legacyDue=active?(stat(active.id).due?'próxima '+esc(stat(active.id).due):","const legacyDue=active?(adapted(active)?'próxima '+esc(new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(new Date(dueAt(active)))):stat(active.id).due?'próxima '+esc(stat(active.id).due):");
write('native-review.js',review);
let html=read(path.join(out,'pilot-index.html'));
html=sub(html,'</head>',`<style>
/* The legacy body floor (280 CSS px) clips this pilot at 200% CSS zoom on small screens. */
html:has(.srs005-panel) body{min-width:0}
html:has(.srs005-panel) .app,html:has(.srs005-panel) #main{min-width:0;max-width:100%}
.srs005-panel{box-sizing:border-box;min-width:0;margin:12px 0;padding:clamp(6px,3vw,14px);background:#fffaf0;color:#542744;border:1px solid #8b6681;border-radius:12px;max-width:100%;overflow-wrap:anywhere}
.srs005-panel h2{color:#542744;font-size:1.1rem;margin:0 0 8px}
.srs005-panel dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));gap:8px;margin:12px 0}
.srs005-panel dt,.srs005-small{font-size:.875rem;color:#60475b}
.srs005-panel dd{min-width:0;overflow-wrap:anywhere;font-weight:700;font-size:1.15rem;margin:0}
.srs005-feedback ul{margin:8px 0;padding-inline-start:clamp(10px,3vw,20px)}
.srs005-panel :is(p,dt,dd,li,h2){min-width:0;max-width:100%;overflow-wrap:anywhere}
html:has(.srs005-panel) .side .nav>span{white-space:normal;overflow-wrap:anywhere}
.agu-deck-session button:focus-visible,#agu-review-active button:focus-visible{outline:3px solid #542744;outline-offset:3px}
.agu-deck-session button,.srs005-panel button{min-height:44px}
</style></head>`);
html=sub(html,'</body>','<script type="module" src="/__srs005_ui.js"></script></body>');
write('pilot-index.html',html);
