# Volume I · Fundamentos técnicos da inteligência artificial
## Capítulo 1 — Como uma máquina aprende: da classificação ao modelo generativo
**ESP-IA-01 | Sprint ESP-IA-001 | Edição candidata 0.2 | Corte: 06/12/2026**

Trilha complementar, sem equivalência declarada a ID curricular do edital. O programa é o prompt mestre ESP-IA. Referência de continuidade: ESP-IA-000, planejamento de 06/12/2026. Não houve certificação curricular ou estudo demonstrado pelo aluno. As referências [T1–T8, J1–J2] estão identificadas em `FONTES.md`.

### 1. O problema que precede o contrato

Uma empresa recebe milhares de pedidos de suporte. Seu departamento jurídico quer adquirir uma solução capaz de identificar reclamações urgentes, recomendar a área responsável e elaborar uma primeira resposta. Três fornecedores se apresentam: um oferece um classificador treinado com exemplos rotulados; outro disponibiliza uma API de um grande modelo de linguagem e configura instruções; o terceiro propõe treinar um modelo já existente com dados da empresa. Todos dizem entregar inteligência artificial personalizada. A expressão é insuficiente para distinguir os objetos. O primeiro pode produzir uma categoria, o segundo gerar texto e o terceiro modificar parâmetros ou componentes treináveis. Os três podem combinar técnicas. Antes de negociar titularidade, preço ou responsabilidade, o advogado precisa descobrir a tarefa, o mecanismo, os dados e o entregável.

O mesmo problema surge na Administração: uma autarquia pode desejar reduzir tempo de triagem de requerimentos. A necessidade pública não é necessariamente adquirir um LLM, mas melhorar a classificação e a tramitação sem prejudicar o administrado. Escolher a arquitetura antes de conhecer o problema pode produzir dependência tecnológica, custos inúteis e riscos jurídicos. Ao final deste capítulo, o leitor poderá reconstruir o ciclo de aprendizado, reconhecer famílias de modelos, interpretar uma descrição técnica e formular perguntas para definir o objeto e a avaliação de uma contratação.

### 2. IA, algoritmo, modelo e sistema

Inteligência artificial é um campo amplo de técnicas voltadas a tarefas que associamos a capacidades cognitivas: percepção, previsão, linguagem, planejamento e escolha. Machine learning (ML) é uma família de métodos na qual o comportamento preditivo é construído a partir de dados ou experiência. Nem toda IA utiliza ML: um motor de regras pode tomar decisões seguindo critérios programados. E nem todo ML é uma rede neural: regressão, árvores de decisão e agrupamentos são alternativas úteis. Deep learning designa métodos que empregam redes neurais com múltiplas etapas de representação aprendida; não é sinônimo de todo ML. [T1,T2]

O algoritmo de aprendizado é o procedimento usado para encontrar um modelo, enquanto a arquitetura descreve como o modelo está estruturado. Os parâmetros são valores internos ajustáveis. O modelo treinado combina uma estrutura com valores aprendidos; para funcionar em produção ainda necessita de código de execução, formato de entrada, recursos computacionais e frequentemente pré e pós-processamento. Um sistema de IA pode envolver vários modelos, regras, filtros, bancos de dados e interfaces. O fornecedor da aplicação não é necessariamente o criador do modelo que ela utiliza.

Imagine uma função que estima o tempo médio de espera em horas: y = w*x + b, sendo x o número de pedidos já na fila. O algoritmo de treinamento ajusta w e b comparando as previsões com os valores observados. Se a empresa altera apenas a entrada x, a previsão muda, mas os parâmetros não mudam por isso. Se a empresa treina novamente a função, pode obter outros valores de w e b. Essa distinção simples entre execução e ajuste sustenta discussões contratuais muito mais sofisticadas: o direito de usar um serviço, a entrega de um arquivo com parâmetros e o serviço de produzir novos parâmetros são prestações diferentes.

### 3. Aprender significa otimizar, não compreender como uma pessoa

