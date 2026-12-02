'use strict';
// Contratos exatos. A projeção histórica valida hashes antes de remover o piloto;
// smoke de Pages e testes diretos exercitam 6 questões + 8 cartões + 4 baralhos.
const pilot=process.env.AGU_AMB_HISTORICAL_PROJECTION!=='1';
const baseline=Object.freeze({questions:84,cards:109,decks:31});
const active=Object.freeze({questions:90,cards:117,decks:35});
const expected=pilot?active:baseline;
module.exports={baseline,active,expected,deckLabel:new RegExp(expected.cards+' cartões · '+expected.decks+' baralhos')};
