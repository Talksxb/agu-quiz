'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('node:path'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const read=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8');
const markup=read('index.html'), overlay='dados/legislacao-l12527-integral.js';
const files=[...markup.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
A.equal(files.filter(f=>f===overlay).length,1);
A.equal(files[files.indexOf(overlay)-1],'dados/legislacao-l13140-integral.js');
const env={};env.window=env;vm.createContext(env);
for(const f of files.slice(0,files.indexOf(overlay)))vm.runInContext(read(f),env,{filename:f});
const corp=env.AGU_LEGAL_CORPUS;
const before=corp.laws.find(l=>l.id==='L12527'), original=corp.laws.slice();
const data=read(overlay);
A.equal(sha(data),'c2f2ad0e1b957cff84d525634121dd7fa73520a3433fcc2d9454ec474d8f7ad4');
vm.runInContext(data,env,{filename:overlay});
const law=corp.laws.find(l=>l.id==='L12527'), units=law.articles.flatMap(a=>a.clauses);
A.deepEqual([law.articles.length,units.length,new Set(units.map(u=>u.id)).size],[49,246,246]);
A.deepEqual(corp.laws.filter(l=>l!==law),original.filter(l=>l!==before));
const norm=s=>s.replace(/\s+/g,' ').replace(/\s+([,.;])/g,'$1').trim();
for(const [i,old] of before.articles.entries()){
 const a=law.articles[i]; A.equal(a.id,old.id); A.equal(a.clauses[0].id,old.clauses[0].id);
 A.equal(a.topic,old.topic);
 let leg=old.clauses[0].text;
 for(const note of a.sourceNotices||[]){const wrapped='('+note.text+')';A.equal(leg.split(wrapped).length,2);leg=leg.replace(wrapped,'');}
 A.equal(norm(a.clauses.map(u=>u.text).join(' ')),norm(leg),a.id);
 const parents=new Set([a.id]);
 for(const u of a.clauses){A.ok(parents.has(u.parentId),u.id); parents.add(u.id);}
}
A.equal(law.structure.length,13);
A.equal(new Set(law.structure.map(x=>x.id)).size,13);
for(const a of law.articles)for(const id of a.structurePath)A.ok(law.structure.some(s=>s.id===id),id);
A.equal(units.filter(u=>u.kind==='redacao_citada').map(x=>x.id).join(','),'L12527:art43:redacao:116,L12527:art44:redacao:126-A');
A.equal(units.filter(u=>u.textStatus==='veto_placeholder').map(x=>x.id).join(','),'L12527:art7:VIII,L12527:art19:texto,L12527:art19:p1,L12527:art35:texto');
A.ok(units.some(x=>x.id==='L12527:art35:p1:III'&&!x.textStatus));
A.equal(law.articles.flatMap(a=>a.sourceNotices||[]).length,5);
console.log('L12527_INTEGRAL_VALIDACAO_OK');
