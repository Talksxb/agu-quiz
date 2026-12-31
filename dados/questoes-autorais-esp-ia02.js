/* ESP-IA-002 v0.2; revisão independente; publicação autorizada em 31/12/2026 */
window.AGU_AUTHORED_BACKLOG=window.AGU_AUTHORED_BACKLOG||[];
window.AGU_AUTHORED_BACKLOG.push(...[
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q01",
    "sectionId": "esp-ia-02-s03",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q01",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Uma prova de carga dos pesos com a forma e o tipo esperados pode aprovar o requisito de compatibilidade estrutural dos pesos, ainda que se constate depois que a revisão do tokenizador entregue não atende à operação local exigida.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 0,
    "gabarito": "CERTO",
    "why": "São requisitos independentes. A aceitação da estrutura dos pesos não aprova a estrutura do pacote completo nem a função de ponta a ponta.\n\nContraprova: Se o segundo teste produzisse IDs e classes equivalentes e todos os demais critérios passassem, a diferença documental da revisão não demonstraria sozinha falha funcional; a especificação ainda pode exigir versão exata.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "conceito",
    "source": {
      "label": "Fontes: T1, T2, T4",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s03",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T1, T2, T4",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s03",
      "checked": "2026-12-13",
      "basis": "São requisitos independentes. A aceitação da estrutura dos pesos não aprova a estrutura do pacote completo nem a função de ponta a ponta.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T1",
          "url": "https://huggingface.co/docs/transformers/en/main_classes/model"
        },
        {
          "label": "T2",
          "url": "https://huggingface.co/docs/transformers/en/main_classes/tokenizer"
        },
        {
          "label": "T4",
          "url": "https://huggingface.co/docs/safetensors/en/index"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q02",
    "sectionId": "esp-ia-02-s04",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q02",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Dois pacotes têm pesos idênticos e exportam tensores com as mesmas formas. Se conservarem o número de classes, uma troca na ordem do mapa de rótulos alterará apenas a documentação dos escores, não o resultado operacional.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 1,
    "gabarito": "ERRADO",
    "why": "O sistema interpreta índice de saída mediante o mapa de rótulos; alterar a ordem pode trocar a fila sem mexer no vetor de escores.\n\nContraprova: Teste a ordem invertida no ensaio: os escores [2,0] mantêm-se, mas a decisão urgente torna-se comum.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "aplicação",
    "source": {
      "label": "Fontes: T1, T3; ensaio local",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s04",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T1, T3; ensaio local",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s04",
      "checked": "2026-12-13",
      "basis": "O sistema interpreta índice de saída mediante o mapa de rótulos; alterar a ordem pode trocar a fila sem mexer no vetor de escores.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T1",
          "url": "https://huggingface.co/docs/transformers/en/main_classes/model"
        },
        {
          "label": "T3",
          "url": "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q03",
    "sectionId": "esp-ia-02-s05",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q03",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Ainda que não haja arquivos idênticos nas duas partições, separar por documento pode produzir uma avaliação indevidamente favorecida quando peças quase equivalentes do mesmo atendimento ficam distribuídas entre treino e teste.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 0,
    "gabarito": "CERTO",
    "why": "A relação entre observações da mesma unidade pode revelar ao modelo regularidades específicas já vistas; igualdade binária não é condição da contaminação.\n\nContraprova: Teste se a premissa muda quando nenhum atendimento cruza as partições. A separação reduz esse caminho de contaminação, mas não elimina, por si só, vazamento temporal nem dados de outra fonte partilhados.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "fato",
    "source": {
      "label": "Fontes: T5",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s05",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T5",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s05",
      "checked": "2026-12-13",
      "basis": "A relação entre observações da mesma unidade pode revelar ao modelo regularidades específicas já vistas; igualdade binária não é condição da contaminação.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T5",
          "url": "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q04",
    "sectionId": "esp-ia-02-s05",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q04",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Um teste inicialmente reservado permanece independente para avaliar o desempenho final se foi usado apenas para escolher o limiar de encaminhamento, desde que nenhum peso tenha sido atualizado com seus registros.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 1,
    "gabarito": "ERRADO",
    "why": "O limiar integra o procedimento avaliado e foi ajustado aos resultados do conjunto. Ausência de atualização de pesos não preserva independência de um teste que guiou seleção.\n\nContraprova: Escolha o limiar em validação e avalie uma vez em outro teste reservado: a objeção descrita deixa de aplicar-se, sem certificar o restante do protocolo.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "aplicação",
    "source": {
      "label": "Fontes: T5",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s05",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T5",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s05",
      "checked": "2026-12-13",
      "basis": "O limiar integra o procedimento avaliado e foi ajustado aos resultados do conjunto. Ausência de atualização de pesos não preserva independência de um teste que guiou seleção.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T5",
          "url": "https://scikit-learn.org/stable/common_pitfalls.html#data-leakage"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q05",
    "sectionId": "esp-ia-02-s06",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q05",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Se o objeto foi limitado à inferência local, e todo o restante atende aos requisitos, a ausência do estado do otimizador não caracteriza, por si só, desconformidade.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 0,
    "gabarito": "CERTO",
    "why": "O estado do otimizador serve ao processo de atualização. Uma previsão de um modelo congelado não exige esse estado em geral; a entrega descrita não inclui retomada.\n\nContraprova: Altere o objeto para retomada demonstrada de treinamento com o mesmo otimizador e estados dependentes da trajetória: os mesmos pesos podem deixar de satisfazer o objeto.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "aplicação",
    "source": {
      "label": "Fontes: T3, J3",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s06",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T3, J3",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s06",
      "checked": "2026-12-13",
      "basis": "O estado do otimizador serve ao processo de atualização. Uma previsão de um modelo congelado não exige esse estado em geral; a entrega descrita não inclui retomada.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T3",
          "url": "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
        },
        {
          "label": "J3",
          "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q06",
    "sectionId": "esp-ia-02-s06",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q06",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "O recebimento dos pesos em Safetensors, com integridade confirmada, permite considerar verificado o requisito de retomada da trajetória de treino no passo indicado, se o arquivo também registra esse número como metadado.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 1,
    "gabarito": "ERRADO",
    "why": "Formato, integridade e valor do passo não fornecem todos os estados necessários à retomada exigida nem prova funcional.\n\nContraprova: Um checkpoint geral pode empacotar o que o algoritmo exige e passar no teste de continuidade; o rótulo do formato não decide o resultado.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "conceito",
    "source": {
      "label": "Fontes: T3, T4",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s06",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T3, T4",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s06",
      "checked": "2026-12-13",
      "basis": "Formato, integridade e valor do passo não fornecem todos os estados necessários à retomada exigida nem prova funcional.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T3",
          "url": "https://docs.pytorch.org/tutorials/beginner/saving_loading_models.html"
        },
        {
          "label": "T4",
          "url": "https://huggingface.co/docs/safetensors/en/index"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q07",
    "sectionId": "esp-ia-02-s07",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q07",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Se um model card da revisão adquirida declara uso comercial e o fornecedor autoriza operação interna, a autorização cobre a entrega dos pesos-base a uma contratada que operará o ambiente local em nome do cliente.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 1,
    "gabarito": "ERRADO",
    "why": "Uso interno e menção genérica a uso comercial não implicam distribuição, sublicenciamento ou disponibilização dos pesos-base à terceira. O instrumento e a cadeia devem cobrir o fluxo; licença permissiva que já o autorize pode bastar, sem anuência individual adicional.\n\nContraprova: Se a licença aplicável (inclusive permissiva) ou cláusula suficiente cobrir o terceiro e o repasse nas condições do uso, a conclusão pode mudar, sem deduzir direito irrestrito de revenda.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "norma",
    "source": {
      "label": "Fontes: T6, J1",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s07",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "T6, J1",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s07",
      "checked": "2026-12-13",
      "basis": "Uso interno e menção genérica a uso comercial não implicam distribuição, sublicenciamento ou disponibilização dos pesos-base à terceira. O instrumento e a cadeia devem cobrir o fluxo; licença permissiva que já o autorize pode bastar, sem anuência individual adicional.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "T6",
          "url": "https://huggingface.co/docs/hub/model-cards"
        },
        {
          "label": "J1",
          "url": "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm#art421a"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  },
  {
    "version": "0.2",
    "lote": "ESP-IA-002",
    "notOfficial": true,
    "publicavel": true,
    "reviewId": "ESP-IA-002-REV-DISTINTA",
    "reviewedCandidateSha256": "60433c602cc0ffcb2d622fe34b7a61fd9c3f4a7c4c6c0c7d5f0442027ebdc719",
    "origin": "autoral",
    "complementary": true,
    "chapterId": "esp-ia-02",
    "id": "ESP-IA-002-Q08",
    "sectionId": "esp-ia-02-s08",
    "kind": "questao_autoral_ce",
    "curricularIds": [],
    "title": "Anatomia de um modelo de inteligência artificial · Q08",
    "topic": "ESP-IA/Anatomia de um modelo de inteligência artificial",
    "type": "ce",
    "stem": "Em contrato de serviços sujeito à Lei 14.133/2021 que exige operação local, a disponibilidade da API e o recebimento provisório não dispensam comprovação contratual para o definitivo; o objeto em desacordo pode ser rejeitado no todo ou em parte.",
    "opts": [
      "Certo",
      "Errado"
    ],
    "right": 0,
    "gabarito": "CERTO",
    "why": "O art. 140, I, distingue as etapas; seu § 1º permite rejeição, total ou parcial, por desconformidade. A API não prova o requisito específico de operação local.\n\nContraprova: Se o ajuste fosse apenas de acesso ao serviço, a ausência de pacote local não seria descumprimento desse requisito inexistente; as etapas de recebimento e os demais controles permanecem aplicáveis, conforme o caso.",
    "dim": "julgar e justificar",
    "level": 2,
    "error": "norma",
    "source": {
      "label": "Fontes: J3, art. 140, I e § 1º",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s08",
      "verified": "2026-12-13",
      "status": "Revisão independente · complementar"
    },
    "evidence": {
      "ref": "J3, art. 140, I e § 1º",
      "url": "livros-agu.html?livro=esp-ia-02&secao=esp-ia-02-s08",
      "checked": "2026-12-13",
      "basis": "O art. 140, I, distingue as etapas; seu § 1º permite rejeição, total ou parcial, por desconformidade. A API não prova o requisito específico de operação local.",
      "limit": "Material complementar, sem equivalência oficial.",
      "kind": "tecnica",
      "additionalSources": [
        {
          "label": "J3",
          "url": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm"
        }
      ]
    },
    "reviewCode": "ESP-IA-002"
  }
]);
