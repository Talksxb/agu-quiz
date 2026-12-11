# Inteligência recursiva, raciocínio e autoaperfeiçoamento

**Volume I · Capítulo complementar 1A · ESP-IA-01A · Edição 0.2**

AI Engineering for Technology Lawyers — Projeto AGU | Corte de consulta: 07/12/2026. Material autoral de estudo; revisão independente concluída neste recorte. Código editorial complementar, sem equivalência a ID oficial de edital. Pré-requisito recomendado: capítulo 1 (ESP-IA-001 v0.2). Os conceitos necessários são retomados aqui.

## 1. O problema: uma inteligência que melhora sozinha?

Uma empresa contrata um serviço de IA para analisar contratos internacionais de tecnologia. O fornecedor oferece uma solução de *recursive intelligence*, anunciando que cada operação torna o sistema mais inteligente. A solução começaria com um modelo de linguagem de terceiros, leria milhares de documentos, revisaria as próprias conclusões e, posteriormente, incorporaria as correções dos advogados. O contrato proposto atribui ao fornecedor todas as melhorias do sistema, inclusive as derivadas do uso pelo cliente.

Antes de discutir titularidade, é preciso perguntar o que efetivamente está sendo melhorado. Uma resposta corrigida, um registro de memória, uma instrução, um índice de documentos, um adaptador treinado e um novo modelo são resultados tecnicamente diferentes. Se todos forem chamados de *improvements*, uma cláusula aparentemente simples poderá transferir direitos muito mais amplos do que aqueles necessários à prestação do serviço.

A mesma questão aparece na Advocacia Pública. Imagine uma autarquia adquirindo assistência à triagem de processos: um ciclo de autocorreção pode reduzir falhas, mas também pode consolidar uma interpretação errada, utilizar indevidamente dados pessoais ou expandir o custo por processo. O papel do jurista é reconstruir o mecanismo, identificar quem pode intervir nele e converter a promessa em obrigações verificáveis.

**Objetivo do capítulo:** distinguir recursão computacional, raciocínio na inferência, memória, aprendizado paramétrico e evolução de sistemas; interpretar diagramas e métricas; negociar autonomia, avaliação, preço e direitos sobre cada camada. O termo *recursive intelligence* é usado aqui como rótulo amplo de mercado e pesquisa, não como uma arquitetura padronizada ou categoria jurídica.

## 2. Anatomia de um sistema que muda: estado, parâmetros e ambiente

Um modelo de linguagem é uma função parametrizada. Denotamos seus parâmetros por θ (theta). Na geração autorregressiva, ele atribui probabilidades ao próximo token a partir dos tokens anteriores. A amostragem ou seleção sucessiva forma uma resposta. O uso de uma conversa longa não implica que esses parâmetros tenham sido modificados.

Para um serviço completo, é útil separar cinco componentes: θ, parâmetros do modelo; C, contexto disponível à chamada; M, memória persistente externa; P, política de orquestração (código, instruções, regras de roteamento); E, ambiente externo (documentos, APIs, avaliadores e ferramentas). Uma operação pode alterar qualquer combinação deles. A notação abaixo é um esquema didático, não a equação de uma arquitetura comercial específica.

> Estado do sistema S = (θ, C, M, P, E). Uma melhoria de S não implica uma melhoria de θ.

Quando um modelo responde novamente depois de receber uma crítica, o contexto C mudou. Se a crítica for gravada em uma base de memória reutilizável, M mudou. Se a empresa reescrever o roteiro para exigir verificação de fontes, P mudou. Quando um treinamento ajusta parâmetros, θ muda (ou muda um conjunto separado de parâmetros, como um adaptador). Uma atualização de legislação em um repositório altera E, não necessariamente o modelo. A identidade de uma versão do serviço exige, portanto, mais do que o nome comercial do LLM.

![Cinco camadas do sistema de IA](CAMADAS.svg)

Essa decomposição ajuda a explicar o *in-context learning*: um modelo pode usar exemplos recebidos no prompt para adaptar o comportamento naquela execução, mesmo com pesos congelados. A memória externa pode tornar parte dessa adaptação persistente entre chamadas sem fine-tuning. Já o treinamento modifica parâmetros por algum procedimento de otimização, normalmente com dados, função de perda, gradientes e um otimizador. O módulo 03 aprofundará esses mecanismos; aqui a diferença é o objeto da mudança.

Um detalhe contratual: fixar um identificador de modelo na ordem de serviço não congela necessariamente todo o sistema. O fornecedor pode alterar o prompt, o roteador, os filtros de segurança, o índice documental, o modelo auxiliar ou o avaliador. Para garantir estabilidade, a versão de produção deve ser descrita por um manifesto dos componentes relevantes, com identificação das mudanças e seus impactos. Não se exige acesso irrestrito a segredos industriais; exige-se evidência proporcional ao risco e ao objeto contratado.

## 3. Recursão, iteração e busca: o vocabulário computacional

Recursão é um procedimento que resolve um problema recorrendo ao mesmo procedimento para uma instância menor ou diferente do problema. Precisa de condição de parada e de uma forma de progredir em direção a ela. Em uma busca binária, por exemplo, examina-se o meio de uma lista ordenada e repete-se a busca em uma das metades. O problema diminui a cada passo. Não há qualquer inteligência que se reprograma nesse processo.

