'use strict';
// Contratos exatos. A projeção histórica valida hashes antes de remover o piloto;
// smoke de Pages e testes diretos exercitam 6 questões + 8 cartões + 4 baralhos.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const ele=html.includes('<script src="dados/questoes-autorais-ele001.js"></script>');
const enap=html.includes('<script src="dados/flashcards-enap-tgpfh01.js"></script>');
const enapQ=html.includes('<script src="dados/questoes-autorais-enap-tgpfh01.js"></script>');
const esp=Object.freeze({questions:html.includes('<script src="dados/questoes-autorais-esp-ia01.js"></script>')?16:0,cards:html.includes('<script src="dados/flashcards-esp-ia01.js"></script>')?17:0,decks:html.includes('<script src="dados/flashcards-esp-ia01.js"></script>')?1:0});
// ESP-IA-01A: incremento separado, sem atualizar os números históricos.
const esp01aFiles=['dados/questoes-autorais-esp-ia01a.js','dados/flashcards-esp-ia01a.js'];
const active01a=esp01aFiles.map(file=>html.includes('<script src="'+file+'"></script>'));
require('node:assert/strict').equal(active01a[0],active01a[1],'carregamento atômico dos dois acervos 01A');
const esp01a=Object.freeze({questions:active01a[0]?8:0,cards:active01a[1]?8:0,decks:active01a[1]?1:0});
const adm=html.includes('<script src="dados/questoes-autorais-adm-spr01.js"></script>')?12:0;
const tg=Object.freeze({questions:html.includes('<script src="dados/questoes-autorais-enap-tgpfh02.js"></script>')?10:0,cards:html.includes('<script src="dados/flashcards-enap-tgpfh02.js"></script>')?8:0,decks:html.includes('<script src="dados/flashcards-enap-tgpfh02.js"></script>')?1:0});
const fcActive=html.includes('<script src="dados/flashcards-fc-acelerado-001.js"></script>');
const fc001=Object.freeze({cards:fcActive?49:0,decks:fcActive?6:0});
const dfActive=html.includes('<script src="dados/flashcards-tjdft-df001.js"></script>');
const dfFixture=require('./fixtures/tjdft-df001-projection.json');
const df=Object.freeze({cards:dfActive?dfFixture.baseline.deltaCards:0,decks:dfActive?dfFixture.baseline.deltaDecks:0,ids:dfActive?Object.keys(dfFixture.ids):[]});
const df2File='dados/flashcards-tjdft-df002.js',df2Fixture=require('./fixtures/tjdft-df002-projection.json');
const df2Active=html.includes('<script src="'+df2File+'"></script>');
const df2=Object.freeze({cards:df2Active?df2Fixture.baseline.deltaCards:0,decks:df2Active?df2Fixture.baseline.deltaDecks:0,ids:df2Active?Object.keys(df2Fixture.ids):[],topics:df2Active?Object.keys(df2Fixture.titles):[],asset:df2File});
const df4Asset='dados/flashcards-tjdft-df004.js',df4Fixture=require('./fixtures/tjdft-df004-projection.json');
const df4Active=html.includes('<script src="'+df4Asset+'"></script>');
const df4=Object.freeze({cards:df4Active?df4Fixture.baseline.deltaCards:0,decks:df4Active?df4Fixture.baseline.deltaDecks:0,ids:df4Active?Object.keys(df4Fixture.ids):[],topics:df4Active?Object.keys(df4Fixture.titles):[],asset:df4Asset});
const df3F=require('./fixtures/tjdft-df003-projection.json'),df3On=html.includes('<script src="'+df3F.asset+'"></script>');
const df3=Object.freeze({cards:df3On?8:0,decks:df3On?3:0,ids:df3On?Object.keys(df3F.ids):[],topics:df3On?Object.keys(df3F.titles):[],asset:df3F.asset});
const mora=html.includes('<script src="dados/flashcards-civ-mora-leitura.js"></script>')?8:0;
const pagIds=html.includes('<script src="dados/flashcards-civ-pag03.js"></script>')?require('./fixtures/civ-pag03-projection.json').ids:[];
const civ04=require('./fixtures/civ-formacao04-projection.json');
const formacao=html.includes('<script src="'+civ04.asset+'"></script>')?civ04.deltaCards:0;
const civ=Object.freeze({cards:mora+pagIds.length+formacao,mora,pagIds,formacao});
const piso=require('./enap-piso-validacao.cjs').rows.length;
const aut240=require('./aut240-lote02-validacao.cjs').rows.length+require('./aut240-adm03-validacao.cjs').rows.length+require('./aut240-pc04-validacao.cjs').rows.length;
const withEle=x=>({questions:x.questions+(ele?12+(enapQ?10:0):0)+esp.questions+esp01a.questions+adm+tg.questions+piso+aut240,cards:x.cards+(ele?12+(enap?8:0):0)+esp.cards+esp01a.cards+tg.cards+fc001.cards+civ.cards+df.cards+df2.cards+df4.cards+df3.cards,decks:x.decks+(ele?6+(enap?1:0):0)+esp.decks+esp01a.decks+tg.decks+fc001.decks+df.decks+df2.decks+df4.decks+df3.decks});
const hasPC16=html.includes('<script src="dados/questoes-autorais-pc16.js"></script>');
const pilot=process.env.AGU_AMB_HISTORICAL_PROJECTION!=='1';
const baseline=Object.freeze({questions:84,cards:109,decks:31});
const active=Object.freeze({questions:90,cards:117,decks:35});
// Tanto o checkout ativo do PR como Pages usam o estado cumulativo.
// Somente as projeções históricas autenticadas exercitam retratos anteriores.
const activatedPEN05=Object.freeze(hasPC16?{questions:108,cards:134,decks:37}:{questions:100,cards:124,decks:36});
const baselineWithPEN05=Object.freeze(hasPC16?{questions:102,cards:126,decks:33}:{questions:94,cards:116,decks:32});
const pen05=process.env.AGU_PEN05_HISTORICAL_PROJECTION!=='1';
const expected=pilot?(pen05?withEle(activatedPEN05):withEle(active)):baseline;
module.exports={civ,df,df2,df3,df4,esp,esp01a,esp01aFiles,adm,tg,fc001,piso,aut240,baseline,active,expected,activatedPEN05:withEle(activatedPEN05),baselineWithPEN05:withEle(baselineWithPEN05),deckLabel:new RegExp(expected.cards+' cartões · '+expected.decks+' baralhos')};
