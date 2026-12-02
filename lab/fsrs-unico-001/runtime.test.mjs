import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeAdapter} from '../../fsrs-unico-engine.mjs';
import vm from 'node:vm';
const root=new URL('../../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
test('root engine byte-derived from the approved pilot; same FSRS-6 output',async()=>{
 const p=read('fsrs/v2/srs006/pilot.mjs'),cut=p.indexOf('var Ur="agu_quiz_revisao_inteligente_v1"');
 assert.equal(read('fsrs-unico-engine.mjs'),p.slice(0,cut)+'\nexport {kr as makeAdapter};\n');
 const e=await makeAdapter('FSRS-6',.9),at='2026-12-01T12:00:00.000Z';
 const x=e.review(e.newCard('test',at),'errei',at).card;
 assert.equal(+x.dueAt-Date.parse(at),600000);
});
test('root source calls actual engine and removes both fixed scheduling functions',()=>{
 const review=read('revisao-inteligente.js'),index=read('index.html'),vig=read('questoes-vigentes.js');
 assert.ok(review.includes("fsrs.stamp('review'"));
 assert.ok(index.includes("AGUFSRS.stamp('main'"));
 assert.ok(vig.includes("AGUFSRS.stamp('current'"));
 assert.ok(!review.includes('const DAYS=[1,7,21,45]'));
 assert.ok(!index.includes('function schedule(t,stage)'));
 assert.ok(index.includes('reviews:fsrsTopicRows()'));
 assert.ok(read('planejamento-semanal.js').includes('Date.parse(rv.due)<=Date.now()'));
});
test('no fake approval for legacy candidates',()=>{
 const c={};c.globalThis=c;vm.runInNewContext(read('fsrs-unico-runtime.js'),c);
 assert.equal(c.AGUFSRS.approved({editorialStatus:'aprovado'}),false);
 assert.equal(c.AGUFSRS.approved({editorialStatus:'suspenso'}),false);
 assert.equal(c.AGUFSRS.ready,false);
});
