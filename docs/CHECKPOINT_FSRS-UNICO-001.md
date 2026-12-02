# FSRS-UNICO-001 — unificação do motor de revisão

Data: 01/12/2026. Base: 7ba902ffec2dcd7733936eab8c4725b53753c39f. Checkpoint de produção anterior: PR #148, comentário 7320264397. Pedido do usuário: aplicar FSRS a tudo e manter somente ele.

## Decisão de escopo
Um AGU Quiz na raiz, com um histórico lógico, um motor FSRS-6 (retenção 90%, aprendizagem/reaprendizagem 10 min) para todos os itens avaliáveis elegíveis, não dois aplicativos. Sem alterar o mérito jurídico, gabaritos, provas históricas, requisitos GOV-001/GOV-002, avaliações freireanas ou agenda de tempo. Questões oficiais e objetivas: erro comprovado implica Again; acerto objetivo verificado sem nota de facilidade implica Good, regra explícita e não inferência de facilidade. Respostas abertas sem avaliação jurídica, leitura passiva, notas, horas, questões anuladas/superadas para treino vigente e conteúdo sem elegibilidade não produzem avaliação FSRS. Preservar históricos como registro, não confundir com prova atual de domínio.

## Inventário confirmado no código
- revisao-inteligente.js: DAYS=[1,7,21,45], rating/validAttempt/mergeBackupObject, cards/attempts e APIs de fila/disciplineMetrics/reviewInfo. Oficial com erro prevalece sobre autoavaliação.
- index.html: schedule(t,stage) usa 1,7,21,45 em data.reviews; submitAnswer/updateTopic, respostas inéditas e tentativas não homologadas; risco de agendamento duplicado no erro. Substituir agenda por tópico por projeção dos itens FSRS e pendências de recuperação, não treinar um cartão fictício por tópico.
- planejamento-semanal.js agrega data.reviews e disciplineMetrics. Evitar dupla contagem, considerar instante real, não somente data civil.
- estudo-integrado.js liga attemptIds, cartas e revisão; preservar retomada e confirmação.
- backup-local-s20.js valida agu-review-v1, data.reviews e etapas. Importação de revisão agrega tentativas sem sobrescrever cards; logo "seen" não prova completude. Exigir reconciliação por IDs e versões; não inferir avaliação ausente.
- questoes-agu-bank.js, questoes-vigentes.js e simulados: manter gabarito histórico, elegibilidade vigente e evidência, identificar tentativas distintas e evitar dupla contagem antes de conectar eventos ao motor.
- fsrs/ publicado: ainda usa agenda tradicional para parte dos cartões, cohort e ledger exclusivos flashcard, limite de admissão, perfis lógicos separados. Não copiar bundle como se cobrisse todo o estudo.

## Entrega deste checkpoint
Laboratório não publicado, puro e somente leitura, sem acesso a dados pessoais. Reutiliza adapter, contracts, lock e testes de FSRS previamente aprovados por identidade Git. preflight.mjs projeta replay para flashcard, official e objective com prova explícita de completude/versão; lacunas entram em needs_reassessment, não agenda tradicional nem falso inédito; histórico órfão reportado; tópico deriva próxima data dos itens. Normalizador de revisão nativa expõe inconsistências sem modificar snapshot. Provas fornecidas ao módulo exigem validação na futura integração, não são autoverificadas; ainda não é migração de backup real ou motor integrado. Testes isolados e CI no HEAD novo. Não mesclar laboratório.

## Gates seguintes da mesma frente
1. Adaptadores de catálogos e eventos reais de todas as rotas; admissibilidade jurídica, deduplicação por origem/ID, versões e histórico incompleto. Reavaliação expressa quando não reconstruível; preservar tentativas antigas byte a byte. Não fabricar notas/datas.
2. Substituição transacional da escrita/agenda na raiz, lock compartilhado, detecção de aba antiga, sem fallback para intervalos fixos; projeção de revisão/planejamento por instante, limites pedagógicos preservados e agenda de questões independente do gabarito. Validar restauração/merge S20, ledger, sessão integrada e continuidade de backup. Compatibilidade do formato histórico não é segundo agendador.
3. Reconciliação não destrutiva dos perfis caso usados, prévia por origem e IDs, backup S20 externo verificável, resolução de conflitos, nenhum acesso aos dados pessoais do usuário por CI. Manter legados como arquivo/rollback, não como opção diária. Só retirar rotas duplicadas após homologação e garantia de recuperação; não apagar storage. 
4. CI cumulativa, específica, Chromium e smoke em origem real; PR de release limpa, conferir main/HEAD, autorização de publicação conforme gates. Testes em Android físico e dados pessoais separados. Não ativar ou migrar nesta etapa.