Iteração é a repetição de uma operação em passos sucessivos. Pode ser escrita com um laço, sem chamada recursiva. Um sistema de revisão que gera, critica e reescreve até atingir uma condição de aceite é iterativo; pode implementar a repetição recursivamente, mas a sua finalidade não exige recursão. Um agente que delega subtarefas a outros agentes também não é necessariamente recursivo: pode ter um fluxo fixo de delegação que nunca volta a invocar a mesma função.

Em uma árvore de decomposição, suponha que cada tarefa origine b subtarefas e que haja d níveis abaixo da raiz. No pior caso de árvore completa, o total de nós será N = 1 + b + b² + ... + bᵈ. Para b = 3 e d = 4, o total é 121 nós. Se cada nó exigir uma chamada ao modelo, são 121 chamadas; isso não inclui tentativas repetidas, avaliações e ferramentas. Se o sistema corta ramos cedo, o total pode ser menor. Se a árvore for uma cadeia linear de profundidade d (d níveis abaixo da raiz), há d + 1 chamadas, contando a raiz.

![Árvore ternária e crescimento do número de nós](RECURSAO.svg)

A questão econômica é diferente da capacidade do modelo. Uma arquitetura que usa o mesmo LLM pode multiplicar as chamadas, os tokens, a latência e os pontos de falha. Paralelizar ramos pode reduzir o tempo de parede, mas não torna o trabalho computacional gratuito. Há limites adicionais: concorrência, filas, taxas de API, memória, timeouts e a etapa de agregação. O contrato deve definir limites de profundidade, quantidade total de chamadas, tokens, duração e ferramentas; limitar apenas a profundidade não controla um ramo com fan-out arbitrário.

Em uma busca, uma política escolhe candidatos; uma função de avaliação atribui valor; um critério decide a expansão ou encerramento. *Backtracking* significa voltar a uma decisão anterior para explorar outra possibilidade. Em uma arquitetura de IA, os candidatos podem ser planos, trechos de código ou hipóteses de interpretação. A exploração ajuda apenas se os candidatos forem relevantes e o mecanismo de avaliação conseguir discriminar resultados melhores. Esses fundamentos permitem compreender os modelos de raciocínio sem atribuir consciência ao procedimento.

## 4. Raciocínio na inferência e test-time compute

No treinamento, o custo computacional é investido na construção ou adaptação de parâmetros antes de disponibilizar o modelo. Na inferência, o custo é incorrido para resolver uma entrada específica. *Test-time compute* é a computação empregada durante a resolução dessa entrada, podendo envolver mais geração, múltiplas amostras, busca, revisores ou ferramentas. Não é sinônimo de fine-tuning. Existem também técnicas específicas de adaptação paramétrica em tempo de teste; por isso o nome isolado não basta para determinar o que mudou.

*Chain-of-thought* (CoT) designa métodos que usam passos intermediários de resolução. *Self-consistency* amostra várias trajetórias e escolhe a resposta agregada mais frequente, em vez de confiar em uma única trajetória [T1]. Se três respostas dizem A, A e B, a maioria escolhe A; mas se todas se apoiam na mesma premissa incorreta, a maioria pode estar errada. Consenso entre instâncias do mesmo modelo não é confirmação independente de um fato. Uma explicação gerada também não é acesso garantido aos processos internos nem prova de correção.

*Tree of Thoughts* (ToT) explora alternativas de resolução e pode reconsiderar decisões intermediárias [T2]. Em um caso contratual, uma hipótese pode tratar uma operação como serviço gerenciado; outra, como licença de artefato; uma terceira, como desenvolvimento por encomenda. O resultado útil não é a escolha pela aparência de plausibilidade, mas o confronto com o escopo, os entregáveis e os direitos documentados. Para uma questão jurídica, o verificador deve poder localizar o dispositivo vigente e testar suas exceções.

Um *outcome reward model* avalia a resposta final. Um *process reward model* (PRM) pode avaliar etapas intermediárias. Em tarefas com verificação objetiva, um teste de software, um cálculo executável ou uma prova formal pode fornecer evidência adicional. Em outras tarefas, a avaliação dependerá de rubrica e julgamento. Nenhum avaliador de IA deve ser tratado como infalível: pode ter viés, compartilhar erros com o gerador ou ser manipulado pelo texto que avalia. Snell e coautores estudaram estratégias de alocação adaptativa de computação em problemas de raciocínio; os resultados dependem da dificuldade da entrada e das estratégias comparadas [T3]. Não constituem garantia geral de que mais computação sempre aumenta a qualidade.

### 4.1 Uma conta de custo que muda a negociação

Exemplo fictício em unidades monetárias (UM), não preço de fornecedor: cada milhão de tokens de entrada custa 2 UM e cada milhão de tokens de saída custa 8 UM. Uma geração com 3.000 tokens de entrada e 500 de saída custa 0,010 UM. Uma arquitetura com 12 chamadas de igual tamanho custa 0,120 UM. Some 0,030 UM de ferramentas e o total é 0,150 UM. Para 100 mil processos, seriam 15.000 UM, contra 1.000 UM de uma chamada simples sem ferramentas. Os dois sistemas não foram demonstrados equivalentes em qualidade.

