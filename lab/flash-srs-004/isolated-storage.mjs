// Loaded only before the synthetic native overlay in a dedicated loopback origin.
export const LOGICAL='agu_quiz_revisao_inteligente_v1',PHYSICAL='agu_synthetic_flash_srs_004_v1';
export function installStorage(root){
 if(!['127.0.0.1','localhost'].includes(root.location.hostname))throw Error('synthetic origin required');
 let owned=false;const native=root.localStorage;
 const key=k=>k===LOGICAL?PHYSICAL:k;
 root.__srsStorage={
  owner:()=>owned,getItem:k=>native.getItem(key(k)),
  setItem(k,v){if(!owned)throw Error('read only: another tab or incompatible version');native.setItem(key(k),v);},
  removeItem(k){if(!owned)throw Error('read only');native.removeItem(key(k));}
 };
 return {async acquire(){if(!root.navigator.locks)throw Error('Web Locks required');return new Promise((resolve,reject)=>{root.navigator.locks.request('agu-synthetic-native-owner-v1',{ifAvailable:true,mode:'exclusive'},async lock=>{if(!lock){resolve(false);return;}owned=true;resolve(true);await new Promise(()=>{});}).catch(reject);});}};
}