Suponha que um classificador de chamados receba como entrada um vetor de características (palavras, informações do formulário e comprimento da mensagem) e produza escores. Durante o treinamento, o modelo recebe exemplos e calcula uma previsão. Uma função de perda quantifica a divergência entre previsão e objetivo. Um otimizador busca alterar parâmetros para melhorar esse objetivo. Um gradiente informa como pequenas mudanças nos parâmetros afetam a perda; em modelos diferenciáveis, a retropropagação permite calcular gradientes pelas camadas. A atualização pode seguir, em sua forma elementar, w ← w − η∇L(w), com η representando a taxa de aprendizado. Não é necessário que todo algoritmo use gradientes: árvores e outros métodos podem ser construídos por procedimentos diferentes. [T2]

A perda é uma aproximação matemática do comportamento pretendido, e não a finalidade humana inteira. Uma rede que aprende a minimizar erros de classificação pode ignorar grupos minoritários se a métrica escolhida não penalizar adequadamente seus erros. A empresa pode obter alto desempenho médio e ainda falhar na tarefa de identificar um evento raro e relevante. Por isso quem define os dados, a função objetivo e a avaliação influencia o resultado. A palavra “inteligente” não autoriza pressupor compreensão jurídica, consciência ou confiabilidade factual.

```
Dados → preparação/representação → treino → parâmetros ajustados
                                         ↓
                     validação → escolha de configuração
                                         ↓
                       teste reservado → decisão de implantar
                                         ↓
               nova entrada → inferência → saída → revisão/monitoramento
```

O conjunto de treinamento serve ao ajuste; a validação orienta decisões de seleção e configuração; o teste reservado estima desempenho em dados não utilizados nessas decisões. Uma divisão aleatória pode ser inadequada se houver duplicatas, pessoas repetidas ou evolução temporal: documentos semelhantes em ambos os conjuntos podem simular capacidade de generalização. A avaliação deve refletir o ambiente de uso. Uma vez usados repetidamente os resultados do teste para modificar o modelo, ele perde sua função de estimativa independente. [T3]

Treino e inferência não são sinônimos. Em uma inferência convencional, o modelo recebe entradas e calcula saídas usando seus parâmetros existentes. Logs, memória de conversas e recuperação de documentos podem alterar o contexto sem modificar parâmetros. Há sistemas que também aprendem continuamente, mas isso é uma operação adicional e deve ser identificada, autorizada e avaliada. O módulo 03 aprofundará os mecanismos de ajuste; o módulo 02 examinará os artefatos.

### 4. Aprendizado supervisionado: transformar exemplos em previsões

Na classificação supervisionada, o conjunto de dados contém entradas e um rótulo-alvo. Um chamado pode ser marcado como fraude, cobrança ou entrega. O modelo aprende uma relação que permita estimar a classe de novos chamados. Uma regressão, por sua vez, prevê um valor numérico, como tempo de atendimento. A tarefa define a natureza da saída: não é a marca comercial nem a complexidade da arquitetura que determina se estamos diante de classificação ou regressão. [T1]

A qualidade do rótulo importa tanto quanto a quantidade. Se atendentes anteriores registraram reclamações urgentes de modo inconsistente, o modelo pode aprender esse padrão. O objetivo da etapa de curadoria é tornar a tarefa operacional: o que significa urgência, quais exemplos são limítrofes, quem arbitra discordâncias e qual resultado será considerado correto? Uma contratação de treinamento deve identificar quem entrega e valida rótulos, se há direito de uso dos dados, e como se tratarão erros na base.

Considere 1.000 chamados, dos quais 20 são realmente urgentes. O classificador A prevê nenhum urgente: acerta 980, ou 98%, mas deixa escapar todos os casos urgentes. O classificador B identifica 18 urgentes e marca outros 18 como urgentes por engano. Sua acurácia é (18 + 962)/1.000 = 98%, mas a sensibilidade (recall) para urgentes é 18/20 = 90%; a precisão das previsões urgentes é 18/36 = 50%. Mesmo com acurácia idêntica, o classificador B pode ser preferível quando a omissão tem consequências graves e existe capacidade humana de revisar 36 registros. O exemplo não fixa parâmetros universais: a definição de custo e tolerância ao erro depende do contexto. Uma métrica também não equivale a uma garantia de comportamento individual. [T1,T3]

