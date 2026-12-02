'use strict';
const assert=require('node:assert/strict'),historic=require('./aud-ux-011-legado.cjs'),delta=require('./fixtures/fsrs-unico-aud-ux-011-delta.json');
// No fallback, no update to historical hashes. An unknown delta fails closed.
module.exports=function(source){
 const lines=source.split('\n');
 for(const h of [...delta.hunks].reverse()){
  assert.deepEqual(lines.slice(h.at,h.at+h.after.length),h.after,'FSRS-UNICO: delta não reconhecido');
  lines.splice(h.at,h.after.length,...h.before);
 }
 return {baseline:lines.join('\n'),old:historic(lines.join('\n'))};
};
