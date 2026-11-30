import {createPilot,validatePilotBackup} from '/__pilot.js';
const bar=document.createElement('section');bar.setAttribute('aria-label','Piloto sintético');bar.style.cssText='padding:8px 12px;border-bottom:1px solid #805077';
const status=document.createElement('span');status.id='srs-pilot-status';status.setAttribute('role','status');status.textContent='Inicializando perfil sintético…';
const button=document.createElement('button');button.type='button';button.id='srs-pilot-toggle';button.disabled=true;button.textContent='Ativar piloto FSRS';bar.append(status,document.createTextNode(' '),button);document.body.prepend(bar);
try{
 window.__srsValidate=validatePilotBackup;
 const owner=await window.__srsAcquire(),engine=await createPilot({storage:window.__srsStorage,locks:navigator.locks,catalog:AGUReview.deckList().flatMap(d=>d.cards),synthetic:true,hostname:location.hostname});
 let current=await AGUReview.pilotMount(engine);
 function show(){status.textContent=owner?(current.enabled?'Perfil sintético · FSRS ativo':'Perfil sintético · agenda legada'):'Perfil sintético · somente leitura';button.textContent=current.enabled?'Desativar piloto FSRS':'Ativar piloto FSRS';button.disabled=!owner||!!window.__srsBlocked;}
 show();window.__srsReady=true;
 button.addEventListener('click',async()=>{button.disabled=true;try{if(await AGUReview.pilotToggle(!current.enabled))current=await AGUReview.pilotRefresh();show();}catch(e){show();status.textContent=e.message;}});
}catch(e){window.__srsFailure(e);}