A expressão geral é custo = soma dos tokens de entrada vezes sua tarifa + soma dos tokens de saída vezes sua tarifa + custos de ferramentas e infraestrutura. Tarifas reais podem distinguir cache, modelos auxiliares, tokens de raciocínio faturáveis e processamento em lote. O contrato deve especificar a unidade de cobrança e se falhas, retries e chamadas auxiliares são faturáveis. Um SLA por chamada isolada não assegura o tempo de resposta ponta a ponta de uma árvore de agentes. Medir percentis p50, p95 e p99 ajuda a identificar a cauda da distribuição, sem confundir média com garantia.

## 5. Self-Refine, Reflexion e RISE: três modos de corrigir erros

Em Self-Refine, a resposta inicial é submetida a feedback e a uma nova geração condicionada por esse feedback. O método demonstrado utiliza o mesmo LLM nesses papéis sem precisar de ajuste adicional de pesos para o ciclo de inferência [T4]. Representação: y₀ = fθ(x); crítica cₜ = gθ(x, yₜ); revisão yₜ₊₁ = fθ(x, yₜ, cₜ). As funções podem corresponder ao mesmo modelo com instruções diferentes. θ permanece fixo nesse exemplo.

A crítica pode ser útil, mas pode também transformar uma resposta correta em incorreta. Huang e coautores encontraram dificuldades na autocorreção intrínseca em tarefas de raciocínio sem retorno externo [T5]. Isso não contradiz a possibilidade de melhora em tarefas específicas de revisão, nem demonstra impossibilidade permanente de autocorreção. Mostra que o desempenho tem de ser medido para a tarefa e o método de avaliação utilizados.

*Reflexion* registra feedback e reflexões textuais em memória episódica para influenciar tentativas futuras sem atualizar pesos [T6]. Considere um agente que tentou consultar o anexo errado de um contrato. Após a falha, registra que deve localizar a versão assinada antes de extrair a cláusula. Na tentativa seguinte, essa lembrança integra seu contexto. A melhoria pode persistir enquanto a memória existir; se exportarmos somente o modelo, ela não o acompanha. A retenção, o isolamento por cliente, a possibilidade de apagar registros e a portabilidade tornam-se relevantes.

RISE (*Recursive Introspection*) é diferente: Qu e coautores propõem treinar o modelo com interações em múltiplos turnos para que ele aprenda a modificar respostas malsucedidas; pode haver feedback adicional do ambiente [T7]. O problema é formulado como processo de decisão de Markov (MDP): estado, ação, transição e sinal de avaliação. No recorte, o estado contém a situação da tarefa e as tentativas relevantes, e as ações correspondem às respostas propostas. O treinamento procura melhorar a política de resposta ao longo das tentativas. Durante a execução do modelo já treinado, novas revisões não precisam atualizar pesos a cada turno.

O que muda de uma arquitetura para outra é o local da melhoria. Self-Refine gera versões; Reflexion acrescenta memória; RISE aprende uma habilidade por ajuste paramétrico. É possível combinar os três. O nome de um produto não informa se a implementação realmente corresponde ao artigo original; exija documentação do fluxo implementado, versões e resultados do teste de aceite.

## 6. Recursive Language Models: decompor contextos extensos

RLM, no sentido empregado por Zhang, Kraska e Khattab, é uma estratégia de inferência na qual a entrada extensa fica disponível em um ambiente externo, e o modelo pode examiná-la programaticamente e solicitar subchamadas sobre partes selecionadas [T8]. Na implementação descrita, o ambiente de execução interativa é um REPL Python (read-eval-print loop). O LLM não recebe obrigatoriamente toda a entrada como uma única sequência. A computação ocorre por meio da interação com dados e chamadas auxiliares.

Imagine 2.400 instrumentos contratuais. Para descobrir se uma obrigação de auditoria depende de um evento de segurança, o sistema pode identificar a estrutura do acervo, localizar termos relevantes, agrupar documentos pelo contrato-mãe, encaminhar grupos a subchamadas e reunir conclusões. Uma tarefa mais complexa exige relacionar a cláusula de segurança com a definição de incidente, um aditivo e o anexo de preços. Uma divisão fixa de texto pode perder essas relações; a decomposição adaptativa pode aproximar partes relevantes, mas a conclusão precisa preservar a identificação dos documentos e a precedência contratual.

![Estratégia de RLM com contexto externo e subchamadas](RLM.svg)

O artigo relata resultados em tarefas de contexto longo, mas o benefício é empírico e restrito à configuração avaliada. O estudo inicial utilizou profundidade máxima de recursão igual a um, isto é, a chamada raiz podendo consultar submodelos sem aninhamento ilimitado [T8, §5]. Assim, uma implementação denominada recursiva não precisa possuir profundidade arbitrária. O ambiente externo também não elimina a janela de contexto individual de cada chamada; apenas permite trabalhar sobre uma entrada maior por etapas. Não se deve prometer contexto infinito, cobertura total ou custo invariável.

### 6.1 RLM versus RAG e context engineering