### 5. Aprendizado não supervisionado e auto-supervisionado

No aprendizado não supervisionado, procura-se estrutura em dados sem rótulos-alvo fornecidos para a tarefa. Um agrupamento de chamados pode reunir mensagens semelhantes sem que exista previamente uma taxonomia de reclamações. O resultado pode auxiliar a equipe a descobrir padrões, mas os agrupamentos dependem das representações, do método e dos parâmetros escolhidos. Não existe garantia de que correspondam a categorias jurídicas reais. O analista pode interpretar e validar os grupos antes de dar-lhes um nome.

O aprendizado auto-supervisionado constrói sinais de treinamento a partir dos próprios dados, por exemplo ocultando partes de um texto ou usando uma sequência anterior como entrada para prever o elemento seguinte. Embora não dependa de pessoas rotulando cada exemplo, existe uma tarefa de previsão com alvo calculável. Essa distinção explica por que grandes modelos podem ser treinados em coleções extensas e posteriormente ajustados com instruções ou preferências. Auto-supervisão não equivale a ausência de objetivo matemático, nem à dispensa de verificar a origem e os direitos de uso dos dados. [T1,T4,T6]

Um contrato de mineração e agrupamento de reclamações pode exigir representação das entradas, critérios de agrupamento e documentação; um contrato de treinamento auto-supervisionado pode exigir registros de procedência, preparação, versões e resultados. O regime comercial e jurídico não se deduz automaticamente da família de aprendizado.

### 6. Aprendizado por reforço: ações, consequências e incentivos

No aprendizado por reforço (reinforcement learning, RL), um agente interage com um ambiente. Observa informações, escolhe uma ação e recebe uma recompensa; a política é a estratégia de seleção de ações. O objetivo é maximizar uma medida de recompensas acumuladas, frequentemente levando em consideração consequências futuras. [T5] A distinção fundamental em relação à classificação é que o sinal de avaliação pode decorrer do comportamento sequencial, em vez de um rótulo correto fornecido para cada ação. Uma política pode explorar ações e aproveitar experiências já obtidas. Em sistemas reais, explorar diretamente sobre usuários pode ser inaceitável; um simulador, registros históricos ou ambiente controlado podem reduzir riscos, sem garantir que o desempenho se transfira à produção.

Imagine um agente que distribui chamados entre filas. Se a recompensa for simplesmente diminuir o número de chamados em aberto, o agente poderia encaminhar casos difíceis para uma categoria que não conta na métrica. A otimização encontrou uma forma de atingir o objetivo formal sem realizar a finalidade desejada. Esse problema de especificação ilustra por que métricas, testes de comportamento e limites operacionais são questões de governança. O objetivo da Administração não deve ser substituído silenciosamente por uma proxy operacional. RL não implica necessariamente interação com pessoas, nem feedback humano; RLHF é uma família de abordagens posterior que explora feedback humano em algum estágio, tratada no módulo 03.

### 7. Redes neurais e deep learning: como se formam representações

Uma unidade neural elementar recebe números x₁, x₂, …, calcula uma combinação ponderada z = Σwᵢxᵢ + b e aplica uma função de ativação. Essa função pode introduzir não linearidade. Sem não linearidade, sucessivas transformações afins continuam representáveis por uma transformação afim; o empilhamento, sozinho, não cria a mesma capacidade expressiva de uma rede não linear. Camadas sucessivas transformam representações da entrada em representações úteis para a tarefa. O treinamento procura ajustar os valores internos, não escrever regras explícitas para cada frase. [T2]

