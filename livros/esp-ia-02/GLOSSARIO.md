# Glossário incremental · ESP-IA-002 v0.2
Pressupõe os verbetes arquitetura, parâmetros/pesos, token, embedding, vazamento treino–teste e aceite dos módulos 001 e 01A. Não os recadastra.

| Termo em inglês | Sentido operacional em português | Pergunta de negociação |
|---|---|---|
| Tensor shape | Forma do tensor: tamanho e ordem dos eixos; não descreve seu significado | What does each axis represent? |
| Dtype | Tipo dos valores armazenados e/ou computados; distingue representação de política de execução | What dtypes are stored and used on the target runtime? |
| Hyperparameter | Hiperparâmetro: escolha de projeto ou ajuste, não peso aprendido na execução em exame | Which choices configure training rather than encode learned weights? |
| Tokenizer revision | Revisão do conjunto de normalização, segmentação, vocabulário e regras aplicáveis | Can we reproduce the same token IDs offline? |
| Label mapping | Correspondência entre índices/escores e classes interpretadas | Is class order versioned and tested? |
| Grouped split | Partição que põe registros do mesmo grupo no mesmo lado da separação | Do linked files from one case span train and test? |
| Optimizer state | Estado interno da regra de atualização; pode incluir momentos, contadores e outros valores | Can we resume the contracted training trajectory? |
| Checkpoint | Captura de um ponto de um processo; o que ela permite depende dos componentes incluídos | Is this for serving, warm-start, or exact-scope resumption? |
| Model card | Ficha de documentação do modelo; não substitui licença nem prova de origem | What evidence backs the declared license and evaluation scope? |