RAG (*retrieval-augmented generation*) recupera informações de uma fonte externa e as fornece ao gerador [T9]. Uma implementação típica divide documentos em trechos, usa pesquisa lexical ou vetorial e recupera os mais relevantes. Um embedding é uma representação numérica empregada, entre outros usos, na busca por similaridade. Um índice vetorial organiza essas representações para consulta. No RAG comum, o recuperador seleciona material para uma geração; no RLM, há um programa que pode decidir como examinar o contexto e organizar subchamadas. Ambos podem coexistir: um recuperador encontra contratos e um RLM organiza a análise detalhada. *GraphRAG* acrescenta, em certas implementações, estruturas de entidades e relações; será aprofundado no Volume II.

Context engineering é o desenho do conjunto de informações fornecidas ao modelo: instruções, mensagens, documentos, memória, resultados de ferramentas e regras de compactação. Não é uma técnica exclusiva de treinamento. Uma empresa pode vender uma excelente camada de context engineering sobre modelos licenciados por terceiros, sem possuir os pesos deles. Esse é um objeto legítimo de software e serviço, mas não equivale à aquisição do modelo subjacente.

### 6.2 Segurança e rastreabilidade da decomposição

Dados colocados em um REPL não se tornam automaticamente públicos, mas o sistema precisa controlar que trechos são enviados a cada submodelo e se estes têm provedores, países, finalidades ou políticas de retenção diferentes. Uma ferramenta que recebe código gerado pelo modelo não deve herdar acesso irrestrito à rede, às credenciais ou a documentos de outros clientes. *Sandboxing* limita capacidades de execução; *least privilege* concede apenas permissões necessárias. A arquitetura deve limitar também a saída de informações, não só as operações de escrita.

Documentos externos são dados não confiáveis. Uma instrução maliciosa inserida em uma minuta (prompt injection) não deve poder alterar o escopo de acesso ou a política de aprovação. O sistema deve separar dados de instruções, aplicar controles fora do modelo e registrar chamadas relevantes: identificador da tarefa, modelo, versão, referência documental, resultado do avaliador e motivo do encerramento. Não é necessário armazenar indiscriminadamente todo o conteúdo textual; o registro deve ser compatível com sigilo, minimização e necessidades de auditoria.

## 7. Agentic AI: quando raciocínio se transforma em ação

Um agente é aqui um sistema que seleciona ações em função de objetivos, estado e observações. Um workflow determinístico executa etapas definidas antecipadamente. Em um agente, o modelo pode decidir qual ferramenta invocar ou qual caminho seguir; na prática, há um contínuo entre autonomia e roteiros fixos. ReAct intercala geração de passos de raciocínio com ações e observações do ambiente [T10]. O modelo pode pedir uma consulta, receber seu resultado e adaptar a próxima ação. A ferramenta não precisa ser outro modelo.

No caso empresarial, o LLM propõe uma consulta ao repositório; o orquestrador valida os argumentos e a permissão; o conector executa; o resultado retorna ao modelo. Uma autorização para ler não equivale a autorização para editar, contratar ou pagar. Uma ferramenta de envio de e-mail transforma uma decisão textual em efeito externo. O desenho seguro coloca aprovações e limites fora da capacidade persuasiva do agente. A escolha de um protocolo de conexão (como MCP) não resolve por si só identidade, escopo, validação ou governança; esses componentes serão estudados no Volume II.

Em sistemas multiagentes, tarefas podem ser distribuídas por especialidade: extrator, analista, verificador e agregador. A separação funcional não garante independência epistêmica quando todos usam a mesma fonte incorreta ou o mesmo modelo. Contrate avaliação externa e amostras cegas para medir qualidade, e trate versões, permissões e responsáveis de cada agente como componentes do sistema. Uma cadeia de agentes pode propagar erros de forma semelhante à cadeia de chamadas recursivas.

## 8. Aprendizado contínuo, melhorias persistentes e modelos sucessores

*Continual learning* busca adquirir novas capacidades ou dados ao longo de uma sequência de tarefas preservando, na medida do possível, competências anteriores. *Online learning* refere-se ao regime de atualizações à medida que exemplos chegam, ou em pequenos lotes; não é sinônimo de toda aprendizagem contínua. *Meta-learning* procura aprender como se adaptar eficientemente a novas tarefas. *Curriculum learning* organiza a apresentação de experiências segundo uma estratégia de treinamento. Essas categorias se cruzam, mas respondem a perguntas diferentes: sequência, momento, adaptação e ordenação.

Em fine-tuning contínuo, uma dificuldade é o *catastrophic forgetting*: adquirir desempenho na tarefa B às custas de competência em A. Uma abordagem de regularização, EWC (*elastic weight consolidation*), procura restringir mudanças em parâmetros importantes para tarefas anteriores [T11]. Outra família de abordagens utiliza exemplos antigos (replay); uma terceira separa parâmetros ou adaptadores. Nenhuma abordagem garante ausência de regressão. No nosso exemplo, aprender a revisar contratos SaaS não autoriza perder desempenho na leitura de licenças de software ou na identificação de dados pessoais.

