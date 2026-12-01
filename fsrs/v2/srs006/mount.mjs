import {createPilot,validatePilotBackup} from './pilot.mjs';
import {migrate,rollbackExport,planReturn} from './migration.mjs';
const bar=document.createElement('section');bar.setAttribute('aria-label','Perfil FSRS');bar.style.cssText='padding:8px 12px;border-bottom:1px solid #805077';
const status=document.createElement('span');status.id='srs-pilot-status';status.setAttribute('role','status');status.textContent='Inicializando perfil FSRS…';
const button=document.createElement('button');button.type='button';button.id='srs-pilot-toggle';button.disabled=true;button.textContent='Ativar piloto FSRS';const release=document.createElement('strong');release.id='srs-prod-release';release.textContent="FSRS v2 · agu-srs/prod-profile-v1 — ";bar.append(release,status,document.createTextNode(' '),button);document.body.prepend(bar);
try{
 window.__srsValidate=validatePilotBackup;
 const owner=await window.__srsAcquire(),engine=await createPilot({storage:window.__srsStorage,locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:false,hostname:location.hostname,deployment:'github-pages-v1'});
 let current=await AGUReview.pilotMount(engine);
 window.__srsMigrate=raw=>{if(current.enabled)throw Error('Desative o piloto');const result=migrate(AGUBackup20,window.__srsStorage,raw);if(result.added){window.__srsBlocked=true;button.disabled=true;status.textContent='Migração salva. Recarregue antes de estudar.';}return result;};
 window.__srsRollbackExport=()=>rollbackExport(AGUBackup20);
 window.__srsPlanReturn=(base,pilot,origin)=>planReturn(AGUBackup20,base,pilot,origin);
 window.__srsRecover=()=>AGUStudy.recoverPilotLinks();
 let recoveryMessage='';
 if(owner){try{const result=window.__srsRecover();if(result.unresolved.length)recoveryMessage=' · Vínculos pendentes: '+result.unresolved.length;}catch(e){recoveryMessage=' · Avaliações preservadas; vínculo pendente: '+e.message;}}
 function show(){status.textContent=owner?(current.enabled?'Perfil FSRS · FSRS ativo':'Perfil FSRS · agenda legada'):(window.__srsBlocked?'Perfil FSRS · versão incompatível ou bloqueada':'Perfil FSRS · somente leitura');status.textContent+=recoveryMessage;button.textContent=current.enabled?'Desativar piloto FSRS':'Ativar piloto FSRS';button.disabled=!owner||!!window.__srsBlocked;}
 const exportButton=document.createElement('button');exportButton.id='srs-prod-export';exportButton.type='button';exportButton.textContent='Exportar S20 atual (piloto desativado)';bar.append(exportButton);
exportButton.addEventListener('click',()=>{try{
if(!window.__srsStorage.owner())throw Error('Perfil somente leitura');
const bundle=window.__srsRollbackExport();AGUBackup20.validateBundle(bundle);
const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
link.href=url;link.download='agu-srs-perfil-atual.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}catch(e){status.textContent='Exportação bloqueada: '+e.message;}});
show();window.__srsReady=true;
 button.addEventListener('click',async()=>{button.disabled=true;try{if(await AGUReview.pilotToggle(!current.enabled))current=await AGUReview.pilotRefresh();show();}catch(e){show();status.textContent=e.message;}});
}catch(e){window.__srsFailure(e);}