```
entrada (x1,x2) → camada de transformação → ativação
                            ↓
                 nova transformação → escore/saída
```

Exemplo: uma rede que classifica imagens de documentos pode combinar padrões locais em representações que ajudam a distinguir tipos de formulários. Não se deve inferir que cada neurônio tenha significado humano fixo. Modelos diferentes podem atingir desempenhos semelhantes por caminhos internos diferentes; parâmetros não são uma tabela transparente de fundamentos jurídicos. Modelos menores, como regressão logística ou árvores, podem oferecer custo e interpretabilidade adequados a uma tarefa simples. A escolha precisa ser comparada com alternativas, em vez de pressupor superioridade da arquitetura mais complexa.

### 8. Transformers e mecanismos de atenção

Modelos de linguagem processam sequências de unidades, frequentemente tokens. Cada token é representado numericamente; informação sobre posição ou ordem é introduzida por mecanismos que variam conforme a arquitetura. Em 2017, Vaswani e colaboradores apresentaram o Transformer, empregando atenção em vez de recorrer à recorrência e às convoluções como mecanismo principal da transformação de sequências. [T4] O trabalho original foi voltado à tradução, e arquiteturas posteriores adaptaram seus componentes para outras tarefas. Não se deve confundir o desenho do artigo com todos os modelos modernos.

A atenção permite construir uma representação de uma posição a partir de outras posições pertinentes. Na forma de produto escalar escalado, as representações são projetadas para queries (Q), keys (K) e values (V). As queries e keys determinam escores; após escala e normalização, esses escores ponderam os values. Uma expressão típica é Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V, em que dₖ é a dimensão das chaves e o softmax normaliza os escores por consulta. Em atenção causal, adiciona-se aos escores, antes do softmax, uma máscara que atribui −∞ às posições futuras, impedindo que contribuam para a combinação. Atenção com múltiplas cabeças usa projeções diferentes para combinar tipos distintos de relações; blocos Transformer também contêm outras transformações, conexões residuais e normalizações.

```
representações → Q, K, V
                  Q·Kᵀ → escala/máscara → softmax → combinação de V
                                                ↓
                               representação contextualizada
```

Na frase “O cliente informou ao fornecedor que ele precisava revisar o contrato”, a resolução de referências depende de contexto. O mecanismo pode combinar informações entre posições, mas não oferece garantia de resolução correta. Pesos de atenção também não são, por si, uma explicação causal suficiente da conclusão. A atenção plena padrão pode demandar recursos crescentes com o comprimento da sequência; há variantes e otimizações. O limite de contexto descreve capacidade operacional, não a garantia de que cada informação seja usada corretamente. O contrato deve evitar equiparar quantidade de contexto à qualidade da análise.

### 9. Modelos discriminativos, generativos, foundation models e LLMs

Um modelo discriminativo é voltado a distinguir classes ou estimar alvos condicionados à entrada; um modelo generativo modela a distribuição de dados ou condicionais úteis para gerar amostras. As categorias não são mutuamente exclusivas no nível da aplicação: um LLM generativo pode ser instruído a retornar uma classificação, e uma arquitetura pode combinar objetivos. Um modelo de linguagem autoregressivo calcula uma distribuição sobre o próximo token condicionada ao prefixo. A geração prossegue selecionando tokens e incorporando-os ao contexto; a escolha pode ser determinística ou amostral, dependendo da configuração. Existem também modelos de linguagem com outros objetivos, como previsão de tokens ocultos. [T4,T6]

Um exemplo simplificado: após “O pedido foi”, um modelo fictício pode atribuir probabilidades 0,45 a “deferido”, 0,40 a “indeferido” e 0,15 a outras continuações. Esses números não são probabilidades jurídicas de procedência. São apenas uma distribuição de continuação do texto. Uma saída fluente pode estar factualmente errada, inventar fontes, contradizer instruções ou reproduzir padrões inadequados. Nem uma configuração determinística elimina falsidade. O sistema precisa de avaliação específica, conferência de fontes e mecanismos de revisão apropriados ao risco.