Quando o treinamento reutiliza respostas produzidas por modelos, é necessário conhecer a proveniência e a diversidade dos dados. *Model collapse* designa mecanismos de degradação em determinados regimes de treinamento recursivo com dados sintéticos, incluindo perda de cobertura de eventos menos frequentes [T12, resumo]. O estudo não permite concluir que todo dado sintético prejudica um modelo; o problema depende de seleção, mistura, distribuição, validação e regime de treinamento. Uma cláusula que permite usar todas as saídas como exemplos ignora tanto direitos e confidencialidade quanto qualidade estatística.

Uma cadeia de melhorias persistentes pode ser descrita como θₜ₊₁ = Train(θₜ, Dₜ, Hₜ), em que Dₜ é o conjunto de dados e Hₜ inclui hiperparâmetros e escolhas do treinamento. Se um sistema ajuda a escolher Hₜ ou a produzir Dₜ, ele participa do desenvolvimento do sucessor; isso não implica que controle a implantação. Se o treinamento produz somente um adaptador, θ base pode ficar congelado e o vetor de parâmetros do adaptador muda. Para transferir o resultado, é necessário saber se o adaptador pode ser utilizado com o modelo-base, sob quais licenças e versões.

## 9. Recursive self-improvement (RSI) e descoberta algorítmica

Um ciclo de revisão de resposta é uma melhoria em nível de tarefa. RSI, em sentido mais forte, refere-se à capacidade de melhorar o mecanismo que produz futuras melhorias, diretamente ou por meio de sistemas sucessores. A discussão histórica de I. J. Good sobre máquinas capazes de projetar máquinas melhores é uma hipótese de amplificação de capacidades, não uma demonstração experimental de crescimento ilimitado [T13]. Convém separar a noção de realimentação positiva da conclusão de que toda geração será superior à anterior.

Em um modelo abstrato, seja a capacidade medida Cₜ e seja G a função que representa o processo de melhoria. Cₜ₊₁ = G(Cₜ, recursos, dados, avaliação, restrições). Uma hipótese muito forte seria Cₜ₊₁ = 1,1 × Cₜ, em cada ciclo, sem saturação: após dez ciclos o índice seria cerca de 2,59 vezes o inicial. A conta é aritmética, não previsão de inteligência. Métricas reais não são necessariamente escalares, comparáveis entre gerações ou ilimitadas; podem saturar, ocultar falhas e piorar em outras dimensões. A própria melhora pode depender de hardware, dados novos, conhecimento humano, tempo de treinamento e validação física. Se houver um teto de capacidade ou custo crescente, o crescimento poderá parar.

AlphaEvolve exemplifica uma direção concreta de pesquisa: modelos propõem programas, avaliadores executam e pontuam candidatos, e um processo evolutivo seleciona resultados para novas propostas [T14]. O objeto modificado pode ser código de um algoritmo, e não os pesos do modelo que o propôs. A publicação dos autores relata aplicações a otimizações computacionais e problemas matemáticos; não demonstra que uma IA possa se redesenhar sem limites nem comprova qualquer alegação de AGI ou ASI. *AGI* e *ASI* são categorias discutidas com definições variadas; uma melhora específica em código não estabelece inteligência geral nem superioridade universal.

Na contratação, o caso relevante é uma tecnologia que produz melhorias no pipeline de treinamento. O fornecedor pode receber o direito de usar o código-base para gerar variantes; pode entregar um patch, uma licença, um relatório de desempenho ou um pipeline gerenciado. A aceitação deve separar equivalência funcional, melhoria de custo, segurança, compatibilidade de licenças e ausência de regressão. Uma execução mais rápida, mas incorreta, não é melhoria admissível. A origem de cada candidato deve ser documentada, sobretudo se o projeto incorpora componentes de terceiros.

## 10. Laboratório computacional: três experimentos locais

O arquivo EXEMPLO.py utiliza somente a biblioteca padrão do Python e dados inteiramente fictícios. Não usa LLM, internet, serviços pagos, credenciais ou dados reais. É um simulador para isolar mecanismos, não uma implementação de RLM nem um benchmark de inteligência.

No experimento A, uma árvore binária procura referências em oito registros. A função recursiva divide o acervo em metades até chegar a um registro. Conta as visitas e devolve as fontes encontradas. Na variante limitada, a execução interrompe quando o orçamento de visitas é esgotado; deve informar que a cobertura é incompleta. O resultado vazio de uma busca interrompida não comprova ausência de cláusula. A mesma ideia exige estado explícito de abstenção em RLMs reais.

No experimento B, um gerador fictício oferece uma resposta sobre prazo de auditoria. Um verificador determinístico a compara com o registro de referência e rejeita a primeira proposta; a seguinte passa. O algoritmo de geração não mudou. Isso ilustra seleção e correção de saída, não aprendizado paramétrico. Se o verificador apontar a regra errada, o mesmo mecanismo pode aceitar a resposta falsa. Testar o verificador é tão importante quanto testar o gerador.

No experimento C, uma versão candidata de um sistema aumenta a taxa de acerto global, mas piora a tarefa crítica. O portão compara conjuntos de teste separados e rejeita a promoção. Esses números sintéticos não medem desempenho real de nenhum produto. O exercício demonstra que aceitar uma versão porque a média subiu não assegura preservação de requisitos.

