// Experimental S20 boundary wrapper; production module is untouched.
import {KEY,validatePilotBackup} from './pilot.mjs';
export function guardS20(original){
 const required=['validateRecord','validateBundle','previewRestore','restore','capture','importMissing'];
 if(required.some(k=>typeof original?.[k]!=='function'))throw Error('incompatible S20');
 const validateRecord=(key,value)=>original.validateRecord(key,value)&&(key!==KEY||validatePilotBackup(value));
 function validateBundle(raw){
  const b=original.validateBundle(raw);
  if(Object.hasOwn(b.items,KEY)&&!validateRecord(KEY,JSON.parse(b.items[KEY])))throw Error('Invalid FSRS extension in S20');
  return b;
 }
 return {...original,validateRecord,validateBundle,
  capture:()=>validateBundle(original.capture()),
  previewRestore:(raw,opts)=>original.previewRestore(validateBundle(raw),opts),
  restore:(raw,opts)=>original.restore(validateBundle(raw),opts),
  importMissing:raw=>original.importMissing(validateBundle(raw))
 };
}
