# UX CORE — Sprint 01 | Checkpoint diagnóstico
Data: 05/12/2026. Baseline 02690b3fa2ba418bba66249febbf49f26ffe468d. Sessões ADM-53 e PC-16 servidas pelo Pages; os testes visuais isolados usaram o checkout da mesma versão. EVO-06 encerrada no chat de origem, com ressalvas: FSRS #150 não homologado; não alterar docs permanentes, calendário, acervo ou algoritmos.

## Jornadas e evidências
Capturas 01–09 e 07b–07d nas larguras 320, 390, 430 e 1280. Perfis sintéticos separados, não Android físico nem TalkBack. Sem extrapolar ganhos de aprendizagem.
1. Início: “Continuar estudando” aparece na primeira tela no celular; não declara domínio.
2. Sessão: caso e hipótese precedem o material; o passo de prática exige dois filtros manuais.
3. Lei/livro: artigo 300 e seção exata do livro; Modo Leitura preservado, sem etapas compulsórias. Teste de remissões confirmou retorno exato.
4. Autorais: resposta oculta até envio; correção separa fundamento e limitação. O banco lista 120 itens autorais. A jornada das oficiais é distinta.
5. Erro: link jurídico e ação de cartões aparecem ao corrigir. Explicação repetida no caso PC-16 capturado (P2, não altera fundamento); não inferir causa do erro.
6. Cartão: frente/verso e avaliação separada; 10 do PC-16 exercitados também pelo teste existente.
7. Biblioteca/remissões: teste dedicado passou nas três larguras (320, 390, 1280); sem redesign de navegação.
8. Revisão: avaliação separada e nota, retomada de baralho. O Caderno mantém sua rota e o mecanismo vigente.
9. Retomada: histórico de resposta permanece após recarregar. O link guiado não guarda o contexto do tema, e a pessoa volta aos filtros gerais.
10. Backup: exportação e restauração em outro perfil sintético preservaram 1 resposta e 1 avaliação de cartão nas quatro larguras; sem risco observado ao histórico real.

## Backlog único e passagem de fase
- P0 técnico herdado: teste ADM-53 confunde totais antigos (84 local/90 publicado) com inventário atual (120). A contagem exibida é consistente; não houve perda de questões. Aceite: verificar que o contador reflete o acervo único real, que o lote ADM-53 está completo e que a regra funciona localmente e na URL pública.
- P1: entrada e retorno ao treino guiado perdem tema. Aceite: sessão ADM-53 ou PC-16 abre a primeira questão do tema por link, sem dois filtros, com tema preservado após recarregar, sem gravar progresso antes do envio e sem revelar resposta. Rota genérica e parâmetros inválidos não mudam.
- P2: repetição textual entre a explicação e seu painel de evidência; não é perda de funcionalidade. P3: redesign, novas engines ou infraestrutura não justificados. Sem migração FSRS.
- Ferramentas: checklist Product Design audit aplicado à captura local em Chromium na nuvem; código complementar consultado por ID mas sem plugin público com release disponível. Não houve validação por segunda ferramenta. O relatório visível da EVO-06 e as evidências verificáveis substituem apenas a referência de trabalho onde os anexos originais não puderam ser lidos; não afirmar recuperação integral desses bytes.

Sprint 02: corrigir só as duas prioridades verificadas. Sprint 03: regressões em quatro larguras, projeção histórica, CI do commit exato, publicação e verificação de bytes/rotas. A prática e a leitura atuais permanecem utilizáveis.

Complemento validado em Chromium: a jornada de questão oficial da AGU 2015 manteve gabarito oculto até correção; a nota sintética foi salva no Caderno e a tentativa permaneceu depois de reload, nas cinco larguras 320/360/390/430/1280. Fonte: nova execução do teste Sprint 20.