Em uma implementação comercial, o *evaluation harness* reúne casos, métricas, critérios e registros de execução. Separe desenvolvimento e teste final; não deixe o modelo treinar com o mesmo conjunto usado para certificar o aceite. Para requisitos jurídicos, verifique fonte, versão, contexto e tratamento das exceções. Para tarefas de risco elevado, inclua abstenção e erro crítico. Use um piloto limitado antes da promoção (*canary deployment*), com opção de *rollback* à versão anterior. Um modelo já implantado não deve adquirir automaticamente permissão de publicar seus próprios sucessores.

Um caso de *reward hacking* ocorre quando o sistema otimiza a pontuação sem satisfazer o objetivo substantivo: por exemplo, um avaliador recompensa a presença de citações e o gerador aprende a produzir citações inventadas. A defesa não é acrescentar outra pontuação arbitrária, mas verificar existência, identidade e pertinência da fonte, separar casos de desenvolvimento e teste e examinar amostras de erros. Um verificador que produz notas sem evidências auditáveis não basta.

**Execução verificada do simulador:** busca completa: D3 e D7, 15 visitas; busca limitada a cinco visitas: nenhuma ocorrência localizada, cobertura incompleta. Revisão fictícia: segunda proposta aceita, prazo de 30 dias; nenhum treinamento. Gate de versão: promoção rejeitada por recall crítico insuficiente. Execute `python EXEMPLO.py` para reproduzir.

## 11. Da engenharia à negociação: ativos, preço e controle

| Camada alterada | Entregável identificável | Direito ou obrigação a negociar |
|---|---|---|
| Contexto / prompt | Templates, instruções, schemas | Uso, reprodução, confidencialidade |
| Memória / RAG | Registros, corpus, embeddings, índice | Isolamento, retenção, exportação, exclusão |
| Orquestração | Código, políticas, conectores, traces | Licença, dependências, controle de ações |
| Parâmetros | Checkpoint, pesos ou adaptador | Escopo de licença, restrições do modelo-base, portabilidade |
| Avaliação | Rubrica, testes, relatórios | Acesso, integridade, critérios de aceite |
| Sucessores | Código modificado, modelo derivado, documentação | Direitos sobre melhorias, licença de terceiros, promoção |

A aquisição de uma plataforma SaaS normalmente confere acesso a funcionalidades, conforme o contrato. Não equivale necessariamente à transferência do código ou dos parâmetros. Um gateway pode encaminhar chamadas e agregar serviços sem treinar modelos; um fornecedor de treinamento pode entregar adaptadores sem fornecer os pesos-base; uma compra de artefatos pode transferir uma cópia sem conceder todos os direitos de exploração. As expressões *ownership*, *assignment*, *license* e *delivery* não são intercambiáveis. A qualificação jurídica de pesos, datasets e melhorias exige análise de lei aplicável, licenças e cadeia de titularidade, objeto do Volume III; não se presume proteção autoral ou titularidade exclusiva pelo simples pagamento.

### 11.1 Roteiro de diligência técnica

Antes de assinar, peça ao engenheiro um diagrama da execução real: quais modelos e versões são utilizados, onde os dados são armazenados, quais ferramentas podem ler ou escrever, quais etapas se repetem, o que é persistido, se há treinamento, quem autoriza atualização e como se recupera uma versão anterior. Pergunte qual parte do sistema o cliente poderá executar sozinho após o término. Se a resposta for “exportamos o modelo”, identifique o formato, dependências, tokenizer, configuração, pesos-base, adaptador e restrições de terceiros.

Separe o *SOW* (statement of work), que descreve entregáveis e marcos, do *DPA* (data processing agreement), que disciplina o tratamento de dados, do SLA e do regime de propriedade intelectual. Não deixe o contrato principal conceder uma licença sobre dados de treinamento incompatível com a limitação do DPA. O critério de aceite deve anteceder o teste; fornecedores não podem alterar métricas depois de conhecer os resultados. Em serviço continuado, o cliente pode aceitar uma classe de atualizações menores dentro de limites objetivos, exigindo aprovação prévia para mudanças materiais. Isso evita burocracia em cada patch sem entregar autonomia ilimitada.

### 11.2 Minuta de cláusulas bilíngues — propostas didáticas

**Limitação de finalidade e treinamento (cliente).** O fornecedor poderá processar dados e feedback do cliente exclusivamente para a execução dos serviços contratados. A utilização para treinamento, adaptação paramétrica, desenvolvimento de modelos sucessores ou benefício de outros clientes dependerá de autorização específica e documentada, sem prejuízo dos requisitos legais aplicáveis. A retenção de memória e logs obedecerá aos prazos e finalidades definidos no anexo de dados.

*Purpose limitation and training.* Supplier may process Customer Data and Feedback solely to perform the contracted Services. Use for model training, parameter adaptation, successor-model development or other customers' benefit requires specific documented authorization, without prejudice to applicable legal requirements. Memory and log retention shall follow the purposes and periods set out in the data schedule.

