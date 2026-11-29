# BACKLOG-TRAB-001 — Contrato individual de trabalho

Checkpoint de 28/11/2026 (America/Sao_Paulo). Lote de quatro questões autorais C/E e dois flashcards, com integração ao estudo e à revisão já existentes. Não é capítulo nem certificação integral de Trabalho ou de TRAB-05. O resultado do CI remoto, o SHA integrado e a confirmação de Pages serão registrados na conversa da PR.

## Estado real e seleção

Base pública reconfirmada: `f71d9aa5e2841c5cb6fc3cb66f6361c7b5cfaf3e` (PR #126, AUD-UX-009), com build/deploy/report e todos os gates aplicáveis concluídos. As melhorias AUD-UX-006/007/008/009 permanecem integradas: dificuldades derivadas do histórico, sessão curta, ocultação da resposta e vínculos documentais de erros. Não se alteram esses mecanismos.

A consulta somente de leitura a Talksxb/agu-auditoria, HEAD `9b478b6ac1c3bfab56b1e80c8a73e726a57941c9`, leu protocolo, matriz-base, estado e handoff. O checkpoint geral continua AUD03-046; o handoff normativo aponta NORM-PEN-034. São frentes distintas, sem inferir integração geral dos lotes mais recentes. A certificação continua parcial e o corte histórico é 04/11/2026. Não se exportou matriz nem evidência privada para este repositório.

A matriz identifica **TRAB-05 — Contrato de trabalho**, entre TRAB-01 e TRAB-26. No [edital oficial, seção Direito do Trabalho e Processual do Trabalho, item 5](https://cdn.cebraspe.org.br/concursos/AGU_22_ADVOGADO/arquivos/ED_1_2022_AGU_ADVOGADO_ABERTURA.PDF), o início literal é: “Contrato individual do trabalho: conceito, elementos e modalidades.” O item também abrange contratos afins e especiais. A transcrição foi conferida no conteúdo do PDF; a matriz operacional, isoladamente, não comprova a literalidade integral. Não se declara inventário exaustivo de retificações nesta execução.

Na base pública havia **52 desafios autorais, 53 cartões e 12 baralhos**. Trabalho tinha zero desafios autorais, zero flashcards e nenhum capítulo publicado. O grupo amplo legado **TRAB/Relação de emprego** era um dos 25 grupos sem desafio, dentre 43. O lote se vincula a esse agrupamento para sua navegação e mantém **TRAB-05** como ID curricular exato; não cria ID a partir do título do grupo.

Existe a referência histórica AU2023 Q87, com `code: TRAB-05` e classificação `referencial_nao_homologado`. Sua presença no catálogo não é verificação do enunciado, gabarito ou fundamento atual. Não há questão de TRAB-05 no lote oficial vigente. Não se reproduziu Q87 nem se alterou seu gabarito; os quatro casos novos são originais.

## Conteúdo e fontes conferidas

| Recurso | Problema concreto | Resposta | Dispositivo | Limite decisivo |
|---|---|---|---|---|
| bkl-trab05-01 | Falta de instrumento escrito em emprego comum por prazo indeterminado | Errado | CLT, arts. 442, caput, 443, caput, e 29, caput | Sem forma especial; não dispensa registros nem generaliza a aprendizagem, intermitente ou contratação pública |
| bkl-trab05-02 | Contratação a termo pelas regras gerais com prazo de 30 meses | Certo | CLT, arts. 443, § 2º, e 445, caput | Pressupostos da modalidade e teto de dois anos são verificações distintas; excluídos regimes especiais |
| bkl-trab05-03 | Experiência de 45 dias, uma prorrogação por outros 45 | Certo | CLT, art. 445, parágrafo único, e art. 451 | Conferência de duração total e número de prorrogações; validade inicial pressuposta |
| bkl-trab05-04 | Novo contrato quatro meses depois, sem as exceções legais | Errado | CLT, art. 452 | Sucessão de contratos, não prorrogação; as exceções relativas à expiração anterior foram excluídas no caso |
| trab001-flc-001 | Forma do contrato comum e dever de registro | Recuperação ativa | CLT, arts. 442, 443 e 29 | Sem confundir existência do contrato com dispensa de formalidades obrigatórias |
| trab001-flc-002 | Experiência: duração total e prorrogação | Recuperação ativa | CLT, art. 445, parágrafo único, e art. 451 | Checar conjuntamente 90 dias totais e uma prorrogação; não generalizar a regimes especiais |

Fonte principal aberta e lida: [CLT atualizada pela Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/declei/1940-1949/decreto-lei-5452-1-maio-1943-415500-normaatualizada-pe.html), nos dispositivos acima, em 28/11/2026. Houve confronto com o [texto do Planalto](https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm), distinguindo redações anteriores e a MP 808/2017 com vigência encerrada. A edição da Câmara forneceu a leitura sem ambiguidade dos arts. 445, 451 e 452. O art. 29 foi consultado para a ressalva de registro; não se formulou questão sobre seu prazo ou sanções.

Conferência jurídica pontual, sem homologação independente. Não se invocam precedentes não verificados, nem se declara revisão global da CLT. Negociação coletiva, contratos especiais, terceirização, pejotização, contratação estatal, rescisão e seus efeitos financeiros não são resolvidos por este lote. A seleção cobre um recorte de TRAB-05 e não esgota o item do edital.

## Implementação e proteção

Apenas **index.html** e **revisao-inteligente.js** mudam na integração do produto: carga dos dois arquivos de dados, adaptador normativo, título e identidade de Caderno dos dois cartões. O botão de comentário **Revisar cartões de TRAB-05** reutiliza o contrato `reviewCode` já existente e o fluxo `AGUCurriculum.cards`, sem nova navegação ou motor. A escolha entre retomar a sessão anterior e iniciar uma nova seleção continua explícita.

- Desafios autorais: **52 → 56**, com os 52 objetos anteriores comparados integralmente.
- Flashcards: **53 → 55**; baralhos: **12 → 13**. Os 53 objetos anteriores são comparados integralmente, inclusive os cartões de SEG-01.
- Catálogo visual de disciplinas: 15 entradas preservadas; TRAB já existia, sem criar disciplina paralela.
- Grupos amplos sem desafio autoral: **25 → 24**. TRAB/Responsabilidade estatal continua pendente. Isso não mede cobertura ou certificação dos 412 IDs.
- Sem capítulo fictício: recursos por TRAB-05 mostram quatro questões e dois cartões, zero capítulos e zero questões do lote oficial vigente. A referência histórica Q87 continua separada.
- Intervalos `[1,7,21,45]`, histórico, armazenamento local, Caderno, planejamento, backup e gabaritos são preservados. Nenhuma leitura, abertura, revelação, ocultação ou anotação conta como avaliação ou domínio.
- `topic: null` na referência de Caderno dos cartões evita presumir associação a dispositivo do leitor, que não contém CLT incorporada. O código TRAB-05 e o ID da carta são mantidos.
- Os arquivos anteriores de dados e livros, catálogo, recursos curriculares, backup, leitor e planejamento têm hashes em `tests/fixtures/backlog-trab-001-protecao.json`. Não se alteraram livros, produção de Constitucional, repositório privado, questões oficiais ou gabaritos históricos.

## Verificação e continuidade

`backlog-trab-001-validacao.cjs` compara dados antes/depois, igualdade literal do ID, limites e gabaritos dos casos, inexistência de certificação ou vínculo histórico presumidos nos cartões, sessão anterior, avaliação voluntária, retorno à frente, intervalos, recarga e backup. O delta dos dois arquivos de integração é reversível por hash e rejeita adulteração. Os guardiões históricos continuam ativos; a âncora negativa da suíte SEG foi atualizada para continuar sendo um trecho único realmente presente após a inserção do adaptador TRAB. Não se removeram testes ou afrouxaram verificações.

Validação local: **56/56 comandos Node aprovados**. A nova jornada Chromium passou em **320, 360, 390, 430 e 1280 px**, em 19,27 s. Inclui seleção pelo grupo legado e pelo ID exato, quatro casos, erro e correção, botão para o baralho, escolha explícita de sessão anterior, Caderno sem nota, revelar/ocultar/revelar, avaliações, pausa/recarga/retomada, erro vencido na fila original e backup completo restaurado em outro contexto. Axe exige zero violações e rechecagem positiva de cada resultado inicialmente inconclusivo visível. O relógio é controlado somente no perfil sintético para comprovar D+1, D+7 e revisão posterior; não há mudança de tempo ou dados na produção.

A regressão ampliada e os gates remotos serão registrados na PR. O workflow também executa esta jornada na URL pública após a integração. Não houve teste em Android físico ou TalkBack. Tempo total efetivo de produção não mensurado; intervalos entre turnos não são tempo de trabalho. A publicação só pode ser declarada após CI do HEAD exato, revisão de escopo, merge com `expected_head_sha` e gates aplicáveis do commit integrado, incluindo build/deploy/report e a jornada pública.

Próxima prioridade sugerida: triagem de **TRAB-04 — Sujeitos, grupos e responsabilidade**, especialmente o recorte de responsabilidade estatal ainda sem desafio. Exige pesquisa própria de fontes e precedentes atuais; não executar aqui. Penal e Eleitoral continuam candidatos à ampliação posterior, sem conteúdo genérico para preencher contagens.
