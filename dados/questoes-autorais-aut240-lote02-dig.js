/* AUT240: questões autorais e inéditas, fora do piso ENAP. */
window.AGU_AUTHORED_BACKLOG.push(...[
  {
    "id": "AUT240-DIG-001",
    "kind": "questao_autoral_mc",
    "curricularIds": [
      "ENAP-DIG-03"
    ],
    "origin": "autoral",
    "title": "Dispensa de instrumento e repasse subsequente",
    "type": "mc",
    "stem": "Em 10 de dezembro de 2026, já publicado o Decreto nº 13.201/2026, um ministério autoriza, após avaliação motivada, uma autarquia federal a consultar os dados pessoais não públicos estritamente necessários à análise de um benefício federal. Foram atendidos os requisitos legais, os controles de acesso e os padrões aplicáveis. Autarquia e ministério não celebraram convênio. Na sequência, uma fundação pública federal vinculada ao Executivo e que executa a mesma política solicita à autarquia o envio dos dados recebidos. O ministério não autorizou esse novo repasse. Considerando apenas os requisitos para essas duas operações, assinale a opção correta.",
    "opts": [
      "O primeiro compartilhamento exige convênio porque envolve dados pessoais; celebrado o convênio, a fundação pode receber os mesmos dados por executar a política.",
      "A falta de convênio não impede o primeiro compartilhamento; na segunda operação, a decisão motivada da autarquia pode suprir a anuência do ministério se o acesso for rastreável.",
      "O ministério pode autorizar a consulta sem convênio, mas a autarquia só pode enviar os dados à fundação se celebrar com ela um instrumento específico de cooperação.",
      "A primeira consulta dispensa convênio, não os deveres de proteção dos dados. O repasse exige autorização prévia e expressa do ministério, além dos demais requisitos.",
      "A dispensa de convênio abrange as duas operações, e a decisão que autorizou a primeira basta para o repasse entre órgãos e entidades federais quando a finalidade coincide."
    ],
    "right": 3,
    "gabarito": "D",
    "dim": "aplicação",
    "level": 3,
    "why": "A. A natureza pessoal dos dados exige proteção e controle, mas não cria, por si, a formalidade de convênio dispensada pelo art. 30. Além disso, convênio inicial não autoriza repasse por extensão.\nB. A primeira oração procede. Rastreabilidade e motivação do recebedor não substituem a autorização expressa e prévia do cedente exigida no art. 32, parágrafo único.\nC. Acerta a primeira conclusão. O segundo problema não se resolve com convênio entre autarquia e fundação, pois o ministério cedente não autorizou o novo repasse.\nD. A dispensa formal do art. 30 convive com os arts. 26–29 e a LGPD. Para dados não públicos já recebidos, o art. 32 exige autorização prévia e expressa do cedente para novo compartilhamento.\nE. A finalidade coincidente e o âmbito federal são relevantes, mas não ampliam o alcance da decisão inicial nem afastam a condição específica do art. 32.\n\nFato decisivo: O acesso inicial foi motivadamente autorizado; o repasse dos dados não públicos recebidos não teve autorização prévia e expressa do cedente original.\n\nContraprova: Se, antes do envio, o ministério autorizasse expressamente o repasse à fundação, desapareceria esse óbice específico. Ainda seria necessário verificar finalidade, minimização, segurança, sigilo e controles da segunda operação.\n\nLimite: Corte na data de publicação indicada na versão oficial e no art. 55. Não se presume implementação instantânea de padrões nem maturidade do sistema: os requisitos aplicáveis à primeira operação são dados do caso. O art. 50 regula transição. Não extrapolar o art. 30 para entes municipais ou particulares.",
    "topic": "DIG/LGPD e proteção de dados",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "6d2d23be27a63e2a07ce95ff347b9aa89da6b5a7452dd6b4d80041ed74ae0fa7",
    "source": {
      "label": "Decreto nº 13.201/2026, arts. 1º, §§ 1º e 3º, 2º, V–VI, 26–30, 32, parágrafo único, 33, IV, 34, 50 e 55",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13201.htm",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "Decreto nº 13.201/2026, arts. 1º, §§ 1º e 3º, 2º, V–VI, 26–30, 32, parágrafo único, 33, IV, 34, 50 e 55",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d13201.htm",
      "checked": "2026-12-10",
      "basis": "O acesso inicial foi motivadamente autorizado; o repasse dos dados não públicos recebidos não teve autorização prévia e expressa do cedente original.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [
        {
          "label": "LGPD, arts. 6º, I–III e VII, 23 e 26",
          "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm"
        }
      ],
      "kind": "norma"
    }
  },
  {
    "id": "AUT240-DIG-002",
    "kind": "questao_autoral_mc",
    "curricularIds": [
      "ENAP-DIG-02"
    ],
    "origin": "autoral",
    "title": "Pesquisa em saúde pública e pseudonimização",
    "type": "mc",
    "stem": "Um órgão de pesquisa realiza estudo em saúde pública com uma base pessoal acessada ao amparo da LGPD. A equipe substituiu identificadores diretos por códigos, mas conserva, separada e protegida, a tabela que liga os códigos às pessoas. A coordenação quer enviar as linhas codificadas a uma consultoria independente, para análise em ambiente próprio, e publicar um gráfico cujas categorias raras permitem identificar participantes e associá-los a diagnósticos com informações públicas prontamente disponíveis. Assinale a orientação correta.",
    "opts": [
      "O envio é admissível se a consultoria não receber a tabela de correspondência. O gráfico deve ser reformulado, pois a combinação das categorias pode revelar diagnósticos individuais.",
      "Nessas condições, os códigos não tornam a base anônima. É vedado enviar as linhas à consultoria, e o gráfico precisa ser reformulado para não revelar dados pessoais.",
      "A base continua pessoal, de modo que não cabe enviar as linhas. O gráfico pode ser publicado porque a apresentação agregada afasta a vedação aplicável a excertos identificáveis.",
      "O envio pode ocorrer sob compromisso contratual de sigilo e finalidade exclusiva de estudo. O gráfico, em contrapartida, não pode permitir a identificação de participantes.",
      "A separação da tabela permite qualificar as linhas como anonimizadas para envio externo. Quanto ao gráfico, o controle é preservar fora da publicação os códigos utilizados no estudo."
    ],
    "right": 1,
    "gabarito": "B",
    "dim": "aplicação",
    "level": 3,
    "why": "A. É correto reformular o gráfico. A falta da tabela na consultoria não torna a base anônima porque a associação segue disponível ao órgão. O art. 13, § 2º, veda a transferência de dados pessoais nesse recorte.\nB. O tratamento interno com a chave separada configura pseudonimização, não anonimização. O art. 13, §§ 1º e 2º, impede tanto enviar os dados ao terceiro quanto revelar dados pessoais na divulgação de resultados.\nC. Acerta a vedação de transferência. O formato agregado não neutraliza a reidentificação efetiva do gráfico nem dispensa o art. 13, § 1º.\nD. Sigilo contratual e finalidade científica não derrogam o art. 13, § 2º. A lei exige tratamento dos dados pessoais no âmbito do órgão; a restrição relativa ao gráfico está correta.\nE. Manter a chave segregada faz parte da pseudonimização. Sem códigos no gráfico ainda pode haver revelação por combinação de atributos, exatamente o que ocorre no caso.\n\nFato decisivo: O órgão consegue reatribuir os códigos por meios próprios e o gráfico permite reidentificação com informações facilmente disponíveis.\n\nContraprova: Se o gráfico agregasse as categorias de modo que não fosse razoavelmente possível identificar qualquer participante, a proibição de revelar dados pessoais deixaria de impedir sua publicação. A mudança no gráfico não liberaria o envio da base codificada.\n\nLimite: Estudos em saúde pública no regime específico do art. 13. Não se conclui que qualquer colaboração técnica com órgão de pesquisa é vedada; a opção envolve envio de linhas pessoais a terceiro que analisa em ambiente próprio. Não se declara a legalidade de qualquer publicação agregada em abstrato.",
    "topic": "DIG/LGPD e proteção de dados",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "7172c5c61fe4d1b7b594e3275074d5c970b3cef013c2cdaffaac37326ac7de32",
    "source": {
      "label": "LGPD, arts. 5º, II–III e XI, 11, II, c, 12, caput e § 1º, e 13, caput e §§ 1º, 2º e 4º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "LGPD, arts. 5º, II–III e XI, 11, II, c, 12, caput e § 1º, e 13, caput e §§ 1º, 2º e 4º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm",
      "checked": "2026-12-10",
      "basis": "O órgão consegue reatribuir os códigos por meios próprios e o gráfico permite reidentificação com informações facilmente disponíveis.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [],
      "kind": "norma"
    }
  },
  {
    "id": "AUT240-DIG-003",
    "kind": "questao_autoral_mc",
    "curricularIds": [
      "ENAP-DIG-05"
    ],
    "origin": "autoral",
    "title": "Nível mínimo de assinatura e habilitação prévia",
    "type": "mc",
    "stem": "Um ministério recebe um requerimento de baixo impacto e sem informação protegida por grau de sigilo. A norma aplicável já admite a assinatura simples nesse fluxo. A cidadã utiliza assinatura qualificada com certificado ICP-Brasil válido, mas o protocolo recusa o documento porque ela não fez um cadastro específico exigido de signatários com certificado. Em outro expediente administrativo, o Ministro de Estado assina, pessoalmente, um ato eletrônico com meio de assinatura avançada reconhecido pelo ministério, sem certificado ICP-Brasil. Não se discute cadastramento para acesso ao serviço, mas somente o requisito prévio para aceitar a assinatura. À luz da Lei nº 14.063/2020, assinale a opção correta.",
    "opts": [
      "O protocolo pode exigir cadastro específico da signatária, pois a assinatura qualificada não dispensa exigências próprias de reconhecimento; para o ato do Ministro, é necessária assinatura qualificada.",
      "O requerimento pode ser recusado por não seguir o nível indicado para o fluxo; o ato ministerial pode permanecer com assinatura avançada se o meio assegurar sua integridade.",
      "A assinatura qualificada no requerimento deve ser admitida sem cadastro prévio; a mesma regra permite ao Ministro utilizar assinatura avançada se houver certificação de autoria e de integridade.",
      "O requerimento pode ser recebido sem cadastro, desde que a cidadã use a assinatura simples prevista para o fluxo; para o ato ministerial, o certificado ICP-Brasil é exigível.",
      "O protocolo deve aceitar a assinatura qualificada sem esse cadastro; a assinatura avançada não basta para o ato assinado pessoalmente pelo Ministro."
    ],
    "right": 4,
    "gabarito": "E",
    "dim": "aplicação",
    "level": 3,
    "why": "A. Acerta a exigência ministerial, mas o art. 5º, § 1º, III, afasta cadastro prévio como condição para aceitar assinatura qualificada.\nB. O nível previsto funciona como piso, não como exclusividade da assinatura simples. A integridade da assinatura avançada não satisfaz o art. 5º, § 2º, I.\nC. A primeira conclusão é correta. A admissão de modalidade qualificada em qualquer interação não implica admitir modalidade inferior quando a lei exige qualificada.\nD. Acerta a exigência aplicável ao ato ministerial. A cidadã não precisa trocar o certificado por uma assinatura de nível simples; a qualificada é admitida inclusive nesse fluxo.\nE. O art. 5º, § 1º, III, cobre a assinatura da cidadã, e o § 2º, I, exige a qualificada para ato assinado pelo Ministro. Reconhecer uma assinatura como avançada não a torna qualificada.\n\nFato decisivo: Há certificado ICP-Brasil válido no requerimento, mas não no ato assinado pessoalmente pelo Ministro.\n\nContraprova: Se o segundo expediente fosse assinado por servidor não enquadrado no § 2º, I, em interação cujo nível mínimo admitisse a modalidade avançada, satisfeitos os demais requisitos e inexistente obrigação legal de qualificada, não se imporia certificado ICP-Brasil apenas por se tratar de ato interno.\n\nLimite: Ambos os expedientes são administrativos, com órgão da administração direta. Não se afirma que acesso a serviço em si dispense identificação do usuário, que assinatura qualificada sana outros defeitos ou que esse capítulo rege processos judiciais.",
    "topic": "DIG/Governo Digital e assinaturas",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "7e3cf113017bd19deb276ca59b6eb4f997e0549462696bfd103d2317685a90ef",
    "source": {
      "label": "Lei nº 14.063/2020, arts. 2º, I–II, 3º, III–IV, 4º, I–III, e 5º, caput, § 1º, I–III, § 2º, I, e § 4º; texto atualizado Câmara",
      "url": "https://www2.camara.leg.br/legin/fed/lei/2020/lei-14063-23-setembro-2020-790659-normaatualizada-pl.html",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "Lei nº 14.063/2020, arts. 2º, I–II, 3º, III–IV, 4º, I–III, e 5º, caput, § 1º, I–III, § 2º, I, e § 4º; texto atualizado Câmara",
      "url": "https://www2.camara.leg.br/legin/fed/lei/2020/lei-14063-23-setembro-2020-790659-normaatualizada-pl.html",
      "checked": "2026-12-10",
      "basis": "Há certificado ICP-Brasil válido no requerimento, mas não no ato assinado pessoalmente pelo Ministro.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [
        {
          "label": "Lei nº 14.063/2020, mesmos dispositivos; publicação e remissão para texto compilado",
          "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l14063.htm"
        }
      ],
      "kind": "norma"
    }
  },
  {
    "id": "AUT240-DIG-004",
    "kind": "questao_autoral_mc",
    "curricularIds": [
      "ENAP-DIG-08"
    ],
    "origin": "autoral",
    "title": "Dado cadastral e registro associado a um usuário",
    "type": "mc",
    "stem": "Uma autoridade administrativa legalmente competente para requisitar dados cadastrais apresenta a um provedor de aplicações o fundamento legal expresso e a motivação do pedido. Quanto a uma pessoa identificada, pede o nome e o endereço cadastrado e, para descobrir se ela usou o serviço em datas delimitadas, pede também os registros de acesso associados à conta. Em outro ponto do mesmo documento, solicita endereços cadastrais de todos os usuários de um bairro, sem indicação das pessoas. O provedor mantém esses dados e não existe ordem judicial. Qual é a resposta mais adequada à luz do Marco Civil da Internet e de seu regulamento?",
    "opts": [
      "O provedor pode fornecer, sem ordem judicial, o nome e o endereço da pessoa indicada. Não cabe fornecer os registros nem os endereços pedidos genericamente.",
      "O nome e o endereço individualizados e os endereços do bairro podem ser fornecidos, porque ambos são dados cadastrais. A obtenção dos registros de acesso exige ordem judicial.",
      "O nome, o endereço e os registros de acesso da conta podem ser fornecidos, pois todos permitem confirmar a identidade de uma pessoa indicada. Excluem-se apenas os dados solicitados para o bairro.",
      "A cumulação de pedidos de categorias diferentes exige remeter o requerimento inteiro ao Judiciário. O nome e o endereço seguem a mesma regra de acesso dos registros quando constam do mesmo documento.",
      "O nome e o endereço individualizados podem ser fornecidos, assim como certidão com as datas e os horários extraídos dos registros, desde que não se entregue cópia integral dos arquivos. Exclui-se a lista do bairro."
    ],
    "right": 0,
    "gabarito": "A",
    "dim": "aplicação",
    "level": 3,
    "why": "A. O pedido cadastral individualizado preenche os requisitos descritos. O art. 10, § 1º, alcança registros associados a dados pessoais; o art. 15, § 3º, exige autorização judicial prévia para a disponibilização dos registros. O Decreto veda o pedido cadastral coletivo genérico ou inespecífico.\nB. Acerta o tratamento dos registros. O fato de endereço ser cadastro não supre a individualização do pedido do bairro exigida pelo Decreto, art. 11, § 3º.\nC. O art. 10, § 1º, expressamente mantém a reserva judicial ainda que os registros estejam associados a informações identificadoras. A qualificação cadastral não decorre da utilidade para identificar.\nD. Uma parte do documento pede cadastro e já observa os requisitos próprios; nada no art. 10 faz a reserva dos registros contaminar automaticamente o segmento autônomo do pedido.\nE. Certificar datas e horários extraídos dos registros revela seu conteúdo quanto àquela pessoa. O formato não muda a natureza da informação nem afasta a autorização judicial prévia para sua disponibilização, exigida pelo art. 15, § 3º. A requisição cadastral não dá fundamento para essa entrega.\n\nFato decisivo: O dado de uso é derivado dos eventos registrados, não se torna cadastro por estar associado à conta; o grupo de bairro não delimita as pessoas abrangidas.\n\nContraprova: Se a autoridade substituísse o pedido genérico por um recorte com identificação das pessoas, mantivesse motivação adequada e especificasse quais dados cadastrais pretende, desapareceria o defeito formal específico do § 3º; isso não daria acesso aos eventos de uso.\n\nLimite: A lei específica que confere competência cadastral foi expressamente dada como premissa, sem atribuí-la a um cargo real. Não se discute pedido cautelar de guarda, art. 22, interceptação, obtenção por autoridade sem competência ou resposta estatística sem individualização.",
    "topic": "DIG/Registros e dados cadastrais (Marco Civil)",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "ad201621910ec47696fac5d17bc335cc304c7e9c2f1b1beec17dd997e7315853",
    "source": {
      "label": "Marco Civil da Internet, arts. 5º, VIII, 10, caput e §§ 1º e 3º, e 15, § 3º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "Marco Civil da Internet, arts. 5º, VIII, 10, caput e §§ 1º e 3º, e 15, § 3º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm",
      "checked": "2026-12-10",
      "basis": "O dado de uso é derivado dos eventos registrados, não se torna cadastro por estar associado à conta; o grupo de bairro não delimita as pessoas abrangidas.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [
        {
          "label": "Decreto nº 8.771/2016, art. 11, caput e §§ 1º–3º, texto compilado",
          "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/decreto/d8771.htm"
        }
      ],
      "kind": "norma"
    }
  },
  {
    "id": "AUT240-DIG-005",
    "kind": "questao_autoral_ce",
    "curricularIds": [
      "ENAP-DIG-02"
    ],
    "origin": "autoral",
    "title": "Ciência do controlador e risco relevante",
    "type": "ce",
    "stem": "Na segunda-feira, o operador informa a uma autarquia federal que houve um alerta numa pasta, sem saber se o episódio afetou dados pessoais. Na quinta-feira, a autarquia, como controladora, toma conhecimento de que um destinatário não autorizado recebeu e pôde ler uma relação com diagnósticos de pacientes identificados. A avaliação indica potencial significativo de discriminação, mas não há confirmação de que alguém tenha sofrido dano. Inexistindo prazo especial, a autarquia deve comunicar o incidente à ANPD e aos titulares no prazo de três dias úteis contados da ciência, na quinta-feira, de que o episódio afetou dados pessoais, sem aguardar prova de dano efetivo.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 0,
    "gabarito": "Certo",
    "dim": "aplicação",
    "level": 3,
    "why": "O art. 48 e os arts. 4º–5º do RCIS exigem comunicação pelo controlador ante risco ou dano relevante. A hipótese reúne impacto potencial significativo e dados sensíveis. Os arts. 6º e 9º ligam os três dias úteis à ciência, pelo controlador, de que o episódio afetou dados pessoais. Não se exige que o dano esteja consumado.\nConsiderar o item errado exigiria deslocar o termo inicial para o mero alerta, aguardar o relatório final ou provar dano efetivo. Nenhuma dessas hipóteses substitui o fato da ciência qualificada descrita na questão.\n\nFato decisivo: A quinta-feira é o primeiro momento em que a controladora soube que dados pessoais foram afetados; diagnósticos identificáveis mais risco significativo de discriminação satisfazem o critério narrado.\n\nContraprova: Se o operador já tivesse informado na segunda-feira à controladora, com segurança, que a relação pessoal de diagnósticos fora exposta, o termo inicial mudaria para essa ciência, e não dependeria de confirmação administrativa posterior.\n\nLimite: Não exige prazo em data de calendário, nem extrapola regime de agente de pequeno porte ou prazo de legislação específica. Não conclui que todo alerta exige notificação. Assunto de resposta regulatória; não há descrição de exploração ou evitação de controles.",
    "topic": "DIG/LGPD e proteção de dados",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "47c1e0cdf62b684e7a01ca36d3a20a070626ed7bec3f5b6b353f53347c868e36",
    "source": {
      "label": "LGPD, arts. 5º, II, e 48, caput e § 1º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "LGPD, arts. 5º, II, e 48, caput e § 1º",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm",
      "checked": "2026-12-10",
      "basis": "A quinta-feira é o primeiro momento em que a controladora soube que dados pessoais foram afetados; diagnósticos identificáveis mais risco significativo de discriminação satisfazem o critério narrado.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [
        {
          "label": "Resolução CD/ANPD nº 15/2024, Regulamento, arts. 4º, 5º, caput, I e § 1º, 6º, caput e § 1º, e 9º, caput",
          "url": "https://bibliotecadigital.mj.gov.br/bitstream/1/12879/2/RES_ANPD_2024_15.html"
        },
        {
          "label": "ANPD, listagem oficial de regulamentos; confirmação de referência ao RCIS",
          "url": "https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/"
        }
      ],
      "kind": "norma"
    }
  },
  {
    "id": "AUT240-DIG-006",
    "kind": "questao_autoral_ce",
    "curricularIds": [
      "ENAP-DIG-05"
    ],
    "origin": "autoral",
    "title": "Domicílio eletrônico e fim da opção",
    "type": "ce",
    "stem": "Uma pessoa opta pelo domicílio eletrônico numa autarquia federal. A autarquia usa ferramenta mantida por outro ente público que comprova autoria, emissão e recebimento, mas não a abertura da mensagem, e cumpre os demais requisitos legais. A pessoa, posteriormente, registra validamente o fim da opção, sem informar motivo. Não há outro regime que imponha o canal eletrônico. A falta de prova da leitura não impede o uso da ferramenta enquanto vigorar a opção; registrada validamente a retirada, novas intimações nessa mesma via facultativa ainda podem ocorrer até que a autarquia decida sobre o encerramento.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 1,
    "gabarito": "Errado",
    "dim": "aplicação",
    "level": 3,
    "why": "A primeira parte está correta. Os arts. 42, § 3º, e 43, I e II, admitem a ferramenta mantida por outro ente e exigem meios para provar autoria, emissão e recebimento, não leitura. Isso permite o uso da via facultativa enquanto vigorar a opção, satisfeitos os demais requisitos.\nA segunda parte está errada. Pelo art. 42, caput e § 2º, o canal facultativo depende de opção eficaz: o administrado pode encerrá-la a qualquer momento, sem motivação. A retirada válida afasta novas intimações por essa via sem depender de decisão da autarquia.\n\nFato decisivo: A ferramenta de outro ente comprova autoria, emissão e recebimento, mesmo sem prova da leitura; a pessoa já encerrou validamente a opção pelo canal facultativo.\n\nContraprova: Se a pessoa não tivesse encerrado a opção, a ferramenta continuaria disponível nessa via facultativa, mesmo sem prova da leitura. Se a ferramenta não permitisse comprovar o recebimento, faltaria um requisito do art. 43, II, mesmo com a opção em vigor.\n\nLimite: Não discute regime especial de domicílio processual judicial obrigatório, ciência presumida ou validade retrospectiva de mensagens emitidas antes da manifestação.",
    "topic": "DIG/Governo Digital e assinaturas",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "AUT240-DIG-02-v0.2",
    "reviewedCandidateSha256": "097b77cbd4643f89fc905c92dbb09181e6882bd5bc5bf654f036bdb9e505c44c",
    "independentReviewSha256": "86ac89e5384d1e29d22b8bd0de74174b67835fac9f0a93d5cac54b44214788ae",
    "materialSha256": "52d3d5e25aa033d1dfd1b75b4f8168d1160029f0c6110f9c945c36ed5e69a10b",
    "source": {
      "label": "Lei nº 14.129/2021, arts. 2º, II, 42, caput e §§ 1º–3º, e 43, I–V",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14129.htm",
      "verified": "2026-12-10",
      "status": "Fonte oficial verificada para questão autoral."
    },
    "evidence": {
      "ref": "Lei nº 14.129/2021, arts. 2º, II, 42, caput e §§ 1º–3º, e 43, I–V",
      "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14129.htm",
      "checked": "2026-12-10",
      "basis": "A ferramenta de outro ente comprova autoria, emissão e recebimento, mesmo sem prova da leitura; a pessoa já encerrou validamente a opção pelo canal facultativo.",
      "limit": "Treino autoral. Não é questão oficial nem integra a contagem do piso ENAP.",
      "additionalSources": [],
      "kind": "norma"
    }
  }
]);