**Melhorias e direitos preexistentes (equilíbrio).** Cada parte conserva os direitos de que legitimamente dispõe sobre seus ativos preexistentes. Os entregáveis específicos, direitos concedidos sobre eles, dependências de terceiros e formatos de exportação serão discriminados no SOW. Melhorias genéricas do fornecedor poderão ser utilizadas por ele desde que não impliquem uso não autorizado de dados, informações confidenciais ou ativos do cliente. A cláusula não opera cessão de direitos de terceiros nem amplia as licenças-base.

*Improvements and background rights.* Each party retains the rights it lawfully holds in its background assets. The SOW shall identify specific deliverables, rights granted therein, third-party dependencies and export formats. Supplier may use its general improvements provided that it does not make unauthorized use of Customer Data, confidential information or Customer assets. This clause does not assign third-party rights or expand underlying licenses.

**Promoção e orçamento (equilíbrio).** Mudanças materiais no modelo, avaliador ou política de execução exigem evidência de conformidade com critérios previamente acordados e mecanismo de reversão. O serviço respeitará limites de chamadas, tokens, ferramentas e duração por tarefa; excedidos os limites, deverá retornar estado de conclusão parcial ou abstenção, sem cobranças excedentes não autorizadas. Incidentes materiais e regressões críticas serão comunicados conforme o plano de resposta aplicável.

*Release and budget controls.* Material changes to the model, evaluator or execution policy require evidence of compliance with agreed acceptance criteria and a rollback mechanism. The Service shall enforce per-task call, token, tool and time limits; upon exhaustion it shall return a partial-completion or abstention status, without unauthorized overage charges. Material incidents and critical regressions shall be communicated under the applicable response plan.

São propostas para negociação, não redações legais universais. A licença de ativos específicos, os limites de responsabilidade, a proteção de dados e as exigências de aceite exigem adaptação ao objeto, ao regime jurídico e à capacidade real de verificação. Para o fornecedor, a contrapartida razoável é delimitar o que controla e evitar promessa de perfeição em inferência probabilística.

## 12. Direito positivo e caso resolvido de Advocacia Pública

No Brasil, a LGPD aplica-se ao tratamento de dados pessoais conforme seu âmbito e exceções. Os princípios do art. 6º incluem finalidade, adequação, necessidade e segurança. Cada operação de tratamento exige examinar a hipótese legal pertinente (arts. 7º e 11, conforme a natureza do dado). Para o Poder Público, o art. 23 estabelece condições relacionadas à finalidade pública e ao exercício de competências ou atribuições legais; os arts. 26 e 27 disciplinam aspectos de compartilhamento e comunicação ou uso compartilhado com pessoas jurídicas de direito privado, com suas hipóteses e exceções. Não basta escrever “dados anonimizados” no contrato; a qualificação e os riscos reais devem ser examinados.

O art. 20 assegura ao titular direito de solicitar revisão de decisões tomadas unicamente com base em tratamento automatizado de dados pessoais que afetem seus interesses. O §1º prevê informações claras e adequadas sobre critérios e procedimentos, mediante solicitação, observados os segredos comercial e industrial. A existência de revisão interna pelo próprio modelo não substitui a obrigação do controlador nem assegura revisão efetiva. A incidência sobre uma triagem depende de seus efeitos e do modo como o processo decisório é estruturado; uma decisão automatizada de prioridade pode afetar interesses mesmo quando o mérito final é humano. Não se presume que todo apoio a um servidor seja decisão unicamente automatizada, nem se extrai do artigo uma obrigação textual geral de revisão por pessoa natural. O art. 46 exige medidas técnicas e administrativas de proteção desde a concepção até a execução [J1].

Na Lei 14.133/2021, o art. 18 situa o planejamento na fase preparatória, com exame de necessidades, solução, estimativas e riscos no regime aplicável. O art. 92 exige cláusulas necessárias, incluindo objeto, preço e condições de pagamento, prazos, responsabilidades e outros elementos previstos nos incisos. A lei não contém, nesses dispositivos, uma obrigação específica de utilizar RLM ou determinados mecanismos de IA. A exigência de orçamento por tarefa, versão do sistema e testes de regressão é uma proposta de concretização do planejamento, adequada ao risco e à necessidade do objeto, não reprodução literal de uma regra tecnológica [J2].

### 12.1 Caso resolvido C01 — triagem de requerimentos em autarquia federal

Uma autarquia quer contratar uma plataforma que agrupe requerimentos e recomende prioridade de análise. O serviço promete autocorreção e evolução contínua. Pode enviar documentos a dois provedores distintos e reter correções de servidores. A proposta comercial não esclarece se essas correções treinarão modelo compartilhado; a empresa cobra por chamada ao modelo. No piloto fictício, o acerto global sobe de 91% para 95%, mas o recall de casos urgentes cai de 97% para 88%.

A questão jurídica consiste em avaliar se o objeto e os controles contratuais estão suficientemente delimitados para a contratação, sem decidir em nome da autoridade competente. A unidade técnica deve descrever o fluxo e os critérios de triagem; o gestor competente decide a solução dentro do regime aplicável; o órgão de assessoramento jurídico examina a instrução e a juridicidade, sem substituir a avaliação técnica. A governança de dados deve identificar os agentes de tratamento segundo as funções reais, bases legais, finalidades e compartilhamentos.

