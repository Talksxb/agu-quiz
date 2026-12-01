'use strict';
const A=require('node:assert/strict'),d=require('./fixtures/fsrs-unico-index-delta.json');
module.exports=s=>{const lines=s.split('\n');for(const h of [...d.hunks].reverse()){A.deepEqual(lines.slice(h.at,h.at+h.after.length),h.after,'FSRS-UNICO: delta index não reconhecido');lines.splice(h.at,h.after.length,...h.before)}return lines.join('\n')};
