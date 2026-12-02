/* Distribution: logical profile segregation, not a same-origin security boundary. */
(function(root){
'use strict';
if(!(location.origin==="https://talksxb.github.io"&&location.pathname==="/agu-quiz/fsrs/v2/"&&window.top===window.self&&isSecureContext&&!!navigator.locks))throw Error('Origem/versão de distribuição não autorizada');
const original=root.localStorage,prefix="agu_srs_gh_profile_v1:",marker="agu_srs_gh_profile_contract",contract="agu-srs/prod-profile-v1";
let owner=false,requested=false;const compatible=()=>original.getItem(marker)===contract;
const allowed=new Set(["agu_quiz_mvp1_2026","agu_quiz_revisao_inteligente_v1","agu_quiz_planejamento_semanal_v1","agu_caderno_contextual_s15_v1","agu_estudo_integrado_s16_v1","agu_leitor_juridico_s13_v1","agu_consolidacao_s17_v1","agu_quiz_curriculo_repo_v1","agu_quiz_mapeamento_questoes_v1","agu_livros_reader_v1","agu_gov_003_treino_vigente_v1"]);
const readOnly=new Set(["agu_question_bank_preferences_v1"]);
const physical=k=>{if(!allowed.has(String(k)))throw Error("Chave fora do perfil S20");return prefix+String(k);};
function keys(){const out=[];for(let i=0;i<original.length;i++){const k=original.key(i);if(k?.startsWith(prefix))out.push(k.slice(prefix.length));}return out;}
const adapter={owner:()=>owner&&!root.__srsBlocked&&compatible(),getItem:k=>readOnly.has(String(k))?null:compatible()?original.getItem(physical(k)):null,setItem(k,v){if(!adapter.owner())throw Error('Perfil somente leitura');original.setItem(physical(k),String(v));},removeItem(k){if(!adapter.owner())throw Error('Perfil somente leitura');original.removeItem(physical(k));},key:i=>keys()[i]??null,get length(){return keys().length}};
Object.defineProperty(root,'localStorage',{value:adapter,configurable:false,writable:false});
root.__srsStorage=adapter;
root.__srsAcquire=()=>{if(requested)throw Error('ownership already requested');requested=true;if(!root.navigator.locks)throw Error('Web Locks obrigatórios');return new Promise((resolve,reject)=>{root.navigator.locks.request("agu-srs-gh-profile-v1",{ifAvailable:true,mode:'exclusive'},async lock=>{if(!lock){resolve(false);return;}const existing=original.getItem(marker);
 if(keys().some(k=>!allowed.has(k))){root.__srsBlocked=true;resolve(false);return;}
 if(existing!==contract){
  if(existing!==null||keys().length){root.__srsBlocked=true;resolve(false);return;}
  try{original.setItem(marker,contract);}catch(e){root.__srsBlocked=true;resolve(false);return;}
 }
 owner=true;resolve(true);await new Promise(()=>{});}).catch(reject);});};
root.__srsFailure=e=>{root.__srsBlocked=true;const s=root.document.getElementById('srs-pilot-status');if(s)s.textContent='Piloto bloqueado: '+e.message;};
})(window);
