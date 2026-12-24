'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('node:crypto');
const d=require('./fixtures/aut240-adm07-projection.json'),sha=s=>C.createHash('sha256').update(s).digest('hex');
function split(s){
 const parts=s.split(d.marker);
 if(parts.length===1){A.equal(sha(s),d.before);return {legacy:s,rows:[],delta:''};}
 A.equal(parts.length,2);A.equal(sha(s),d.after);A.equal(sha(parts[0]),d.before);
 const delta=d.marker+parts[1];A.equal(sha(delta),d.delta);
 const ctx={window:{AGU_AUTHORED_BACKLOG:[]}};vm.runInNewContext(delta,ctx);
 const rows=JSON.parse(JSON.stringify(ctx.window.AGU_AUTHORED_BACKLOG));A.deepEqual(rows.map(q=>q.id),d.ids);
 for(const [i,q] of rows.entries()){
  A.equal(q.publicavel,true);A.equal(q.notOfficial,true);A.deepEqual(q.curricularIds,['ADM-25']);
  A.equal(sha(JSON.stringify({...q,publicavel:false})),d.rowSha[i]);
 }
 return {legacy:parts[0],rows,delta};
}
module.exports={split,d};
if(require.main===module){
 const s=fs.readFileSync(path.join(__dirname,'..',d.asset),'utf8'),t=split(s);
 A.equal(t.rows.length,4);A.equal(split(t.legacy).rows.length,0);
 A.throws(()=>split(s+'\n'));A.throws(()=>split(t.legacy+'\n'));
 console.log('AUT240_ADM07_PROJECTION_OK');
}
