/* Dedicated loopback candidate: all native categories share a private prefix. */
(function(root){
'use strict';
if(!['127.0.0.1','localhost'].includes(root.location.hostname))throw Error('Origem sintética obrigatória');
const original=root.localStorage,prefix='agu_srs004_isolated_v1:';
let owner=false,requested=false;
const physical=k=>prefix+String(k);
function keys(){const out=[];for(let i=0;i<original.length;i++){const k=original.key(i);if(k?.startsWith(prefix))out.push(k.slice(prefix.length));}return out;}
const adapter={owner:()=>owner&&!root.__srsBlocked,getItem:k=>original.getItem(physical(k)),setItem(k,v){if(!adapter.owner())throw Error('Perfil somente leitura');original.setItem(physical(k),String(v));},removeItem(k){if(!adapter.owner())throw Error('Perfil somente leitura');original.removeItem(physical(k));},key:i=>keys()[i]??null,get length(){return keys().length}};
Object.defineProperty(root,'localStorage',{value:adapter,configurable:false,writable:false});
root.__srsStorage=adapter;
root.__srsAcquire=()=>{if(requested)throw Error('ownership already requested');requested=true;if(!root.navigator.locks)throw Error('Web Locks obrigatórios');return new Promise((resolve,reject)=>{root.navigator.locks.request('agu-srs004-isolated-all-categories-v1',{ifAvailable:true,mode:'exclusive'},async lock=>{if(!lock){resolve(false);return;}owner=true;resolve(true);await new Promise(()=>{});}).catch(reject);});};
root.__srsFailure=e=>{root.__srsBlocked=true;const s=root.document.getElementById('srs-pilot-status');if(s)s.textContent='Piloto bloqueado: '+e.message;};
})(window);
