# Glossário avançado bilíngue

Complemento ao glossário ESP-IA-001, sem substituição dos termos originais. Os conceitos abaixo são novos ou aprofundam usos específicos.

| Inglês | Sentido técnico em português | Pergunta de negociação |
|---|---|---|
| Recursion / base case | Recursão / caso-base: invocação do mesmo procedimento com condição de parada | What terminates recursion? |
| Iteration | Iteração: repetição de operações | How many retries are permitted? |
| Fan-out / depth | Ramificação / profundidade da árvore | What is the total call budget? |
| Backtracking | Retorno a decisões anteriores para explorar alternativas | Can the search backtrack? |
| Inference-time scaling | Ampliação da computação durante a resolução de uma entrada | What drives inference cost? |
| Chain of thought | Uso de passos intermediários para resolver tarefas | What evidence is actually retained? |
| Self-consistency | Seleção agregada entre respostas de trajetórias amostradas | Are errors correlated? |
| Tree of Thoughts | Busca sobre alternativas de resolução | What selects the next branch? |
| Verifier / PRM | Verificador: checa uma propriedade do resultado ou da execução; PRM: modelo que avalia etapas intermediárias | How is the verifier validated? |
| Self-Refine | Ciclo de feedback e revisão de saídas | Are weights frozen? |
| Reflexion | Feedback verbal reutilizado em memória episódica | Can memory be exported or deleted? |
| Recursive Introspection / RISE | Treinamento para autocorreção em múltiplos turnos | What training artifact is delivered? |
| Recursive Language Model / RLM | Estratégia de inferência com contexto externo e subchamadas | Which data reaches submodels? |
| REPL | Ambiente interativo de leitura, execução e retorno | Is code execution isolated? |
| Retrieval-augmented generation / RAG | Geração com informação recuperada externamente | Who controls the source corpus? |
| Embedding / vector index | Representação numérica / índice de recuperação | Are index and source files portable? |
| Context engineering | Projeto do contexto de entrada do modelo | Which context changes are versioned? |
| Agentic AI | Sistema com seleção de ações e observação do ambiente | Which actions require approval? |
| Tool calling | Solicitação de ação por ferramenta conectada | What scopes can each tool use? |
| Multi-agent orchestration | Coordenação de agentes por papéis e políticas | Are verifier and generator independent? |
| Continual learning | Aprendizagem sequencial que busca preservar competências; a preservação não é automática | What regression suite is used? |
| Online learning | Atualizações conforme chegada de experiências ou pequenos lotes | When are parameters updated? |
| Meta-learning | Aprender a adaptar-se a novas tarefas | What adaptation procedure is learned? |
| Curriculum learning | Organização da sequência de treinamento | How is example order selected? |
| Catastrophic forgetting | Perda importante de competências anteriores após aprendizagem | Which capabilities must be preserved? |
| Model collapse | Degradação em determinados regimes de treino recursivo com dados gerados | What is synthetic-data provenance? |
| Recursive self-improvement / RSI | Melhoria do processo que gera melhorias futuras | Who can deploy a successor? |
| Reward hacking | Exploração de uma métrica sem atingir o objetivo real | What prevents metric gaming? |
| Evaluation harness | Conjunto de testes, métricas e execução reproduzível | Is the final test held out? |
| Canary / rollback | Implantação limitada / retorno a uma versão anterior | Can we reject and reverse a release? |
| Abstention | Declaração de insuficiência para responder com segurança | Is incomplete coverage disclosed? |
| Background IP / improvements | Ativos preexistentes / melhorias (definir contratualmente) | Which rights and dependencies survive termination? |
