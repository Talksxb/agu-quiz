'use strict';
const A=require('node:assert/strict'),d=require('./fixtures/fsrs-unico-protected-delta.json');
module.exports=(s,file)=>{if(!Object.hasOwn(d.files,file))return s;const lines=s.split('\n');for(const h of [...d.files[file].hunks].reverse()){A.deepEqual(lines.slice(h.at,h.at+h.after.length),h.after,'FSRS-UNICO: delta protegido não reconhecido '+file);lines.splice(h.at,h.after.length,...h.before)}return lines.join('\n')};