A objeção do fornecedor é relevante: impor aprovação para toda pequena mudança pode tornar o serviço caro e obsoleto. A solução proporcional é uma política de mudanças por materialidade: alterações menores previamente delimitadas, teste automático e registro; mudanças de provedor, uso secundário de dados, pesos, avaliador ou política de prioridade sujeitas a análise específica conforme impacto. Os critérios de aceite devem incluir a métrica de urgência, com limiar pactuado e justificativa. Se o mínimo contratual for 95% de recall de casos urgentes, o candidato de 88% não pode ser promovido pela média global. A referência de 97% do piloto anterior também não garante desempenho futuro; é necessária validação representativa.

Recomenda-se devolver a instrução para complementar especificação, estimativa de custo ponta a ponta, mapa de dados, definição de revisão de decisões quando aplicável, regras de isolamento, critério de aceite, monitoramento e reversão. A execução deve começar com apoio à decisão, se essa alternativa se mostrar adequada, e assegurar controle de atos com efeitos sobre direitos. Não se declara de antemão que toda contratação de IA é ilícita ou exige licitação por modalidade específica; a análise depende da solução e dos fatos. Esta é uma manifestação didática, não parecer institucional da AGU.

## 13. Síntese, recuperação ativa e próximos passos

O ponto de partida da análise é identificar a unidade que muda: saída, contexto, memória, parâmetros, algoritmo ou sistema sucessor. O segundo passo é determinar como o desempenho é medido. O terceiro é identificar o controle sobre a execução e a promoção de mudanças. Por último, converter os artefatos, dados, permissões, orçamento e resultados verificáveis em obrigações contratuais. O risco não decorre da palavra “recursiva”, mas da combinação de autonomia, acesso, feedback, capacidade de alteração e efeitos externos.

### Perguntas de recuperação (sem respostas nesta apostila)

1. Como um sistema pode aprender com feedback sem modificar parâmetros? Indique a diferença entre estado temporário e persistente.
2. Qual é a diferença entre recursão e iteração? Calcule o máximo de chamadas de uma árvore ternária de profundidade quatro, com uma chamada por nó.
3. Compare Self-Refine, Reflexion e RISE quanto ao objeto de mudança.
4. Explique RLM e RAG, e por que podem coexistir. Uma janela de contexto individual desaparece em um RLM?
5. Por que consenso entre cinco respostas de um mesmo modelo não comprova correção? Dê um verificador externo possível.
6. Diferencie melhoria de um algoritmo de treinamento e RSI em sentido forte. Por que a primeira não prova a segunda?
7. Como negociar um SLA de uma solução com múltiplas chamadas, retries e ferramentas?
8. Que elementos devem ser examinados antes de permitir que uma autarquia utilize feedback de servidores para atualizar um modelo compartilhado?

### Caso autônomo C02 — aquisição de um sistema de melhorias

Uma empresa compra de um integrador um pipeline de IA especializado em licenças de software. A solução usa um modelo-base de terceiro via API, memória compartilhada entre usuários autorizados do cliente, agentes revisores e um adaptador que o integrador afirma ter treinado. O preço adicional cobre a “aquisição integral das melhorias futuras”. O SOW prevê apenas exportação do adaptador e um relatório de benchmark, sem código do orquestrador, sem licença de uso do modelo-base fora da API e sem dados de avaliação. O fornecedor quer reutilizar feedback e minutas para treinar um sucessor multi-tenant. A solução apresenta 96% de acerto no benchmark, mas nenhuma métrica de detecção de cláusulas de indenização atípicas.

Redija uma nota de 20–40 linhas: qual é o objeto efetivamente adquirido? Quais evidências e entregáveis faltam? Qual seria sua proposta sobre feedback, direitos sobre melhorias, licenças, orçamento de inferência, testes e promoção? Apresente a melhor objeção do integrador e uma solução equilibrada. A solução comentada está em arquivo separado. Rubrica didática: problema 2, fundamentos 3, objeções 2, solução 2, clareza 1. Não representa espelho oficial de prova.

### Mapa de cobertura

| Unidade local | Seções | Estado do material |
|---|---|---|
| A01 Estado e parâmetros | 1–2 | Fundamento exposto |
| A02 Recursão e computação | 3–4 | Fundamento e cálculo |
| A03 Autocorreção e aprendizagem | 5, 8 | Métodos e limites |
| A04 RLM / RAG | 6 | Arquitetura e controles |
| A05 Agentes / evolução | 7, 9 | Fundamento; aprofundar no II |
| A06 Avaliação e implementação | 10 | Simulador e aceite |
| A07 Contratos e direitos | 11 | Laboratório; aprofundar no III |
| A08 Administração Pública | 12–13 | Recorte legal pontual; aprofundar no IV |

Não há cobertura curricular oficial certificada. Não foram pesquisados precedentes específicos de tribunais sobre RLM/RSI neste recorte; nenhuma tese judicial é afirmada. A pesquisa de PI, transferência internacional, regulação específica de IA, autoridades, padrões técnicos e responsabilidade civil fica para os volumes próprios. A próxima unidade da trilha original permanece ESP-IA-002 — Anatomia de um modelo. A trilha expandida não substitui a prioridade ENAP.