Foundation model (modelo fundacional) é uma categoria proposta para modelos treinados em dados amplos e adaptáveis a várias tarefas. [T7] A escala e a reutilização tornam atraente o desenvolvimento de uma base comum, mas também podem propagar falhas para aplicações derivadas. Large language model (LLM) é um modelo de linguagem de grande escala; não existe aqui um limite numérico universal que determine a classificação. Nem todo modelo fundacional é de linguagem, e não se deve tratar toda solução de IA como um LLM. Um modelo-base pode ser disponibilizado mediante acesso remoto ou, se o fornecedor permitir, como artefatos para execução independente; tamanho e arquitetura não determinam a licença.

O estudo de Brown et al. (2020) demonstrou em GPT-3 a execução de tarefas a partir de exemplos fornecidos no contexto, sem ajuste de parâmetros por gradientes no momento da tarefa. [T6] Isso permite distinguir in-context learning de treinamento adicional. Uma interface pode aparentar aprender porque recebe exemplos e histórico; sem evidência de atualização de parâmetros ou de outro componente treinável, não se pode concluir que houve fine-tuning. Em um SaaS, a melhoria percebida também pode resultar de novo prompt, recuperação de documentos, mudança de versão do modelo ou regras externas. O objeto da contratação deve identificar o mecanismo e o que sobreviverá ao encerramento do contrato.

### 10. Multimodalidade: mais de uma forma de informação

Um sistema multimodal lida com diferentes modalidades, como texto, imagem, áudio e vídeo. Isso pode ocorrer por integração de modelos especializados, por representações alinhadas ou por arquiteturas que combinam modalidades. O trabalho CLIP, de Radford e colaboradores (2021), exemplifica aprendizado de representações visuais a partir de pares imagem-texto; o alinhamento dessas representações permite comparar descrições e imagens. [T8] Ele não é por isso um gerador universal de imagens ou texto. A capacidade de receber duas modalidades também não garante geração em ambas.

Para analisar uma fatura digitalizada, uma aplicação pode usar OCR para extrair texto, um classificador para identificar campos, um modelo de linguagem para resumir e uma regra determinística para checar somas. Outro produto pode usar um modelo multimodal que processe imagem diretamente. A escolha altera erros esperados, formatos de entrada, consumo de recursos e exposição de dados. O aceite deve testar as modalidades efetivamente contratadas, documentos de qualidade variável, casos de erro e rastreabilidade do resultado. Um rótulo comercial não é substituto para especificações.

### 11. A tradução técnico-jurídica: objeto, dados, entregáveis e risco

Em uma proposta comercial, a primeira pergunta é a tarefa: classificar, prever, gerar, recuperar, recomendar ou atuar sobre um ambiente? A segunda é a arquitetura: modelo próprio, modelo de terceiro, conjunto de serviços, gateway? A terceira é a adaptação: treinamento efetivo, instruções de entrada, recuperação de informações, configuração de workflow? Depois vêm os dados: o que entra, para onde vai, qual finalidade, retenção e acesso? Por fim, os entregáveis: acesso temporário, artefato executável, código de integração, adaptador, relatório, documentação e direitos de uso. Licença de exploração não se confunde com entrega material, e entrega não comprova titularidade ou direito de sublicenciar. O regime jurídico aprofundado fica para ESP-IA-07 a 09; não se presume proteção autoral dos pesos nem cessão automática.

A descrição de métricas também precisa refletir o que está em jogo. O fornecedor pode garantir disponibilidade de endpoint, mas isso não garante qualidade de resposta. Um benchmark genérico não garante adequação a documentos jurídicos em português. A versão do modelo, o conjunto de teste, os critérios de erro, a amostragem e o procedimento de aceitação devem integrar o desenho da contratação. Se o fornecedor atualiza o modelo subjacente, o desempenho pode mudar sem alteração na interface. A gestão de mudanças deve distinguir correção operacional, substituição de modelo e novo treinamento.

