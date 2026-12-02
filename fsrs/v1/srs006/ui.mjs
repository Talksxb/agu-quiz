// Presentation only: no storage, new schedule, rating or mastery mutation.
const labels={errei:'Errei',dificil:'Difícil',lembrei:'Lembrei',facil:'Fácil'};
const civil=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short'});
const datetime=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'});
async function show(node){
 if(node.dataset.started)return;
 node.dataset.started='true';
 try{
  const result=await window.AGUReview.pilotPreview(node.dataset.srs005Preview);
  if(!node.isConnected)return;
  if(!result){node.textContent='Sem prévia: este cartão não está disponível para nova avaliação na fila efetiva.';return;}
  const p=document.createElement('p');p.textContent='Se você avaliar agora, o próximo prazo estimado será:';
  const list=document.createElement('ul');
  for(const [grade,label] of Object.entries(labels)){
   const entry=result.estimates[grade],li=document.createElement('li');
   li.dataset.grade=grade;li.dataset.due=entry.due;
   li.textContent=label+' · '+(entry.kind==='civil'?civil.format(new Date(entry.due+'T12:00:00Z'))+' (agenda legada)':datetime.format(new Date(entry.due))+' (FSRS)');
   list.append(li);
  }
  const tip=document.createElement('p');tip.className='srs005-small';tip.textContent='Prévia sem gravação. O prazo é recalculado no instante da avaliação efetivamente salva.';
  node.replaceChildren(p,list,tip);
 }catch(e){if(node.isConnected)node.textContent='Prévia indisponível; a agenda não foi alterada.';}
}
const scan=()=>document.querySelectorAll('[data-srs005-preview]:not([data-started])').forEach(node=>void show(node));
new MutationObserver(scan).observe(document.getElementById('main'),{childList:true,subtree:true});scan();
