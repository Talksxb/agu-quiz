'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('node:path'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const read=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8');
const markup=read('index.html'), overlay='dados/legislacao-l13140-integral.js';
const files=[...markup.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
A.equal(files.filter(f=>f===overlay).length,1);
A.equal(files[files.indexOf(overlay)-1],'dados/legislacao-l9028-integral.js');
const env={};env.window=env;vm.createContext(env);
for(const f of files.slice(0,files.indexOf(overlay)))vm.runInContext(read(f),env,{filename:f});
const corp=env.AGU_LEGAL_CORPUS;
const before=corp.laws.find(l=>l.id==='L13140'), original=corp.laws.slice();
const data=read(overlay);
A.equal(sha(data),'11314f6ee34940b8d8e9b9b411aab84d58575196e62372943ab6957a71ad2d0f');
vm.runInContext(data,env,{filename:overlay});
const law=corp.laws.find(l=>l.id==='L13140'), units=law.articles.flatMap(a=>a.clauses);
A.deepEqual([law.articles.length,units.length,new Set(units.map(u=>u.id)).size],[48,129,129]);
A.deepEqual(corp.laws.filter(l=>l!==law),original.filter(l=>l!==before));
const norm=s=>s.replace(/\s+/g,' ').replace(/\s+([,.;])/g,'$1').trim();
for(const [i,old] of before.articles.entries()){
 const a=law.articles[i]; A.equal(a.id,old.id); A.equal(a.clauses[0].id,old.clauses[0].id);
 A.equal(a.topic,old.topic); A.equal(norm(a.clauses.map(u=>u.text).join(' ')),norm(old.clauses[0].text.replace(/ \(Parágrafo único com redação dada[^)]*\)$/,'')),a.id);
 const parents=new Set([a.id]);
 for(const u of a.clauses){A.ok(parents.has(u.parentId),u.id); parents.add(u.id);}
}
A.equal(law.structure.length,15);
A.equal(new Set(law.structure.map(x=>x.id)).size,15);
for(const a of law.articles)for(const id of a.structurePath)A.ok(law.structure.some(s=>s.id===id),id);
A.deepEqual(units.filter(u=>u.kind==='redacao_citada').map(x=>x.id).join(','),'L13140:art44:redacao:1,L13140:art44:redacao:2,L13140:art45:redacao:14-A');
A.ok(!law.articles.some(a=>a.id==='L13140:art14-A'));
A.equal(units.find(u=>u.id==='L13140:art38:III:a').parentId,'L13140:art38:III');
A.equal(units.find(u=>u.id==='L13140:art30:p1:II').parentId,'L13140:art30:p1');
A.match(law.articles[37].sourceNotices[0].url,/l13327/);
console.log('L13140_INTEGRAL_VALIDACAO_OK');