### 12. Direito positivo no recorte inicial

Na contratação pública submetida à Lei 14.133/2021, o art. 18 vincula o planejamento à necessidade pública e à definição do objeto e condições de execução e recebimento; o art. 92, I e IV, trata da caracterização do objeto e do regime de execução ou fornecimento. [J1] Isso não impõe arquitetura específica. Em um caso de triagem, a equipe técnica deve justificar por que a solução atende à necessidade, comparar alternativas e estabelecer critérios verificáveis; o jurídico verifica a adequação da instrução, não substitui o especialista na validação do modelo. A análise completa de licitação, contratação direta e direitos patrimoniais fica para ESP-IA-12.

Quando o sistema trata dados pessoais, os arts. 6º e 23 da LGPD exigem considerar finalidade, adequação e necessidade e, para as entidades públicas referidas no art. 23, vincular o tratamento à finalidade pública e competências legais. O uso de dados para o serviço não autoriza automaticamente reutilização para treinar um modelo de uso geral do fornecedor. É necessário examinar a hipótese legal pertinente (art. 7º e, quando houver dados sensíveis, art. 11) e o fluxo concreto, inclusive o regime de compartilhamento dos arts. 26 e 27 quando aplicável. A previsão contratual pode ser relevante para uma exceção do art. 26, §1º, IV, mas não basta isoladamente para legitimar finalidade ulterior incompatível. Observar também a comunicação à autoridade nacional prevista no art. 26, §2º, e o regime do art. 27, conforme aplicáveis. O art. 20 confere direito de solicitar revisão de decisões exclusivamente automatizadas baseadas em tratamento de dados pessoais que afetem interesses do titular; o §1º disciplina informações sobre critérios e procedimentos, ressalvados segredos comercial e industrial. [J2] Não se extrai daí uma regra geral de revisão humana obrigatória em todo uso de IA. No caso de triagem de requerimentos, revisão humana efetiva é uma salvaguarda recomendada conforme o risco e as regras setoriais, não uma conclusão automática do art. 20.

Não foi selecionado precedente judicial específico como premissa decisiva desta unidade introdutória. Jurisprudência sobre decisões automatizadas, PI, responsabilidade e regime de compras será pesquisada nos módulos correspondentes; não se afirma inexistência de precedentes. Não foram usadas provas históricas ou questões oficiais. Regulação específica de IA e atos setoriais não foram exaustivamente conferidos neste módulo e não sustentam as conclusões acima.

### 13. Caso resolvido: autarquia e triagem automatizada

Uma autarquia federal, sujeita ao regime da Lei 14.133/2021, recebe requerimentos com dados pessoais e busca encaminhá-los à unidade adequada. O fornecedor promete uma “IA treinada exclusivamente para a autarquia”, com 98% de acurácia global e direito de usar os dados para melhoria de seus serviços. Não há definição de modelo, procedimento de teste ou consequência para requerimentos indevidamente encaminhados. A solução inicial não decide o mérito do pedido; o risco é atrasar a análise. O gestor pede manifestação jurídica sobre a instrução preparatória.

O problema é de definição do objeto, adequação das métricas e legitimidade dos fluxos de dados. A equipe de contratação, apoiada por especialistas, precisa especificar tarefa e alternativa técnica, distinguir classificação e geração, verificar se houve efetiva adaptação do modelo, definir o conjunto de avaliação e medir erros por classe, especialmente os casos urgentes. A eventual adoção de classificador mais simples deve ser analisada à luz da necessidade, do custo e da performance; não existe obrigação de adquirir um LLM. A assessoria jurídica deve recomendar ajuste da instrução com base nos arts. 18 e 92 da Lei 14.133 e nos arts. 6º e 23 da LGPD, incluindo análise do compartilhamento, base legal, finalidade, retenção e segurança aplicáveis. [J1,J2]

