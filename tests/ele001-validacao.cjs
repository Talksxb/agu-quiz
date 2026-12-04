'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),project=require('./ele001-legado.cjs'),fixture=require('./fixtures/ele001-projection.json'),release=require('./fixtures/ele001-release.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const env={AGU_AUTHORED_BACKLOG:[]};env.window=env;
for(const [f,sha] of Object.entries(release)){const bytes=fs.readFileSync(f);A.equal(hash(bytes),sha);vm.runInNewContext(bytes.toString(),env);}
const Q=env.AGU_AUTHORED_BACKLOG,F=env.AGU_ELE001_CARDS;
A.equal(new Set([...Q,...F].map(x=>x.id)).size,24);
A.deepEqual(Array.from(Q,x=>x.type),[...Array(8).fill('ce'),...Array(4).fill('mc')]);
A.deepEqual(Array.from(Q,x=>x.right),[1,1,0,0,1,0,0,1,3,1,4,0]);
for(let i=1;i<=6;i++){const id='ELE-0'+i;A.equal(F.filter(x=>x.code===id).length,2);A.equal(Q.filter(x=>x.reviewCode===id).length,2);}
for(const x of [...Q,...F]){A.equal(x.notOfficial,true);A.equal(x.publicavel,true);const u=new URL(x.link||x.source.url);A.match(u.hostname,/(^|\.)tse\.jus\.br$/);}
for(const [file,row] of Object.entries(fixture)){const s=fs.readFileSync(file,'utf8');A.equal(hash(project(file,s)),row.before);const previous=require('./lei001-historico.cjs').ifActive(s,file);A.throws(()=>project(file,previous+'\n'),/ELE candidato exato/);}
console.log('ELE001_NODE_OK');
