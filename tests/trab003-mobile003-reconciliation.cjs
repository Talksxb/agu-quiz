'use strict';
// Exact composed blob only; original fixtures and hashes remain immutable.
const assert=require('node:assert/strict'),crypto=require('node:crypto'),j=require('./fixtures/trab003-mobile003-reconciliation.json'),t=require('./fixtures/backlog-trab-003.json')['index.html'],m=require('./fixtures/ux-agu-mobile-003-delta.json')['index.html'];
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
function invert(s,d){for(const c of [...d.changes].reverse()){assert.equal(s.split(c.after).length,2,'unique reconciliation anchor');s=s.replace(c.after,()=>c.before)}return s;}
function split(s){assert.equal(blob(s),j.combinedBlob,'exact composed index');const trab=invert(s,m),mobile=invert(s,t);assert.equal(blob(trab),j.trabBlob);assert.equal(blob(mobile),j.mobileBlob);const a=invert(trab,t),b=invert(mobile,m);assert.equal(a,b);assert.equal(blob(a),j.commonBlob);return {trab,mobile,common:a};}
module.exports={split,blob,isCombined:s=>blob(s)===j.combinedBlob};
