'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('node:path'),sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const read=f=>fs.readFileSync(P.join(__dirname,'..',f),'utf8');
const markup=read('index.html'), overlay='dados/legislacao-l13709-integral.js';
const files=[...markup.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>/^dados\/(?:legislacao-|codigos-|relacoes-)/.test(f));
A.equal(files.filter(f=>f===overlay).length,1);
A.equal(files[files.indexOf(overlay)-1],'dados/legislacao-l13874-integral.js');
const env={};env.window=env;vm.createContext(env);
for(const f of files.slice(0,files.indexOf(overlay)))vm.runInContext(read(f),env,{filename:f});
const corp=env.AGU_LEGAL_CORPUS;
const before=corp.laws.find(l=>l.id==='L13709'), original=corp.laws.slice();
const data=read(overlay);
A.equal(sha(data),'d5c5d80868ab120391e53a8b23752dde1ef3b682feaf051afa3c7076b7b7d775');
vm.runInContext(data,env,{filename:overlay});
const law=corp.laws.find(l=>l.id==='L13709'), units=law.articles.flatMap(a=>a.clauses);
A.deepEqual([law.articles.length,units.length,new Set(units.map(u=>u.id)).size],[81,460,460]);
A.deepEqual(corp.laws.filter(l=>l!==law),original.filter(l=>l!==before));
const norm=s=>s.replace(/\s+/g,' ').replace(/\s+([,.;])/g,'$1').trim();
for(const [i,old] of before.articles.entries()){
 const a=law.articles[i]; A.equal(a.id,old.id); A.equal(a.clauses[0].id,old.clauses[0].id);
 A.equal(a.topic,old.topic);
 let leg=old.clauses[0].text;
 for(const note of a.sourceNotices||[]){
  const wrapped='('+note.text+')';
  if(!leg.includes(wrapped)){A.ok(a.sourceNotices.filter(n=>n.text===note.text).length>1 || old.clauses[0].text.includes(note.text),a.id+': nota sem origem');continue;}
  leg=leg.replace(wrapped,'');
 }
 const now=a.clauses.map(u=>u.text).join(' ');
 if(a.id==='L13709:art55-B')A.match(now,/\(Revogado\)\.$/);
 A.equal(norm(a.id==='L13709:art55-B'?now.replace(/ \(Revogado\)\.$/,''):now),norm(leg),a.id);
 const parents=new Set([a.id]);
 for(const u of a.clauses){A.ok(parents.has(u.parentId),u.id); parents.add(u.id);}
}
A.equal(law.structure.length,25);
A.equal(new Set(law.structure.map(x=>x.id)).size,25);
for(const a of law.articles)for(const id of a.structurePath)A.ok(law.structure.some(s=>s.id===id),id);


A.deepEqual(Array.from(units.filter(u=>u.foreignAmendmentQuote),u=>u.id),['L13709:art60:redacao:7','L13709:art60:redacao:16']);
A.deepEqual(Array.from(units.filter(u=>u.textStatus==='veto_placeholder'),u=>u.id),["L13709:art14-A:texto", "L13709:art20:p3", "L13709:art23:II", "L13709:art23:IV", "L13709:art26:p1:II", "L13709:art28:texto", "L13709:art41:p4", "L13709:art52:VII", "L13709:art52:VIII", "L13709:art52:IX", "L13709:art52:p2-A", "L13709:art55:texto", "L13709:art55-L:V", "L13709:art56:texto", "L13709:art57:texto", "L13709:art58:texto", "L13709:art59:texto"]);
A.equal(units.filter(u=>/\(vetado(?: na lei [^)]*)?\)/i.test(u.text)).length,units.filter(u=>u.textStatus==='veto_placeholder').length);
A.deepEqual(Array.from(units.filter(u=>u.textStatus==='revoked_placeholder'),u=>u.id),['L13709:art55-B:texto']);
A.match(units.find(u=>u.id==='L13709:art65:I-A').text,/agosto de 2021/);
A.equal(law.articles.flatMap(a=>a.sourceNotices||[]).length,57);
console.log('L13709_INTEGRAL_VALIDACAO_OK');
