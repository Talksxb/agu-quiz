/* Lei 15.579/2026, arts. 1º e 2º · DOU e vigência 10/12/2026.
 * Fonte oficial: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15579.htm
 * Atualização pontual de CIV-12. Preserva a captura histórica e o ID de leitura.
 */
(function(root){
'use strict';
const laws=root.AGU_LEGAL_CORPUS?.laws?.filter(l=>l.id==='L10406');
if(laws?.length!==1)return;
const articles=laws[0].articles.filter(a=>a.id==='L10406:art206');
if(articles.length!==1)return;
const article=articles[0], result=article.clauses?.filter(u=>u.id==='L10406:art206:texto');
if(result?.length!==1)return;
const existing=result[0];
const base="Art. 206. Prescreve:\n\n§ 1º Em um ano:\n\nI - a pretensão dos hospedeiros ou fornecedores de víveres destinados a consumo no próprio estabelecimento, para o pagamento da hospedagem ou dos alimentos;\n\nII - (Revogado pela Lei nº 15.040, de 2024) Vigência\n\nIII - a pretensão dos tabeliães, auxiliares da justiça, serventuários judiciais, árbitros e peritos, pela percepção de emolumentos, custas e honorários;\n\nIV - a pretensão contra os peritos, pela avaliação dos bens que entraram para a formação do capital de sociedade anônima, contado da publicação da ata da assembléia que aprovar o laudo;\n\nV - a pretensão dos credores não pagos contra os sócios ou acionistas e os liquidantes, contado o prazo da publicação da ata de encerramento da liquidação da sociedade.\n\n§ 2º Em dois anos, a pretensão para haver prestações alimentares, a partir da data em que se vencerem.\n\n§ 3º Em três anos:\n\nI - a pretensão relativa a aluguéis de prédios urbanos ou rústicos;\n\nII - a pretensão para receber prestações vencidas de rendas temporárias ou vitalícias;\n\nIII - a pretensão para haver juros, dividendos ou quaisquer prestações acessórias, pagáveis, em períodos não maiores de um ano, com capitalização ou sem ela;\n\nIV - a pretensão de ressarcimento de enriquecimento sem causa;\n\nV - a pretensão de reparação civil;\n\nVI - a pretensão de restituição dos lucros ou dividendos recebidos de má-fé, correndo o prazo da data em que foi deliberada a distribuição;\n\nVII - a pretensão contra as pessoas em seguida indicadas por violação da lei ou do estatuto, contado o prazo:\n\na) para os fundadores, da publicação dos atos constitutivos da sociedade anônima;\n\nb) para os administradores, ou fiscais, da apresentação, aos sócios, do balanço referente ao exercício em que a violação tenha sido praticada, ou da reunião ou assembléia geral que dela deva tomar conhecimento;\n\nc) para os liquidantes, da primeira assembléia semestral posterior à violação;\n\nVIII - a pretensão para haver o pagamento de título de crédito, a contar do vencimento, ressalvadas as disposições de lei especial;\n\nIX - a pretensão do beneficiário contra o segurador, e a do terceiro prejudicado, no caso de seguro de responsabilidade civil obrigatório.\n\n§ 4º Em quatro anos, a pretensão relativa à tutela, a contar da data da aprovação das contas.\n\n§ 5º Em cinco anos:\n\nI - a pretensão de cobrança de dívidas líquidas constantes de instrumento público ou particular;\n\nII - a pretensão dos profissionais liberais em geral, procuradores judiciais, curadores e professores pelos seus honorários, contado o prazo da conclusão dos serviços, da cessação dos respectivos contratos ou mandato;\n\nIII - a pretensão do vencedor para haver do vencido o que despendeu em juízo.";
const acrescimo="§ 6º Em 20 (vinte) anos, a pretensão de reparação civil de crianças e adolescentes vítimas de crimes contra a dignidade sexual previstos no Decreto-Lei nº 2.848, de 7 de dezembro de 1940 (Código Penal), na Lei nº 8.069, de 13 de julho de 1990 (Estatuto da Criança e do Adolescente), ou em legislação especial, contado o prazo prescricional a partir da data em que a vítima completar 18 (dezoito) anos.";
if(existing.text!==base)return;
existing.text=base+'\n\n'+acrescimo;
article.sourceNotices=[...(article.sourceNotices||[]),{
 text:'O § 6º foi acrescido pela Lei 15.579/2026, em vigor desde 10/12/2026.',
 url:"https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15579.htm"
}];
})(window);
