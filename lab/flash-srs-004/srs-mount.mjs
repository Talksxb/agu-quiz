import {createPilot,validatePilotBackup} from '/__pilot.js';
import {migrate,rollbackExport,planReturn} from '/__srs_migration.js';
const bar=document.createElement('section');bar.setAttribute('aria-label','Piloto sintético');bar.style.cssText='padding:8px 12px;border-bottom:1px solid #805077';
const status=document.createElement('span');status.id='srs-pilot-status';status.setAttribute('role','status');status.textContent='Inicializando perfil sintético…';
const button=document.createElement('button');button.type='button';button.id='srs-pilot-toggle';button.disabled=true;button.textContent='Ativar piloto FSRS';bar.append(status,document.createTextNode(' '),button);document.body.prepend(bar);
try{
 window.__srsValidate=validatePilotBackup;
 const owner=await window.__srsAcquire(),engine=await createPilot({storage:window.__srsStorage,locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:true,hostname:location.hostname});
 let current=await AGUReview.pilotMount(engine);
 window.__srsMigrate=raw=>{if(current.enabled)throw Error('Desative o piloto');const result=migrate(AGUBackup20,window.__srsStorage,raw);if(result.added){window.__srsBlocked=true;button.disabled=true;status.textContent='Migração salva. Recarregue antes de estudar.';}return result;};
 window.__srsRollbackExport=()=>rollbackExport(AGUBackup20);
 window.__srsPlanReturn=(base,pilot,origin)=>planReturn(AGUBackup20,base,pilot,origin);
 window.__srsRecover=()=>AGUStudy.recoverPilotLinks();
 let recoveryMessage='';
 if(owner){try{const result=window.__srsRecover();if(result.unresolved.length)recoveryMessage=' · Vínculos pendentes: '+result.unresolved.length;}catch(e){recoveryMessage=' · Avaliações preservadas; vínculo pendente: '+e.message;}}
 function show(){status.textContent=owner?(current.enabled?'Perfil sintético · FSRS ativo':'Perfil sintético · agenda legada'):'Perfil sintético · somente leitura';status.textContent+=recoveryMessage;button.textContent=current.enabled?'Desativar piloto FSRS':'Ativar piloto FSRS';button.disabled=!owner||!!window.__srsBlocked;}
 show();window.__srsReady=true;
 button.addEventListener('click',async()=>{button.disabled=true;try{if(await AGUReview.pilotToggle(!current.enabled))current=await AGUReview.pilotRefresh();show();}catch(e){show();status.textContent=e.message;}});
}catch(e){window.__srsFailure(e);}
