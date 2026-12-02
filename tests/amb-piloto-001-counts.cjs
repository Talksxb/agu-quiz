'use strict';
// Contratos exatos. A projeção histórica valida hashes antes de remover o piloto;
// smoke de Pages e testes diretos exercitam 6 questões + 8 cartões + 4 baralhos.
const pilot=process.env.AGU_AMB_HISTORICAL_PROJECTION!=='1';
const baseline=Object.freeze({questions:84,cards:109,decks:31});
const active=Object.freeze({questions:90,cards:117,decks:35});
// Somente a verificação real de Pages usa o estado cumulativo. A projeção local
// segue executando as mesmas asserções do predecessor, sem os módulos PEN-05.
const activatedPEN05=Object.freeze({questions:100,cards:124,decks:36});
const baselineWithPEN05=Object.freeze({questions:94,cards:116,decks:32});
const pen05Published=Boolean(process.env.AGU_TEST_URL);
const expected=pilot?(pen05Published?activatedPEN05:active):baseline;
module.exports={baseline,active,expected,activatedPEN05,baselineWithPEN05,deckLabel:new RegExp(expected.cards+' cartões · '+expected.decks+' baralhos')};