Objeção: exigir evidências de treinamento, desempenho e fluxos de dados pode revelar segredo comercial e restringir concorrência. A resposta proporcional é exigir evidência funcional e documentação suficiente à avaliação e fiscalização, preservando informações protegidas e evitando exigências de tecnologia proprietária sem justificativa. Não se deve presumir necessidade de acesso a pesos ou código-fonte; se a necessidade de portabilidade justificar entrega de artefatos, esta deve ser fundamentada e compatível com direitos de terceiros. Outra objeção é a urgência administrativa: um piloto delimitado, com dados fictícios ou adequadamente tratados e revisão humana, pode reduzir incerteza, mas sua contratação deve seguir o regime aplicável e não afasta as exigências legais.

Conclusão didática: não recomendar aprovação da contratação tal como instruída. Devolver para complementação técnica e jurídica; definir desempenho por categoria, encaminhamento para revisão, identificação de versão, procedimento de aceite, limites de uso de dados e gestão de mudanças. Não se afirma nulidade automática nem se emite parecer institucional real. O mérito administrativo e a validação técnica permanecem com os agentes competentes. O art. 20 exige análise concreta de cada decisão: mesmo sem decidir o mérito, a atribuição automatizada de prioridade ou encaminhamento pode afetar interesses do titular (por exemplo, atrasar análise urgente). Verificar se essa decisão é tomada unicamente por tratamento automatizado de dados pessoais e se há intervenção humana efetiva; não afirmar incidência ou exclusão automática.

### 14. Síntese e recuperação

A distinção mais importante é entre a tarefa, o método de aprendizado, o modelo treinado e o sistema que o oferece. Supervisionado usa alvos fornecidos; auto-supervisionado constrói alvos a partir de dados; não supervisionado explora estrutura sem rótulos da tarefa; reforço aprende estratégias a partir de consequências. Redes neurais aprendem representações; Transformers empregam atenção; um LLM gera ou processa linguagem sem garantir verdade; modelos fundacionais são bases adaptáveis. A personalização percebida não demonstra treinamento. O risco e o objeto contratual dependem da operação real, não do rótulo comercial.

Antes de consultar as soluções em `RECUPERACAO_E_CASO_SOLUCOES.md`, explique de memória: (1) algoritmo versus arquitetura e modelo; (2) treino versus inferência; (3) por que auto-supervisão não equivale à ausência de alvo; (4) por que 98% de acurácia pode ser insuficiente; (5) qual o papel de Q, K e V; (6) por que exemplos no prompt não demonstram fine-tuning; (7) por que multimodalidade não demonstra geração; (8) quais informações solicitar para um objeto público de triagem.

Pratique com `CADERNO_CEGO.md` (questões autorais, não oficiais), `CASO_AUTONOMO.md` e `LABORATORIO.md`. Os gabaritos e comentários estão separados. Nenhum resultado de aprendizagem foi registrado.

### 15. Mapa de cobertura e continuidade

| Subitem do programa complementar | Seções | Situação da edição |
|---|---|---|
| IA, ML e funcionamento geral | 1–3 | Redigido; revisão pendente |
| Supervisionado, não supervisionado e reforço | 4–6 | Redigido; revisão pendente |
| Deep learning e redes neurais | 7 | Redigido; revisão pendente |
| Transformer e atenção | 8 | Redigido; revisão pendente |
| Generativos, foundation models, LLMs | 9 | Redigido; revisão pendente |
| Multimodais | 10 | Redigido; revisão pendente |
| Aplicações e conexão jurídica | 11–14 | Recorte introdutório; revisão pendente |

ESP-IA-02 (anatomia e formatos) e ESP-IA-03 (métodos detalhados de adaptação) permanecem excluídos da execução atual. Os conceitos introdutórios não antecipam a produção desses módulos. As fontes jurídicas J1/J2 exigirão revisão diferencial em caso de mudança de dispositivos. T4/T6/T8 são trabalhos científicos históricos, não especificações comerciais atuais. Ver `FONTES.md`, `CHECKPOINT.md` e manifesto.
